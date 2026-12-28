import struct

import cv2
import numpy as np
from numpy.typing import NDArray

Image = NDArray[np.uint8]

start_of_frame = frozenset({0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB})


def jpeg_header(data: bytes) -> tuple[int, int, int | None]:
    if not data.startswith(b"\xff\xd8"):
        raise ValueError("not a JPEG")
    orientation = None
    offset = 2
    while offset + 4 <= len(data):
        if data[offset] != 0xFF:
            raise ValueError("a JPEG marker is missing")
        marker = data[offset + 1]
        length = struct.unpack(">H", data[offset + 2 : offset + 4])[0]
        segment = data[offset + 4 : offset + 2 + length]
        if marker == 0xE1 and segment.startswith(b"Exif\x00\x00"):
            orientation = exif_orientation(segment[6:])
        if marker in start_of_frame:
            height, width = struct.unpack(">HH", segment[1:5])
            return width, height, orientation
        offset += 2 + length
    raise ValueError("the JPEG has no frame header")


def exif_orientation(tiff: bytes) -> int | None:
    order = {b"II": "<", b"MM": ">"}.get(tiff[:2])
    if order is None or len(tiff) < 8:
        return None
    first = struct.unpack(order + "I", tiff[4:8])[0]
    if first + 2 > len(tiff):
        return None
    count = struct.unpack(order + "H", tiff[first : first + 2])[0]
    for index in range(count):
        entry = first + 2 + 12 * index
        if entry + 12 > len(tiff):
            return None
        tag, _, _, value = struct.unpack(order + "HHIH", tiff[entry : entry + 10])
        if tag == 0x0112:
            return int(value)
    return None


def decode(data: bytes, flags: int = cv2.IMREAD_COLOR) -> Image | None:
    image = cv2.imdecode(
        np.frombuffer(data, dtype=np.uint8), flags | cv2.IMREAD_IGNORE_ORIENTATION
    )
    return None if image is None else np.asarray(image, dtype=np.uint8)


def halve(image: Image) -> Image:
    height, width = image.shape[0] // 2 * 2, image.shape[1] // 2 * 2
    pixels = image[:height, :width].astype(np.uint32)
    total = (
        pixels[0::2, 0::2]
        + pixels[1::2, 0::2]
        + pixels[0::2, 1::2]
        + pixels[1::2, 1::2]
    )
    return ((total + 2) // 4).astype(np.uint8)


def gray(image: Image) -> NDArray[np.int64]:
    blue, green, red = (image[..., channel].astype(np.int64) for channel in range(3))
    return np.asarray((red * 299 + green * 587 + blue * 114 + 500) // 1000, np.int64)


def block_means(
    values: NDArray[np.int64], rows: int, columns: int
) -> NDArray[np.int64]:
    height, width = values.shape
    row_edges = [height * index // rows for index in range(rows + 1)]
    column_edges = [width * index // columns for index in range(columns + 1)]
    means = np.zeros((rows, columns), dtype=np.int64)
    for row in range(rows):
        for column in range(columns):
            block = values[
                row_edges[row] : row_edges[row + 1],
                column_edges[column] : column_edges[column + 1],
            ]
            means[row, column] = int(block.sum()) // block.size
    return means


def blocks(image: Image) -> NDArray[np.int64]:
    return block_means(gray(image), 8, 9)


def dhash_of(means: NDArray[np.int64]) -> int:
    bits = (means[:, :-1] > means[:, 1:]).flatten()
    return int("".join("1" if bit else "0" for bit in bits), 2)


def dhash(image: Image) -> int:
    return dhash_of(blocks(image))


def hamming(first: int, second: int) -> int:
    return (first ^ second).bit_count()
