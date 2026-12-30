import argparse
import hashlib
import json
import re
import struct
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

import cv2
import numpy as np
from numpy.typing import NDArray

MOCKUPS = Path("docs/design/mockups")
SHOTS = Path("docs/design/screenshots")
LOOP = Path("docs/design/loop.png")
ICON = Path("site/public/icon.svg")
ALLOWED = Path("tools/allowed_media.json")
pack_picture = re.compile(r"data/pack/[a-z0-9_/-]+\.jpg")
QUALITY = 88
FPS = 10
SECONDS = 8
SHOTS_LIST = [
    ("01-a-station", "a-station.html", 1440, 1, "dark"),
    ("02-a-station", "a-station.html", 390, 2, "dark"),
    ("03-b-exits", "b-exits.html", 1440, 1, "light"),
    ("04-b-exits", "b-exits.html", 390, 2, "light"),
    ("05-b-exits", "b-exits-dark.html", 1440, 1, "dark"),
    ("06-b-exits", "b-exits-dark.html", 390, 2, "dark"),
    ("07-ledger", "ledger.html", 1440, 1, "light"),
    ("08-ledger", "ledger.html", 390, 2, "light"),
    ("09-latency", "latency.html", 1440, 1, "light"),
    ("10-latency", "latency.html", 390, 2, "light"),
    ("11-worse", "worse.html", 1440, 1, "light"),
    ("12-worse", "worse.html", 390, 2, "light"),
    ("13-scorecard", "scorecard.html", 1440, 1, "light"),
    ("14-scorecard", "scorecard.html", 390, 2, "light"),
    ("15-how", "how.html", 1440, 1, "light"),
    ("16-how", "how.html", 390, 2, "light"),
    ("17-camera", "camera.html", 1440, 1, "light"),
    ("18-camera", "camera.html", 390, 2, "light"),
    ("19-states", "states.html", 1440, 1, "light"),
    ("20-states", "states.html", 390, 2, "light"),
    ("21-card", "card.html", 1123, 1, "light"),
]


def render(
    chrome: str, work: Path, url: str, width: int, height: int, scale: float
) -> Path:
    target = work / "shot.png"
    profile = work / "profile"
    subprocess.run(
        [
            chrome,
            "--no-sandbox",
            "--disable-gpu",
            "--hide-scrollbars",
            f"--user-data-dir={profile}",
            "--allow-file-access-from-files",
            "--font-render-hinting=none",
            "--virtual-time-budget=5000",
            f"--force-device-scale-factor={scale}",
            f"--window-size={width},{height}",
            f"--screenshot={target}",
            url,
        ],
        check=True,
        capture_output=True,
        timeout=180,
    )
    return target


def trimmed(picture: NDArray[np.uint8], margin: int) -> NDArray[np.uint8]:
    last = picture[-1].astype(np.int32)
    differs = np.abs(picture.astype(np.int32) - last).sum(axis=(1, 2)) > 0
    rows = np.flatnonzero(differs)
    end = int(rows.max()) + 1 + margin if len(rows) else picture.shape[0]
    return picture[: min(end, picture.shape[0])]


def shots(chrome: str, root: Path, work: Path) -> list[Path]:
    written = []
    (root / SHOTS).mkdir(parents=True, exist_ok=True)
    for name, page, width, scale, scheme in SHOTS_LIST:
        url = (root / MOCKUPS / page).resolve().as_uri()
        raw = render(chrome, work, url, width, 4200 if width < 800 else 2800, scale)
        read = cv2.imread(str(raw), cv2.IMREAD_COLOR)
        if read is None:
            raise RuntimeError(f"{page} gave no picture")
        picture = np.asarray(read, dtype=np.uint8)
        out = root / SHOTS / f"{name}-{width}-{scheme}.jpg"
        ok, data = cv2.imencode(
            ".jpg",
            trimmed(picture, 24 * scale),
            [cv2.IMWRITE_JPEG_QUALITY, QUALITY, cv2.IMWRITE_JPEG_OPTIMIZE, 1],
        )
        if not ok:
            raise RuntimeError(f"{page} could not be encoded")
        out.write_bytes(data.tobytes())
        written.append(out)
    return written


def chunk(kind: bytes, data: bytes) -> bytes:
    body = kind + data
    return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))


def png_parts(picture: NDArray[np.uint8]) -> tuple[bytes, bytes]:
    ok, encoded = cv2.imencode(".png", picture, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    if not ok:
        raise RuntimeError("a frame could not be encoded")
    data = encoded.tobytes()
    header, image = b"", b""
    at = 8
    while at < len(data):
        length = struct.unpack(">I", data[at : at + 4])[0]
        kind = data[at + 4 : at + 8]
        body = data[at + 8 : at + 8 + length]
        if kind == b"IHDR":
            header = body
        elif kind == b"IDAT":
            image += body
        at += 12 + length
    return header, image


def changed_box(
    previous: NDArray[np.uint8], current: NDArray[np.uint8]
) -> tuple[int, int, int, int]:
    differs = np.abs(previous.astype(np.int32) - current.astype(np.int32)).sum(axis=2)
    rows = np.flatnonzero(differs.any(axis=1))
    columns = np.flatnonzero(differs.any(axis=0))
    if len(rows) == 0:
        return 0, 0, 1, 1
    top, bottom = int(rows.min()), int(rows.max()) + 1
    left, right = int(columns.min()), int(columns.max()) + 1
    return left, top, right - left, bottom - top


def apng(frames: list[NDArray[np.uint8]], fps: int) -> bytes:
    height, width = frames[0].shape[:2]
    header, _ = png_parts(frames[0])
    out = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
    out += chunk(b"acTL", struct.pack(">II", len(frames), 0))
    sequence = 0
    previous = None
    for index, frame in enumerate(frames):
        if previous is None:
            x, y, w, h = 0, 0, width, height
        else:
            x, y, w, h = changed_box(previous, frame)
        control = struct.pack(">IIIIIHHBB", sequence, w, h, x, y, 1, fps, 0, 0)
        out += chunk(b"fcTL", control)
        sequence += 1
        _, image = png_parts(frame[y : y + h, x : x + w])
        if index == 0:
            out += chunk(b"IDAT", image)
        else:
            out += chunk(b"fdAT", struct.pack(">I", sequence) + image)
            sequence += 1
        previous = frame
    return out + chunk(b"IEND", b"")


def loop_frames(chrome: str, root: Path, work: Path) -> list[NDArray[np.uint8]]:
    page = (root / MOCKUPS / "loop.html").read_text(encoding="utf-8")
    base = (root / MOCKUPS).resolve().as_uri() + "/"
    frames = []
    for index in range(FPS * SECONDS):
        moment = index / FPS
        style = (
            f'<base href="{base}" /><style>:root {{ --t: {moment:.2f}s !important; '
            "--play: paused !important } body { min-height: 0; display: block; "
            "margin: 0 } .artboard { border-radius: 0 }</style>"
        )
        frame_page = work / "frame.html"
        frame_page.write_text(page.replace("<head>", "<head>" + style, 1), "utf-8")
        raw = render(chrome, work, frame_page.as_uri(), 1280, 720, 0.5)
        read = cv2.imread(str(raw), cv2.IMREAD_COLOR)
        if read is None:
            raise RuntimeError(f"frame {index} gave no picture")
        frames.append(np.asarray(read, dtype=np.uint8))
    return frames


def shown(root: Path, page: str) -> list[str]:
    text = (root / MOCKUPS / page).read_text(encoding="utf-8")
    return sorted(set(pack_picture.findall(text)))


def own_entries(root: Path) -> list[dict[str, object]]:
    pictures: list[tuple[Path, list[str]]] = [(ICON, [])]
    pictures += [
        (SHOTS / f"{name}-{width}-{scheme}.jpg", shown(root, page))
        for name, page, width, _, scheme in SHOTS_LIST
    ]
    pictures.append((LOOP, shown(root, "loop.html")))
    return [
        {
            "path": path.as_posix(),
            "sha256": hashlib.sha256((root / path).read_bytes()).hexdigest(),
            "source": "this project",
            "licence": "MIT",
            "shows": shows,
        }
        for path, shows in pictures
    ]


def allow(root: Path) -> int:
    entries = json.loads((root / ALLOWED).read_text(encoding="utf-8"))
    visa = [entry for entry in entries if entry["source"] == "VisA"]
    own = own_entries(root)
    text = json.dumps(visa + own, indent=2) + "\n"
    (root / ALLOWED).write_text(text, encoding="utf-8")
    return len(own)


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="design_shots")
    parser.add_argument("what", choices=["shots", "loop", "allow"])
    parser.add_argument("--chrome")
    options = parser.parse_args(arguments)
    root = Path.cwd()
    if options.what == "allow":
        print(f"{allow(root)} pictures of this project listed in {ALLOWED}")
        return 0
    if options.chrome is None:
        parser.error("shots and loop need --chrome")
    with tempfile.TemporaryDirectory() as scratch:
        work = Path(scratch)
        if options.what == "shots":
            for path in shots(options.chrome, root, work):
                print(f"{path.relative_to(root)} {path.stat().st_size}")
            return 0
        data = apng(loop_frames(options.chrome, root, work), FPS)
    (root / LOOP).write_bytes(data)
    print(f"{LOOP} {len(data)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
