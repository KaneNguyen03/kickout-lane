import math
from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import Image

LONG_SIDE = 1280
RATE = 30
GATE = (160, 120)
SMALL = 320
BLOCK = 16
QUIET = 10
SMOOTHED = 1.0
FINE = np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], dtype=np.float32)

Grey = NDArray[np.uint8]


@dataclass(frozen=True)
class Reading:
    seconds: float
    brightness: float
    gate_sharpness: float
    sharpness: float
    noise: float
    difference: float | None
    moved: tuple[float, float] | None
    lasted: float | None

    @property
    def speed(self) -> float | None:
        if self.moved is None or self.lasted is None:
            return None
        return math.hypot(*self.moved) / self.lasted / RATE


def resized(image: Image, size: tuple[int, int]) -> Image:
    return np.asarray(cv2.resize(image, size, interpolation=cv2.INTER_AREA), np.uint8)


def working_size(image: Image) -> Image:
    height, width = image.shape[:2]
    longest = max(height, width)
    if longest <= LONG_SIDE:
        return image
    scale = LONG_SIDE / longest
    return resized(image, (round(width * scale), round(height * scale)))


def grey_of(image: Image) -> Grey:
    return np.asarray(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY), np.uint8)


def gate_size(grey: Grey) -> Grey:
    height, width = grey.shape
    long, short = GATE
    return resized(grey, (long, short) if width >= height else (short, long))


def laplacian_variance(grey: Grey) -> float:
    _, spread = cv2.meanStdDev(cv2.Laplacian(grey, cv2.CV_16S))
    return float(spread[0, 0] ** 2)


def noise_of(grey: Grey) -> float:
    fine = np.abs(cv2.filter2D(grey, cv2.CV_32F, FINE))
    rows, columns = grey.shape[0] // BLOCK, grey.shape[1] // BLOCK
    whole = fine[: rows * BLOCK, : columns * BLOCK]
    blocks = cv2.resize(whole, (columns, rows), interpolation=cv2.INTER_AREA)
    spread = blocks * math.sqrt(math.pi / 2) / 6
    return float(np.percentile(spread, QUIET))


def movement(before: Grey, after: Grey) -> tuple[float, float]:
    scale = SMALL / max(after.shape)
    size = (round(after.shape[1] * scale), round(after.shape[0] * scale))
    first, second = (resized(grey, size).astype(np.float32) for grey in (before, after))
    window = cv2.createHanningWindow(size, cv2.CV_32F)
    (dx, dy), _ = cv2.phaseCorrelate(first, second, window)
    return dx / scale, dy / scale


class Meter:
    def __init__(self) -> None:
        self.before: tuple[float, Grey] | None = None

    def read(self, image: Image, seconds: float) -> Reading:
        grey = grey_of(image)
        small = gate_size(grey)
        difference = moved = lasted = None
        if self.before is not None:
            earlier, last = self.before
            lasted = seconds - earlier
            change = np.abs(small.astype(np.int16) - gate_size(last).astype(np.int16))
            difference = float(change.mean())
            moved = movement(last, grey)
        self.before = (seconds, grey)
        return Reading(
            seconds,
            float(small.mean()),
            laplacian_variance(small),
            laplacian_variance(grey),
            noise_of(grey),
            difference,
            moved,
            lasted,
        )


def shake_of(path: NDArray[np.float64]) -> float:
    length = round(SMOOTHED * RATE) | 1
    if len(path) < 2 * length:
        return math.nan
    kernel = np.ones(length) / length
    smooth = np.stack(
        [np.convolve(path[:, axis], kernel, mode="valid") for axis in (0, 1)], axis=1
    )
    half = length // 2
    left = path[half : half + len(smooth)] - smooth
    return float(np.sqrt((left**2).mean()))


def path_of(readings: list[Reading]) -> NDArray[np.float64]:
    return np.cumsum([reading.moved or (0.0, 0.0) for reading in readings], axis=0)


def summary(readings: list[Reading]) -> dict[str, float]:
    speeds = [r.speed for r in readings if r.speed is not None]
    changes = [r.difference for r in readings if r.difference is not None]
    return {
        "brightness": float(np.median([r.brightness for r in readings])),
        "gate_sharpness": float(np.median([r.gate_sharpness for r in readings])),
        "sharpness": float(np.median([r.sharpness for r in readings])),
        "noise": float(np.median([r.noise for r in readings])),
        "difference": float(np.median(changes)) if changes else math.nan,
        "speed": float(np.median(speeds)) if speeds else math.nan,
        "shake": shake_of(path_of(readings)),
    }
