import math
import struct
from collections.abc import Callable, Sequence
from pathlib import Path

import cv2
import numpy as np
from kickout_lane_jobs.dataset.images import Image

WIDTH, HEIGHT = 1280, 720
BITS = 10
CELL = 40
DOT = 16
STEP = 48
RED = (30, 30, 220)
BLUE = (220, 60, 30)
GROUND = (58, 60, 62)
PART = (90, 180, 230)
NESTED = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts"}
CLOCK = 15360

Box = tuple[bytes, "bytes | list[Box]"]


def coded(index: int, width: int = WIDTH, height: int = HEIGHT) -> Image:
    image = np.full((height, width, 3), GROUND, dtype=np.uint8)
    image[:CELL] = RED
    image[:, :CELL] = BLUE
    for bit in range(BITS):
        left = 2 * CELL + bit * STEP
        image[2 * CELL : 2 * CELL + DOT, left : left + DOT] = 240 * (index >> bit & 1)
    for row in range(2):
        for column in range(3):
            middle = (width * (column + 1) // 4, height * (2 + 2 * row) // 6)
            cv2.ellipse(image, middle, (60, 36), 0, 0, 360, PART, -1)
    return image


def code_of(image: Image) -> int:
    middle = 2 * CELL + DOT // 2
    return sum(
        1 << bit
        for bit in range(BITS)
        if image[middle, 2 * CELL + bit * STEP + DOT // 2].mean() > 125
    )


def written(
    path: Path,
    frames: int,
    draw: Callable[[int], Image] = coded,
    rate: float = 30,
) -> Path:
    height, width = draw(0).shape[:2]
    fourcc = cv2.VideoWriter.fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(path), cv2.CAP_FFMPEG, fourcc, rate, (width, height))
    for index in range(frames):
        writer.write(draw(index))
    writer.release()
    return path


def boxes_in(data: bytes) -> list[Box]:
    found: list[Box] = []
    at = 0
    while at < len(data):
        size, kind = struct.unpack(">I4s", data[at : at + 8])
        body = data[at + 8 : at + size]
        found.append((kind, boxes_in(body) if kind in NESTED else body))
        at += size
    return found


def bytes_of(boxes: Sequence[Box]) -> bytes:
    out = b""
    for kind, body in boxes:
        inner = body if isinstance(body, bytes) else bytes_of(body)
        out += struct.pack(">I4s", len(inner) + 8, kind) + inner
    return out


def changed(boxes: list[Box], kind: bytes, change: Callable[[bytes], bytes]) -> None:
    for index, (name, body) in enumerate(boxes):
        if isinstance(body, list):
            changed(body, kind, change)
        elif name == kind:
            boxes[index] = (name, change(body))


def patched(path: Path, kind: bytes, change: Callable[[bytes], bytes]) -> Path:
    boxes = boxes_in(path.read_bytes())
    changed(boxes, kind, change)
    path.write_bytes(bytes_of(boxes))
    return path


def turned(path: Path, degrees: int, mirrored: bool = False) -> Path:
    cos, sin = (round(f(math.radians(degrees))) for f in (math.cos, math.sin))
    flip = -1 if mirrored else 1
    values = [cos * flip, sin * flip, 0, -sin, cos, 0, 0, 0, 1]
    matrix = b"".join(
        struct.pack(">i", value * (1 << 30 if i % 3 == 2 else 1 << 16))
        for i, value in enumerate(values)
    )
    return patched(path, b"tkhd", lambda body: body[:40] + matrix + body[76:])


def lasting(path: Path, ticks: int) -> Path:
    short = struct.pack(">I", ticks * 1000 // CLOCK)
    patched(path, b"mvhd", lambda body: body[:16] + short + body[20:])
    patched(path, b"tkhd", lambda body: body[:20] + short + body[24:])
    patched(path, b"elst", lambda body: body[:8] + short + body[12:])
    long = struct.pack(">I", ticks)
    return patched(path, b"mdhd", lambda body: body[:16] + long + body[20:])


def wavering(path: Path, durations: Sequence[int]) -> Path:
    table = struct.pack(">II", 0, len(durations)) + b"".join(
        struct.pack(">II", 1, duration) for duration in durations
    )
    patched(path, b"stts", lambda _: table)
    return lasting(path, sum(durations))


def with_colours(path: Path, primaries: int, transfer: int, matrix: int) -> Path:
    colr = struct.pack(
        ">I4s4sHHHB", 19, b"colr", b"nclx", primaries, transfer, matrix, 0
    )

    def add(body: bytes) -> bytes:
        size = struct.unpack(">I", body[8:12])[0]
        return body[:8] + struct.pack(">I", size + 19) + body[12:] + colr

    return patched(path, b"stsd", add)


def cut_short(path: Path, share: float) -> Path:
    boxes = boxes_in(path.read_bytes())
    order = {b"ftyp": 0, b"moov": 1}
    moved = sorted(boxes, key=lambda box: order.get(box[0], 2))
    before = data_starts(bytes_of(boxes))
    shift = data_starts(bytes_of(moved)) - before

    def later(body: bytes) -> bytes:
        count = struct.unpack(">I", body[4:8])[0]
        offsets = struct.unpack(f">{count}I", body[8:])
        return body[:8] + struct.pack(f">{count}I", *(o + shift for o in offsets))

    changed(moved, b"stco", later)
    data = bytes_of(moved)
    start = data_starts(data)
    path.write_bytes(data[: start + int((len(data) - start) * share)])
    return path


def data_starts(data: bytes) -> int:
    at = 0
    while at < len(data):
        size, kind = struct.unpack(">I4s", data[at : at + 8])
        if kind == b"mdat":
            return at + 8
        at += size
    raise ValueError("no data")
