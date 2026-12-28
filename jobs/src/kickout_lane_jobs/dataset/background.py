import hashlib
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import Image, gray

FRAME = 0.06
GAP = 0.03
FEWEST = 2000
BOARD = 40
BAND = (8, 55)
WIDEN = 10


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


def within(mask: NDArray[np.bool_], fallback: NDArray[np.bool_]) -> NDArray[np.bool_]:
    return mask if mask.any() else fallback


def mean_step(values: NDArray[np.int64], kept: NDArray[np.bool_]) -> int:
    return int(values[kept].sum() * 10 // max(1, int(kept.sum())))


def cloth_apart(half: Image, boxes: list[list[int]]) -> dict[str, Any]:
    height, width = half.shape[:2]
    frame = frame_mask(height, width, boxes, 2)
    edge = max(2, int(min(height, width) * FRAME))
    grey = gray(half)
    rows = np.arange(height)[:, None]
    columns = np.arange(width)[None, :]
    bands = [
        np.broadcast_to(rows < edge, (height, width)),
        np.broadcast_to(rows >= height - edge, (height, width)),
        np.broadcast_to(columns < edge, (height, width)),
        np.broadcast_to(columns >= width - edge, (height, width)),
    ]
    corners = bands[0] | bands[1]
    corners = corners & (bands[2] | bands[3])
    values = grey[frame]
    across = frame[:, 1:] & frame[:, :-1]
    down = frame[1:] & frame[:-1]
    median = cv2.medianBlur(grey.astype(np.uint8), 3).astype(np.int64)
    inner = frame.copy()
    inner[0] = inner[-1] = False
    inner[:, 0] = inner[:, -1] = False
    lab = cv2.cvtColor(half, cv2.COLOR_BGR2LAB).astype(np.int64)
    return {
        "percentiles": [percentile(values, share) for share in (5, 25, 75, 95)],
        "sides": [lower_median(grey[within(frame & band, band)]) for band in bands],
        "corners": lower_median(grey[within(frame & corners, corners)]),
        "gradients": [
            mean_step(np.abs(np.diff(grey, axis=1)), across),
            mean_step(np.abs(np.diff(grey, axis=0)), down),
        ],
        "noise": mean_step(np.abs(grey - median), inner),
        "lab": [lower_median(lab[..., channel][frame]) for channel in range(3)],
    }


def part_colour(
    half: Image, parts: list[list[int]], defects: list[list[int]]
) -> list[int] | None:
    mask = np.zeros(half.shape[:2], dtype=np.bool_)
    for x, y, w, h in parts:
        mask[y // 2 : -(-(y + h) // 2), x // 2 : -(-(x + w) // 2)] = True
    for x, y, w, h in defects:
        top, left = max(0, y - WIDEN), max(0, x - WIDEN)
        bottom, right = y + h + WIDEN, x + w + WIDEN
        mask[top // 2 : -(-bottom // 2), left // 2 : -(-right // 2)] = False
    if not mask.any():
        return None
    lab = cv2.cvtColor(half, cv2.COLOR_BGR2LAB).astype(np.int64)
    return [lower_median(lab[..., channel][mask]) for channel in range(3)]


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


FOLDS = 5
RIDGE = 1.0
PROBE_SEED = "kickout-lane-probe-1"


def auroc(scores: NDArray[np.float64], labels: NDArray[np.bool_]) -> float:
    order = np.argsort(scores, kind="stable")
    ranks = np.empty(len(scores), dtype=np.float64)
    ranks[order] = np.arange(1, len(scores) + 1)
    for value in np.unique(scores):
        tied = scores == value
        ranks[tied] = ranks[tied].mean()
    positive = int(labels.sum())
    negative = len(labels) - positive
    return float(
        (ranks[labels].sum() - positive * (positive + 1) / 2) / (positive * negative)
    )


def fold_keys(images: list[dict[str, Any]]) -> dict[str, str]:
    key = {image["id"]: image["id"] for image in images}

    def root(name: str) -> str:
        while key[name] != name:
            name = key[name]
        return name

    joined = [
        (image["id"], image["partner"]) for image in images if image.get("partner")
    ]
    by_group: dict[int, list[str]] = {}
    for image in images:
        if image.get("group") is not None:
            by_group.setdefault(image["group"], []).append(image["id"])
    joined += [
        (members[0], other) for members in by_group.values() for other in members
    ]
    for first, second in joined:
        if first in key and second in key:
            a, b = sorted((root(first), root(second)))
            key[b] = a
    return {name: root(name) for name in key}


def fold_of(name: str) -> int:
    digest = hashlib.sha256(f"{PROBE_SEED}:{name}".encode()).hexdigest()
    return int(digest[:8], 16) % FOLDS


class TooFewError(ValueError):
    pass


def probe(
    numbers: NDArray[np.float64], labels: NDArray[np.bool_], keys: list[str]
) -> float:
    folds = np.array([fold_of(key) for key in keys])
    for fold in range(FOLDS):
        train = folds != fold
        if not (~train).any() or labels[train].all() or not labels[train].any():
            raise TooFewError(
                f"{int((~labels).sum())} normal and {int(labels.sum())} anomalous "
                f"pictures are too few for {FOLDS} folds"
            )
    scores = np.zeros(len(labels), dtype=np.float64)
    for fold in range(FOLDS):
        train = folds != fold
        mean = numbers[train].mean(axis=0)
        spread = numbers[train].std(axis=0) + 1e-9
        z = (numbers - mean) / spread
        design = np.c_[z, z**2, np.ones(len(z))]
        solution = ridge_fit(design[train], labels[train], RIDGE / len(design))
        scores[~train] = design[~train] @ solution
    return auroc(scores, labels)


def ridge_fit(
    design: NDArray[np.float64], labels: NDArray[np.bool_], ridge: float = 0.0
) -> NDArray[np.float64]:
    weight = np.where(labels, 0.5 / labels.sum(), 0.5 / (~labels).sum())
    a = design * weight[:, None]
    return np.asarray(
        np.linalg.solve(
            a.T @ design + ridge * np.eye(design.shape[1]),
            a.T @ (2.0 * labels - 1),
        ),
        dtype=np.float64,
    )
