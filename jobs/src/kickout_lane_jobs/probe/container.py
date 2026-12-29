import struct
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import BinaryIO

ONE = 1 << 16
TURNS = {
    (ONE, 0, 0, ONE): 0,
    (0, ONE, -ONE, 0): 90,
    (-ONE, 0, 0, -ONE): 180,
    (0, -ONE, ONE, 0): 270,
}
SAMPLE_ENTRY = 78
LARGEST_INDEX = 64 * 1024 * 1024
TEN_BIT_AVC = {110, 122, 244}
EIGHT_BIT_HEVC = {1, 3}


@dataclass(frozen=True)
class Facts:
    turn: int | None
    seconds: float
    transfer: int | None
    dolby: bool
    ten_bit: bool


def index_of(file: BinaryIO) -> bytes | None:
    while header := file.read(8):
        if len(header) < 8:
            return None
        size, kind = struct.unpack(">I4s", header)
        taken = 8
        if size == 1:
            size, taken = struct.unpack(">Q", file.read(8))[0], 16
        if kind == b"moov":
            return file.read(size - taken) if size < LARGEST_INDEX else None
        if size < taken:
            return None
        file.seek(size - taken, 1)
    return None


def inside(data: bytes) -> Iterator[tuple[bytes, bytes]]:
    at = 0
    while at + 8 <= len(data):
        size, kind = struct.unpack(">I4s", data[at : at + 8])
        if size < 8:
            return
        yield kind, data[at + 8 : at + size]
        at += size


def child(data: bytes, *names: bytes) -> bytes | None:
    for name in names:
        found = next((body for kind, body in inside(data) if kind == name), None)
        if found is None:
            return None
        data = found
    return data


def clock(body: bytes) -> int:
    return int(struct.unpack(">I", body[20:24] if body[0] == 1 else body[12:16])[0])


def deeper_than_eight(record: bytes) -> bool:
    return record[1] & 31 not in EIGHT_BIT_HEVC or record[17] & 7 > 0


def facts_of(track: bytes, clock_rate: int) -> Facts | None:
    header = child(track, b"tkhd")
    table = child(track, b"mdia", b"minf", b"stbl", b"stsd")
    if header is None or table is None:
        return None
    long = header[0] == 1
    lasts = struct.unpack(">Q", header[28:36]) if long else header[20:24]
    ticks = lasts[0] if isinstance(lasts, tuple) else struct.unpack(">I", lasts)[0]
    matrix = struct.unpack(">9i", header[52:88] if long else header[40:76])
    entry = child(table[8:], *[kind for kind, _ in inside(table[8:])][:1]) or b""
    colour = None
    dolby = ten_bit = False
    for kind, body in inside(entry[SAMPLE_ENTRY:]):
        if kind == b"colr" and body[:4] in (b"nclx", b"nclc"):
            colour = struct.unpack(">H", body[6:8])[0]
        elif kind in (b"dvcC", b"dvvC", b"dvwC"):
            dolby = True
        elif kind == b"hvcC":
            ten_bit = deeper_than_eight(body)
        elif kind == b"avcC":
            ten_bit = body[1] in TEN_BIT_AVC
    return Facts(
        TURNS.get((matrix[0], matrix[1], matrix[3], matrix[4])),
        ticks / clock_rate,
        colour,
        dolby,
        ten_bit,
    )


def read_facts(path: Path) -> Facts | None:
    with path.open("rb") as file:
        if file.read(8)[4:] not in (b"ftyp", b"wide", b"moov", b"mdat", b"free"):
            return None
        file.seek(0)
        index = index_of(file)
    movie = child(index, b"mvhd") if index else None
    if index is None or movie is None:
        return None
    rate = clock(movie)
    for kind, track in inside(index):
        handler = child(track, b"mdia", b"hdlr") if kind == b"trak" else None
        if handler and handler[8:12] == b"vide":
            return facts_of(track, rate)
    return None
