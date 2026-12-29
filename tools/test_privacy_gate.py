import base64
import gzip
import hashlib
import io
import json
import pickle
import subprocess
import sys
import tarfile
import zipfile
from pathlib import Path

import pytest
from privacy_gate import findings, kind_of

repository = Path(__file__).resolve().parents[1]
png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
jpeg = b"\xff\xd8\xff\xe0" + b"\x00" * 32
pdf = b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n"


def plant(root: Path, name: str, data: bytes) -> Path:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return Path(name)


def sign_off(root: Path, name: str, data: bytes) -> None:
    digest = hashlib.sha256(data).hexdigest()
    plant(
        root,
        "docs/qa/privacy-signoff.md",
        f"| File | SHA-256 |\n| --- | --- |\n| `{name}` | {digest} |\n".encode(),
    )


mp4 = b"\x00\x00\x00\x18ftypisom\x00\x00\x02\x00isomiso2" + bytes(16)
webm = b"\x1a\x45\xdf\xa3" + bytes(28)
y4m = b"YUV4MPEG2 W640 H480 F30:1 Ip A1:1 C420jpeg\n"
avi = b"RIFF\x00\x00\x00\x00AVI LIST" + bytes(16)
planted = {
    "a PNG image": ("data/frame.png", png),
    "a PNG image renamed to .txt": ("docs/frame.txt", png),
    "a JPEG image under another suffix": ("docs/notes.md", jpeg),
    "a PDF": ("data/clips.pdf", pdf),
    "a PDF without its suffix": ("data/clips", pdf),
    "an SVG": ("site/public/frame.svg", b"<svg></svg>"),
    "a WebP image": ("data/frame.webp", b"RIFF\x00\x00\x00\x00WEBPVP8 "),
    "a phone clip": ("data/g0/clip-1.mp4", mp4),
    "a phone clip renamed to .bin": ("data/g0/clip-1.bin", mp4),
    "a QuickTime clip": ("data/g0/clip-2.mov", b"\x00\x00\x00\x08wide" + bytes(24)),
    "a WebM clip under another suffix": ("site/public/demo.dat", webm),
    "a fake camera file for Chrome": ("evals/camera/cashews.y4m", y4m),
    "a fake camera file without its suffix": ("evals/camera/cashews", y4m),
    "an AVI clip": ("data/clip.avi", avi),
    "a camera raw photograph": ("data/desk.dng", b"II*\x00" + bytes(12)),
}


@pytest.mark.parametrize(("name", "data"), planted.values(), ids=planted.keys())
def test_refuses_a_file_outside_the_signed_off_list(
    tmp_path: Path, name: str, data: bytes
) -> None:
    assert len(findings([plant(tmp_path, name, data)], tmp_path)) == 1


def zipped(name: str, data: bytes) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr(name, data)
    return buffer.getvalue()


def tarred(name: str, data: bytes) -> bytes:
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w:gz") as archive:
        member = tarfile.TarInfo(name)
        member.size = len(data)
        archive.addfile(member, io.BytesIO(data))
    return buffer.getvalue()


embedded = "data:image/png;base64," + base64.b64encode(png).decode()
embedded_video = "data:video/mp4;base64," + base64.b64encode(mp4).decode()
bare_base64 = base64.b64encode(png + bytes(40)).decode()
bmp = b"BM" + bytes(12) + (40).to_bytes(4, "little") + bytes(20)
accidents = {
    "a parquet file": ("data/frames.parquet", b"PAR1" + bytes(16) + b"PAR1"),
    "a parquet file under another suffix": ("data/frames.bin", b"PAR1" + bytes(16)),
    "a zip archive": ("data/frames.zip", zipped("frame.png", png)),
    "a gzipped tar archive": ("data/frames.tar.gz", tarred("frame.png", png)),
    "a gzip file": ("data/frames.gz", gzip.compress(png)),
    "a NumPy array": ("data/frame.npy", b"\x93NUMPY\x01\x00" + bytes(16)),
    "a pickle": ("data/frame.pkl", pickle.dumps({"pixels": [0, 1]})),
    "an embedded image in Markdown": ("docs/notes.md", f"![r]({embedded})"),
    "an embedded image in JSON": ("docs/qa/out.json", json.dumps({"image": embedded})),
    "an embedded image in HTML": ("site/page.html", f'<img src="{embedded}">'),
    "an SVG with an embedded image under XML": (
        "data/page.xml",
        f'<svg><image href="{embedded}"/></svg>',
    ),
    "a bare base64 image": ("docs/qa/out.json", json.dumps({"bytes": bare_base64})),
    "an embedded clip in HTML": ("site/page.html", f'<video src="{embedded_video}">'),
    "a bare base64 clip": (
        "docs/qa/out.json",
        json.dumps({"bytes": base64.b64encode(mp4 + bytes(40)).decode()}),
    ),
    "a BMP image under another suffix": ("data/page.dat", bmp),
    "a Photoshop file under another suffix": (
        "data/page.dat",
        b"8BPS\x00\x01" + bytes(20),
    ),
    "a PNM image under another suffix": (
        "data/page.dat",
        b"P6\n640 480\n255\n" + bytes(8),
    ),
    "a PDF whose header follows a few bytes": ("data/clips", b"\x00\x00junk\n" + pdf),
}


@pytest.mark.parametrize(("name", "data"), accidents.values(), ids=accidents.keys())
def test_refuses_the_forms_a_builder_makes_by_accident(
    tmp_path: Path, name: str, data: bytes | str
) -> None:
    content = data.encode() if isinstance(data, str) else data
    assert len(findings([plant(tmp_path, name, content)], tmp_path)) == 1


ordinary = {
    "a lockfile with base64 hashes": (
        "package-lock.json",
        json.dumps(
            {"integrity": "sha512-" + base64.b64encode(bytes(range(64))).decode()}
        ),
    ),
    "a document that names a PDF header inside a line": (
        "docs/notes.md",
        "A PDF starts with `%PDF-1.7` and an embed with `data:image/png;base64,`.\n",
    ),
    "a document whose first line starts with P and a digit": (
        "docs/plan.md",
        "P1 is the first priority.\n",
    ),
    "a document that starts with a QuickTime atom name": (
        "docs/notes.md",
        "The free tier holds it; the moov box is named here.\n",
    ),
    "a document that names YUV4MPEG2 inside a line": (
        "docs/notes.md",
        "Chrome reads a YUV4MPEG2 file as a fake camera.\n",
    ),
}


@pytest.mark.parametrize(("name", "data"), ordinary.values(), ids=ordinary.keys())
def test_passes_ordinary_files_that_look_close(
    tmp_path: Path, name: str, data: str
) -> None:
    assert findings([plant(tmp_path, name, data.encode())], tmp_path) == []


def test_refuses_a_submodule_it_cannot_read(tmp_path: Path) -> None:
    def git(*command: str) -> None:
        subprocess.run(["git", *command], cwd=tmp_path, check=True, capture_output=True)

    git("init", "-q")
    git("update-index", "--add", "--cacheinfo", f"160000,{'1' * 40},vendor/frames")
    gated = subprocess.run(
        [sys.executable, str(repository / "tools/privacy_gate.py")],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert gated.returncode == 1
    assert gated.stdout.startswith("vendor/frames: a submodule")


def test_keeps_a_signed_off_file_with_its_hash(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/frame.png", png)
    assert findings([plant(tmp_path, "data/frame.png", png)], tmp_path) == []


def test_refuses_a_signed_off_file_whose_bytes_changed(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/frame.png", png)
    assert len(findings([plant(tmp_path, "data/frame.png", png + b"x")], tmp_path)) == 1


def test_refuses_a_signed_off_name_at_another_path(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/frame.png", png)
    assert len(findings([plant(tmp_path, "data/other.png", png)], tmp_path)) == 1


@pytest.mark.parametrize(
    ("source", "licence", "kept"),
    [
        ("VisA", "CC-BY-4.0", True),
        ("VisA", "MIT", False),
        ("G0", "CC-BY-4.0", False),
        ("visitor", "CC-BY-4.0", False),
        ("this project", "MIT", False),
        ("this project", "CC-BY-4.0", False),
    ],
)
def test_allows_visa_files_by_name_hash_and_licence(
    tmp_path: Path, source: str, licence: str, kept: bool
) -> None:
    entry = {
        "path": "data/pack/capsules/000.jpg",
        "sha256": hashlib.sha256(jpeg).hexdigest(),
        "source": source,
        "licence": licence,
    }
    plant(tmp_path, "tools/allowed_media.json", json.dumps([entry]).encode())
    found = findings([plant(tmp_path, "data/pack/capsules/000.jpg", jpeg)], tmp_path)
    assert (found == []) is kept


@pytest.mark.parametrize(
    ("name", "data"),
    [
        ("jobs/src/kickout_lane_jobs/dataset/split.py", b"total = 1\n"),
        ("data/manifest.json", b'{"images": []}'),
        ("README.md", b"# Kickout Lane\n"),
    ],
)
def test_passes_code_docs_and_result_files(
    tmp_path: Path, name: str, data: bytes
) -> None:
    assert kind_of(Path(name), data) is None


def test_passes_the_repository_and_fails_on_a_plant(tmp_path: Path) -> None:
    clean = subprocess.run(
        [sys.executable, "tools/privacy_gate.py"],
        cwd=repository,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert (clean.returncode, clean.stdout) == (0, "")
    plant(tmp_path, "frame.png", png)
    planted_run = subprocess.run(
        [sys.executable, str(repository / "tools/privacy_gate.py"), "frame.png"],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert planted_run.returncode == 1
    assert planted_run.stdout.startswith("frame.png: an image")


def test_names_a_file_name_that_is_not_utf8(tmp_path: Path) -> None:
    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True, timeout=60)
    (tmp_path / "ok.md").write_bytes(b"# notes\n")
    with open(bytes(tmp_path) + b"/frame-\xff.png", "wb") as file:
        file.write(png)
    gated = subprocess.run(
        [sys.executable, str(repository / "tools/privacy_gate.py")],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert gated.returncode == 1
    assert "Traceback" not in gated.stderr
    assert gated.stdout.splitlines()[0] == (
        "frame-\\udcff.png: a file name that is not UTF-8, which this gate "
        "cannot match against the lists"
    )


def own_screenshot(tmp_path: Path, shows: list[str]) -> list[str]:
    visa = {
        "path": "data/pack/candle/anomaly-097.jpg",
        "sha256": hashlib.sha256(jpeg).hexdigest(),
        "source": "VisA",
        "licence": "CC-BY-4.0",
    }
    shot = {
        "path": "docs/design/screenshots/03-b-exits.jpg",
        "sha256": hashlib.sha256(png).hexdigest(),
        "source": "this project",
        "licence": "MIT",
        "shows": shows,
    }
    plant(tmp_path, "tools/allowed_media.json", json.dumps([visa, shot]).encode())
    plant(tmp_path, "data/pack/candle/anomaly-097.jpg", jpeg)
    return findings(
        [plant(tmp_path, "docs/design/screenshots/03-b-exits.jpg", png)], tmp_path
    )


def test_keeps_a_screenshot_that_names_the_visa_pictures_it_shows(
    tmp_path: Path,
) -> None:
    assert own_screenshot(tmp_path, ["data/pack/candle/anomaly-097.jpg"]) == []


def test_refuses_a_screenshot_that_names_a_picture_not_on_the_visa_list(
    tmp_path: Path,
) -> None:
    found = own_screenshot(tmp_path, ["data/unreviewed/desk.jpg"])

    assert len(found) == 1
    assert found[0].startswith("docs/design/screenshots/03-b-exits.jpg: an image")


def listed_as_own(
    tmp_path: Path, name: str, data: bytes, shows: list[str] | None = None
) -> list[str]:
    visa = {
        "path": "data/pack/candle/anomaly-097.jpg",
        "sha256": hashlib.sha256(jpeg).hexdigest(),
        "source": "VisA",
        "licence": "CC-BY-4.0",
    }
    own = {
        "path": name,
        "sha256": hashlib.sha256(data).hexdigest(),
        "source": "this project",
        "licence": "MIT",
        "shows": shows or [],
    }
    plant(tmp_path, "tools/allowed_media.json", json.dumps([visa, own]).encode())
    plant(tmp_path, "data/pack/candle/anomaly-097.jpg", jpeg)
    return findings([plant(tmp_path, name, data)], tmp_path)


stranger = b"\xff\xd8\xff\xe1" + b"stranger" * 8
hidden_frame = png + b"acTL" + bytes(8) + b"fdAT" + bytes(16)
embedding = (
    b'<svg xmlns="http://www.w3.org/2000/svg">'
    b'<image href="data:image/jpeg;base64,/9j/4AAQ"/></svg>'
)
scripted = b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
closed = {
    "a camera frame waiting for sign-off": ("data/unreviewed/desk.jpg", stranger, []),
    "a picture under data": ("data/pack/candle/ours.jpg", stranger, []),
    "a VisA picture claimed as ours": ("docs/design/candle.jpg", jpeg, []),
    "a VisA picture naming itself": (
        "docs/design/candle.jpg",
        jpeg,
        ["data/pack/candle/anomaly-097.jpg"],
    ),
    "an SVG that embeds a picture": ("site/public/icon.svg", embedding, []),
    "an SVG with a script": ("site/public/icon.svg", scripted, []),
    "an SVG with a script in a namespace": (
        "site/public/icon.svg",
        b'<svg:svg xmlns:svg="http://www.w3.org/2000/svg">'
        b"<svg:script>alert(1)</svg:script></svg:svg>",
        [],
    ),
    "an SVG with a data address behind an entity": (
        "site/public/icon.svg",
        b'<svg xmlns="http://www.w3.org/2000/svg"><filter id="f">'
        b'<feImage href="data&#58;image/jpeg;base64,/9j/4AAQ"/></filter></svg>',
        [],
    ),
    "an SVG with an event attribute": (
        "site/public/icon.svg",
        b'<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>',
        [],
    ),
    "a picture outside the design and the site": ("docs/qa/frame.jpg", stranger, []),
}


@pytest.mark.parametrize(("name", "data", "shows"), closed.values(), ids=closed.keys())
def test_refuses_what_comes_through_the_door_of_this_project(
    tmp_path: Path, name: str, data: bytes, shows: list[str]
) -> None:
    assert len(listed_as_own(tmp_path, name, data, shows)) == 1


unseen = {
    "a stranger's photograph listed as ours": ("docs/design/desk.jpg", stranger),
    "an APNG with a hidden second frame": ("docs/design/loop.png", hidden_frame),
}


@pytest.mark.parametrize(("name", "data"), unseen.values(), ids=unseen.keys())
def test_does_not_see_what_a_listed_picture_of_ours_holds(
    tmp_path: Path, name: str, data: bytes
) -> None:
    assert listed_as_own(tmp_path, name, data) == []
