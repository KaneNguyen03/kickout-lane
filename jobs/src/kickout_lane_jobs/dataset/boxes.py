from dataclasses import dataclass, field

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import Image, halve

Box = tuple[int, int, int, int]
Mask = NDArray[np.bool_]


@dataclass(frozen=True)
class Settings:
    expected: int | None
    smallest: float


SETTINGS = {
    "candle": Settings(expected=4, smallest=0.02),
    "capsules": Settings(expected=None, smallest=0.003),
    "cashew": Settings(expected=1, smallest=0.05),
    "pcb1": Settings(expected=1, smallest=0.05),
}
BORDER = 0.03
TOUCHING = 1.7
MERGE = 25


@dataclass
class Part:
    box: Box
    area: int
    cut: bool
    touching: bool = False


@dataclass
class Defect:
    box: Box
    area: int
    classes: list[int]
    parts: list[int] = field(default_factory=list)


def otsu(values: NDArray[np.uint8]) -> int:
    counts = np.bincount(values.ravel(), minlength=256).astype(np.float64)
    levels = np.arange(256, dtype=np.float64)
    weight = np.cumsum(counts)
    mass = np.cumsum(counts * levels)
    total, total_mass = weight[-1], mass[-1]
    background = weight[:-1]
    foreground = total - background
    valid = (background > 0) & (foreground > 0)
    between = np.zeros(255, dtype=np.float64)
    mean_back = mass[:-1][valid] / background[valid]
    mean_fore = (total_mass - mass[:-1][valid]) / foreground[valid]
    between[valid] = (
        background[valid] * foreground[valid] * (mean_back - mean_fore) ** 2
    )
    return int(np.argmax(between))


def foreground_score(image: Image) -> NDArray[np.uint8]:
    value = image.max(axis=2).astype(np.int16)
    chroma = value - image.min(axis=2).astype(np.int16)
    height, width = value.shape
    border = max(2, int(min(height, width) * BORDER))
    frame = np.ones((height, width), dtype=np.bool_)
    frame[border:-border, border:-border] = False
    brighter = value - int(np.median(value[frame]))
    stronger = chroma - int(np.median(chroma[frame]))
    return np.clip(np.maximum(brighter, stronger), 0, 255).astype(np.uint8)


def ellipse(size: int) -> NDArray[np.uint8]:
    return np.asarray(
        cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size)), dtype=np.uint8
    )


def fill_holes(mask: NDArray[np.uint8]) -> NDArray[np.uint8]:
    count, labels, stats, _ = cv2.connectedComponentsWithStats(
        np.asarray(mask == 0, dtype=np.uint8), connectivity=4
    )
    height, width = mask.shape
    filled = mask.copy()
    for label in range(1, count):
        x, y, w, h = (int(value) for value in stats[label, :4])
        if x > 0 and y > 0 and x + w < width and y + h < height:
            filled[labels == label] = 1
    return filled


def part_mask(half: Image) -> NDArray[np.uint8]:
    score = foreground_score(half)
    mask = np.asarray(score > otsu(score), dtype=np.uint8)
    mask = np.asarray(cv2.morphologyEx(mask, cv2.MORPH_OPEN, ellipse(3)), np.uint8)
    mask = np.asarray(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, ellipse(9)), np.uint8)
    return fill_holes(mask)


def find_parts(
    image: Image, settings: Settings
) -> tuple[list[Part], NDArray[np.int32]]:
    half = halve(image)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(
        part_mask(half), connectivity=8
    )
    height, width = half.shape[:2]
    smallest = settings.smallest * height * width
    parts: list[Part] = []
    kept = np.zeros(count, dtype=np.int32)
    for label in range(1, count):
        x, y, w, h, area = (int(value) for value in stats[label])
        if area < smallest:
            continue
        cut = x == 0 or y == 0 or x + w == width or y + h == height
        parts.append(Part((2 * x, 2 * y, 2 * w, 2 * h), 4 * area, cut))
        kept[label] = len(parts)
    if len(parts) >= 3:
        middle = float(np.median([part.area for part in parts]))
        for part in parts:
            part.touching = part.area > TOUCHING * middle
    return parts, np.asarray(kept[np.asarray(labels, dtype=np.int64)], np.int32)


def find_defects(
    mask: NDArray[np.uint8], part_labels: NDArray[np.int32]
) -> list[Defect]:
    marked = np.asarray(mask > 0, dtype=np.uint8)
    grown = np.asarray(cv2.dilate(marked, ellipse(2 * MERGE + 1)), dtype=np.uint8)
    count, regions = cv2.connectedComponents(grown, connectivity=8)
    regions = np.asarray(regions, dtype=np.int64)
    full_parts = np.repeat(np.repeat(part_labels, 2, axis=0), 2, axis=1)
    padded = np.zeros(mask.shape, dtype=np.int32)
    rows = min(mask.shape[0], full_parts.shape[0])
    columns = min(mask.shape[1], full_parts.shape[1])
    padded[:rows, :columns] = full_parts[:rows, :columns]
    defects = []
    for label in range(1, count):
        inside = (regions == label) & (marked > 0)
        ys, xs = np.nonzero(inside)
        if len(xs) == 0:
            continue
        x, y = int(xs.min()), int(ys.min())
        box = (x, y, int(xs.max()) - x + 1, int(ys.max()) - y + 1)
        classes = sorted(int(value) for value in np.unique(mask[inside]))
        touched = sorted(int(value) - 1 for value in np.unique(padded[inside]) if value)
        defects.append(Defect(box, len(xs), classes, touched))
    return defects
