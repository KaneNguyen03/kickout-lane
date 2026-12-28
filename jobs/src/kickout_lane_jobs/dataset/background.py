from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import Image, gray

FRAME = 0.06
GAP = 0.03
FEWEST = 2000
BOARD = 40
BAND = (8, 55)


def frame_mask(
    height: int, width: int, boxes: list[list[int]], scale: int
) -> NDArray[np.bool_]:
    edge = max(2, int(min(height, width) * FRAME))
    gap = int(min(height, width) * GAP)
    mask = np.zeros((height, width), dtype=np.bool_)
    mask[:edge] = mask[-edge:] = True
    mask[:, :edge] = mask[:, -edge:] = True
    for x, y, w, h in boxes:
        x, y, w, h = x // scale, y // scale, -(-w // scale), -(-h // scale)
        mask[max(0, y - gap) : y + h + gap, max(0, x - gap) : x + w + gap] = False
    if mask.sum() < FEWEST:
        mask[:edge] = mask[-edge:] = True
        mask[:, :edge] = mask[:, -edge:] = True
    return mask


def lower_median(values: NDArray[np.int64]) -> int:
    return int(np.partition(values, (len(values) - 1) // 2)[(len(values) - 1) // 2])


def percentile(values: NDArray[np.int64], share: int) -> int:
    index = (len(values) - 1) * share // 100
    return int(np.partition(values, index)[index])


def cloth(half: Image, boxes: list[list[int]]) -> dict[str, Any]:
    height, width = half.shape[:2]
    mask = frame_mask(height, width, boxes, 2)
    grey = gray(half)
    pixels = half[mask].astype(np.int64)
    inner = mask.copy()
    inner[0] = inner[-1] = False
    inner[:, 0] = inner[:, -1] = False
    inner[1:-1, 1:-1] &= mask[:-2, 1:-1] & mask[2:, 1:-1] & mask[1:-1, :-2]
    inner[1:-1, 1:-1] &= mask[1:-1, 2:]
    centre = grey[1:-1, 1:-1]
    laplace = np.abs(
        4 * centre - grey[:-2, 1:-1] - grey[2:, 1:-1] - grey[1:-1, :-2] - grey[1:-1, 2:]
    )
    edges = laplace[inner[1:-1, 1:-1]]
    values = grey[mask]
    return {
        "median": [lower_median(pixels[:, channel]) for channel in range(3)],
        "spread": percentile(values, 90) - percentile(values, 10),
        "sharpness": int(edges.sum() * 10 // max(1, len(edges))),
        "pixels": int(mask.sum()),
    }


def pins_up(half: Image, box: list[int]) -> tuple[bool, int, int]:
    x, w = box[0] // 2, box[2] // 2
    columns = half[:, x + w * 3 // 10 : x + w * 7 // 10].astype(np.int64)
    blue = (columns[..., 0] - columns[..., 2]) > BOARD
    rows = np.flatnonzero(blue.mean(axis=1) > 0.3)
    if len(rows) == 0:
        return False, 0, 0
    top, bottom = int(rows.min()), int(rows.max())
    grey = gray(np.asarray(columns, dtype=np.uint8))
    near, far = BAND

    def texture(first: int, last: int) -> int:
        band = grey[max(0, first) : max(0, last)]
        if band.shape[0] < 2:
            return 0
        return int(np.abs(np.diff(band, axis=1)).sum() * 10 // band.size)

    above = texture(top - far, top - near)
    below = texture(bottom + near, bottom + far)
    return above > below, above, below
