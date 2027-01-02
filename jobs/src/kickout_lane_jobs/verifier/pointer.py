import json
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Crop, Mask, Pixels
from kickout_lane_jobs.verifier.light import CELLS, NUMBERS, light_map
from kickout_lane_jobs.verifier.settings import Seen, key_of, outside, together
from kickout_lane_jobs.verifier.statistics import Good, Sums, highest, smoothed
from kickout_lane_jobs.verifier.sums import THE_FIT, Kept

EVERYWHERE: Mask = np.ones((CELLS, CELLS), dtype=np.bool_)
LEAST_SPREAD = 1e-3
RIDGE = 0.01


@dataclass(frozen=True)
class Form:
    from_the_fit: bool
    both_sizes: bool
    covariance: bool
    smooth: bool


NORMALS = Form(from_the_fit=False, both_sizes=True, covariance=True, smooth=False)
FORMS = {
    "candle": Form(
        from_the_fit=False, both_sizes=False, covariance=False, smooth=False
    ),
    "capsules": Form(from_the_fit=True, both_sizes=True, covariance=True, smooth=True),
    "cashew": NORMALS,
    "pcb1": NORMALS,
}


@dataclass(frozen=True)
class Pointer:
    good: Good
    smooth: bool

    def heat(self, cutout: Pixels) -> NDArray[np.float32]:
        maps = light_map(cutout).reshape(1, -1, NUMBERS)
        return self.good.unlikeness(maps).reshape(CELLS, CELLS)

    def top(self, heat: NDArray[np.float32], allowed: Mask) -> tuple[int, float]:
        return highest(smoothed(heat, allowed) if self.smooth else heat, allowed)

    def point(self, cutout: Pixels) -> tuple[int, float]:
        return self.top(self.heat(cutout), EVERYWHERE)

    def see(self, crop: Crop) -> Seen:
        heat = self.heat(crop.pixels)
        cell, value = self.top(heat, EVERYWHERE)
        holes = crop.about["holes"]
        left = outside(holes, crop, CELLS)
        beside = self.top(heat, left)[1] if holes and left.any() else None
        return Seen(cell, value, float(np.median(heat)), beside)


def light_sums(crops: Iterator[Crop]) -> Kept:
    sums: Kept = {}
    for crop in crops:
        if crop.about["shape"] == "plain" and not crop.about["heldOut"]:
            own = sums.setdefault(
                key_of(crop, CELLS), Sums.empty(CELLS**2, NUMBERS, each=True)
            )
            own.add(light_map(crop.pixels).reshape(1, -1, NUMBERS), EVERYWHERE[None])
    return sums


def pointer_from(
    kept: Kept, category: str, spoiled: bool, left_out: int | None
) -> Pointer:
    form = FORMS[category]
    sums = together(
        [
            own
            for key, own in kept.items()
            if (key.category, key.shape) == (category, "plain")
            and (key.fold == THE_FIT) == form.from_the_fit
            and (spoiled or not key.spoiled)
            and (form.both_sizes or not key.small)
            and (left_out is None or key.fold != left_out)
        ]
    )
    mean = sums.first / sums.count[:, None]
    spread = np.maximum(sums.squares / sums.count[:, None] - mean**2, LEAST_SPREAD**2)
    alone = np.eye(NUMBERS) / np.sqrt(spread)[:, None, :]
    if not form.covariance:
        return Pointer(Good(mean, alone), form.smooth)
    covariance = (
        sums.second / sums.count[:, None, None] - mean[:, :, None] * mean[:, None, :]
    )
    middle = np.trace(covariance, axis1=1, axis2=2) / NUMBERS
    steady = covariance + RIDGE * middle[:, None, None] * np.eye(NUMBERS)
    whitening = np.linalg.cholesky(np.linalg.inv(steady))
    return Pointer(Good(mean, np.asarray(whitening, dtype=np.float64)), form.smooth)


def numbers(values: NDArray[np.float64]) -> list[float]:
    return [float(f"{value:.6g}") for value in values.reshape(-1)]


def told(pointer: Pointer) -> dict[str, Any]:
    return {
        "smooth": pointer.smooth,
        "mean": numbers(pointer.good.mean),
        "whitening": numbers(pointer.good.whitening),
    }


def pointer_in(path: Path, category: str) -> Pointer:
    own = json.loads(path.read_text(encoding="utf-8"))[category]
    mean = np.array(own["mean"]).reshape(-1, NUMBERS)
    whitening = np.array(own["whitening"]).reshape(-1, NUMBERS, NUMBERS)
    return Pointer(Good(mean, whitening), own["smooth"])
