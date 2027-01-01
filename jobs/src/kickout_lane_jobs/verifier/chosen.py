import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.statistics import Good, Sums, learned
from kickout_lane_jobs.verifier.walk import (
    NO_FOLD,
    WALK,
    Key,
    Step,
    spread_alone,
    sums_for,
)

NUMBERS = 5
IN_ORDER = tuple(step for step in WALK if step.shape == "box")


def hits_of(walked: dict[str, Any], category: str) -> dict[str, int]:
    return {
        name: sum(
            hit == "1"
            for picture, hit in zip(walked["pictures"], own["hits"], strict=True)
            if picture.startswith(f"{category}/")
        )
        for name, own in walked["every"].items()
    }


def strongest(hits: dict[str, int]) -> Step:
    most = max(hits[step.name] for step in IN_ORDER)
    return next(step for step in IN_ORDER if hits[step.name] == most)


def good_of(step: Step, sums: dict[Key, Sums], category: str) -> Good:
    own = sums_for(step, sums, category, NO_FOLD - 1)
    return spread_alone(own) if step.covariance == "spread" else learned(own, "c")


def numbers(values: NDArray[np.float64]) -> list[float]:
    return [float(f"{value:.6g}") for value in values.reshape(-1)]


def chosen_pointers(walked: dict[str, Any], sums: dict[Key, Sums]) -> dict[str, Any]:
    told = {}
    for category in sorted({key[0] for key in sums}):
        hits = hits_of(walked, category)
        step = strongest(hits)
        good = good_of(step, sums, category)
        told[category] = {
            "name": step.name,
            "smooth": step.smooth,
            "hits": {other.name: hits[other.name] for other in IN_ORDER},
            "mean": numbers(good.mean),
            "whitening": numbers(good.whitening),
        }
    return told


@dataclass(frozen=True)
class Pointer:
    good: Good
    smooth: bool


def pointer_in(path: Path, category: str) -> Pointer:
    own = json.loads(path.read_text(encoding="utf-8"))[category]
    mean = np.array(own["mean"]).reshape(-1, NUMBERS)
    whitening = np.array(own["whitening"]).reshape(-1, NUMBERS, NUMBERS)
    return Pointer(Good("c", mean, whitening), own["smooth"])
