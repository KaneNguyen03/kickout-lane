import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ElementTree
from pathlib import Path

SIGNOFF = Path("docs/qa/privacy-signoff.md")
ALLOWED = Path("tools/allowed_media.json")
LICENCES = {"VisA": "CC-BY-4.0", "this project": "MIT"}
OWN_FOLDERS = ("docs/design/", "site/public/")
REFUSED_IN_SVG = frozenset({"script", "foreignObject", "image", "feImage"})

image_suffixes = frozenset(
    {
        ".png",
        ".jpg",
        ".jpeg",
        ".jfif",
        ".gif",
        ".bmp",
        ".tif",
        ".tiff",
        ".webp",
        ".heic",
        ".heif",
        ".avif",
        ".jp2",
        ".ico",
        ".svg",
        ".dng",
        ".cr2",
        ".cr3",
        ".nef",
        ".arw",
    }
)
video_suffixes = frozenset(
    {
        ".mp4",
        ".m4v",
        ".mov",
        ".webm",
        ".mkv",
        ".avi",
        ".3gp",
        ".mpg",
        ".mpeg",
        ".wmv",
        ".flv",
        ".y4m",
        ".mjpeg",
        ".mjpg",
    }
)
archive_suffixes = frozenset(
    {
        ".zip",
        ".tar",
        ".gz",
        ".tgz",
        ".bz2",
        ".xz",
        ".7z",
        ".rar",
        ".zst",
        ".parquet",
        ".arrow",
        ".feather",
        ".npy",
        ".npz",
        ".pkl",
        ".pickle",
    }
)
image_magic = (
    b"\x89PNG\r\n\x1a\n",
    b"\xff\xd8\xff",
    b"GIF87a",
    b"GIF89a",
    b"II*\x00",
    b"MM\x00*",
    b"\x00\x00\x00\x0cjP  ",
    b"8BPS",
)
video_magic = (b"\x1a\x45\xdf\xa3", b"YUV4MPEG2")
quicktime_atoms = frozenset({b"moov", b"mdat", b"wide", b"free", b"skip"})
archive_magic = (
    b"PK\x03\x04",
    b"\x1f\x8b",
    b"PAR1",
    b"\x93NUMPY",
    b"7z\xbc\xaf\x27\x1c",
    b"\xfd7zXZ\x00",
)
bitmap_header_sizes = frozenset({12, 40, 52, 56, 64, 108, 124})
container_brand = re.compile(rb"^....ftyp(?:heic|heix|hevc|mif1|msf1|avif)")
portable_anymap = re.compile(rb"^P[1-7]\s+(?:#[^\n]*\s+)*\d+\s+\d+")
pdf_header = re.compile(rb"(?:^|[\r\n])%PDF-")
data_uri = re.compile(rb"data:(?:image|video)/[\w.+-]+;base64,[A-Za-z0-9+/]{16}")
base64_run = re.compile(rb"[A-Za-z0-9+/]{40,}")
signoff_row = re.compile(r"`(?P<path>[^`]+)`.*?\b(?P<sha256>[0-9a-f]{64})\b")


def is_image(data: bytes) -> bool:
    bitmap_header = int.from_bytes(data[14:18], "little")
    return bool(
        data.startswith(image_magic)
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
        or container_brand.match(data[:16])
        or (data[:2] == b"BM" and bitmap_header in bitmap_header_sizes)
        or portable_anymap.match(data[:64])
    )


def is_quicktime(data: bytes) -> bool:
    size = int.from_bytes(data[:4], "big")
    if data[4:8] == b"ftyp":
        return 8 <= size <= 1024
    return data[4:8] in quicktime_atoms and 8 <= size <= len(data)


def is_video(data: bytes) -> bool:
    return bool(
        data.startswith(video_magic)
        or (data[:4] == b"RIFF" and data[8:12] == b"AVI ")
        or is_quicktime(data)
    )


def holds_embedded_media(data: bytes) -> bool:
    return bool(data_uri.search(data)) or any(
        is_image(head) or is_video(head)
        for head in (base64.b64decode(run[:32]) for run in base64_run.findall(data))
    )


def kind_of(path: Path, data: bytes) -> str | None:
    suffix = path.suffix.lower()
    if pdf_header.search(data[:1024]) or suffix == ".pdf":
        return "a PDF"
    if suffix in image_suffixes or is_image(data):
        return "an image"
    if suffix in video_suffixes or is_video(data):
        return "a video"
    if (
        suffix in archive_suffixes
        or data.startswith(archive_magic)
        or data[257:262] == b"ustar"
    ):
        return "an archive or data file"
    if holds_embedded_media(data):
        return "an embedded image or video"
    return None


def signed_off(root: Path) -> dict[str, str]:
    source = root / SIGNOFF
    if not source.is_file():
        return {}
    return {
        match["path"]: match["sha256"]
        for line in source.read_text(encoding="utf-8").splitlines()
        if line.lstrip().startswith("|") and (match := signoff_row.search(line))
    }


def allowed_by_licence(root: Path) -> dict[str, str]:
    source = root / ALLOWED
    if not source.is_file():
        return {}
    entries = json.loads(source.read_text(encoding="utf-8"))
    licensed = [
        entry
        for entry in entries
        if LICENCES.get(entry.get("source")) == entry.get("licence")
    ]
    visa = {entry["path"] for entry in licensed if entry["source"] == "VisA"}
    visa_bytes = {entry["sha256"] for entry in licensed if entry["source"] == "VisA"}
    return {
        entry["path"]: entry["sha256"]
        for entry in licensed
        if set(entry.get("shows", [])) <= visa
        and (
            entry["source"] == "VisA"
            or (
                entry["path"].startswith(OWN_FOLDERS)
                and entry["sha256"] not in visa_bytes
            )
        )
    }


def local_name(name: str) -> str:
    return name.rsplit("}", 1)[-1]


def active_svg(data: bytes) -> bool:
    if not data.lstrip().startswith(b"<"):
        return False
    try:
        tree = ElementTree.fromstring(data)
    except ElementTree.ParseError:
        return True
    for element in tree.iter():
        if local_name(str(element.tag)) in REFUSED_IN_SVG:
            return True
        for name, value in element.attrib.items():
            attribute = local_name(name)
            if attribute.lower().startswith("on"):
                return True
            if attribute == "href" and not value.startswith("#"):
                return True
    return False


def own_paths(root: Path) -> set[str]:
    source = root / ALLOWED
    if not source.is_file():
        return set()
    return {
        entry["path"]
        for entry in json.loads(source.read_text(encoding="utf-8"))
        if entry.get("source") == "this project"
    }


def printable(name: str) -> str:
    return name.encode("utf-8", "backslashreplace").decode("utf-8")


def findings(paths: list[Path], root: Path) -> list[str]:
    allowed = signed_off(root) | allowed_by_licence(root)
    own = own_paths(root)
    found = []
    for path in paths:
        full = path if path.is_absolute() else root / path
        if not full.is_file():
            continue
        name = full.relative_to(root).as_posix()
        data = full.read_bytes()
        kind = kind_of(path, data)
        if kind is None:
            continue
        listed = allowed.get(name) == hashlib.sha256(data).hexdigest()
        if listed and not (name in own and active_svg(data)):
            continue
        found.append(
            f"{printable(name)}: {kind} that is neither signed off in {SIGNOFF} "
            f"nor listed with its hash and licence in {ALLOWED}"
        )
    return found


def git_listing(root: Path, *options: str) -> list[str]:
    listing = subprocess.run(
        ["git", "ls-files", *options, "-z"],
        cwd=root,
        check=True,
        capture_output=True,
        timeout=60,
    ).stdout
    return [os.fsdecode(entry) for entry in listing.split(b"\0") if entry]


def is_utf8(name: str) -> bool:
    try:
        name.encode("utf-8")
    except UnicodeEncodeError:
        return False
    return True


def repository_files(root: Path) -> list[Path]:
    names = git_listing(root, "--cached", "--others", "--exclude-standard")
    return [Path(name) for name in names if (root / name).is_file()]


def odd_names(root: Path) -> list[str]:
    return [
        f"{printable(name)}: a file name that is not UTF-8, which this gate "
        "cannot match against the lists"
        for name in git_listing(root, "--cached", "--others", "--exclude-standard")
        if not is_utf8(name)
    ]


def submodules(root: Path) -> list[str]:
    return [
        f"{entry.split(chr(9), 1)[1]}: a submodule, whose files this gate cannot read"
        for entry in git_listing(root, "--stage")
        if entry.startswith("160000 ")
    ]


def main(arguments: list[str]) -> int:
    root = Path.cwd()
    if arguments:
        found = findings([Path(argument) for argument in arguments], root)
    else:
        found = (
            submodules(root) + odd_names(root) + findings(repository_files(root), root)
        )
    for line in found:
        print(line)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
