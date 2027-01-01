import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Crop, Mask, cells_of, crops_in
from kickout_lane_jobs.verifier.light import CELLS, NUMBERS, light_map
from kickout_lane_jobs.verifier.old_form import EVERYWHERE, learned_plain, plainest
from kickout_lane_jobs.verifier.pointer import about_crop, found_in
from kickout_lane_jobs.verifier.statistics import (
    Good,
    Sums,
    highest,
    learned,
    smoothed,
)

LEAST_SPREAD = 1e-3
NO_FOLD = -1
Key = tuple[str, int, str, bool]


@dataclass(frozen=True)
class Step:
    name: str
    pictures: tuple[str, ...]
    sizes: str
    covariance: str
    smooth: bool
    shape: str
    alike: bool = False


BOTH = ("fit", "normals")
WALK = (
    Step("3 on the belt", ("normals",), "own", "spread", False, "box"),
    Step("4 from the fit", ("fit",), "own", "spread", False, "box"),
    Step("4b from both", BOTH, "own", "spread", False, "box"),
    Step("5 and smaller", ("fit",), "both", "spread", False, "box"),
    Step("6 covariance", ("fit",), "both", "full", False, "box"),
    Step("7 smoothed", ("fit",), "both", "full", True, "box"),
    Step("8 square crop", ("fit",), "both", "full", True, "square"),
    Step("square first", ("fit",), "own", "spread", False, "square"),
    Step("square, covariance", ("fit",), "own", "full", False, "square"),
    Step("end, from normals", ("normals",), "both", "full", True, "square"),
    Step("end, from both", BOTH, "both", "full", True, "square"),
    Step("end, own size", ("fit",), "own", "full", True, "square"),
    Step("end, spread alone", ("fit",), "both", "spread", True, "square"),
    Step("end, not smoothed", ("fit",), "both", "full", False, "square"),
    Step("normals, covariance", ("normals",), "both", "full", False, "box"),
    Step("alike, spread", BOTH, "own", "spread", False, "box", alike=True),
    Step("alike, covariance", BOTH, "both", "full", False, "box", alike=True),
    Step("alike, smoothed", BOTH, "both", "full", True, "box", alike=True),
    Step("end, alike", BOTH, "both", "full", True, "square", alike=True),
)


def shape_of(crop: Crop) -> str:
    return "box" if crop.about["margin"] == 0 else "square"


def walk_sums(prefixes: list[Path]) -> dict[Key, Sums]:
    sums: dict[Key, Sums] = {}
    for prefix in prefixes:
        for crop in crops_in(prefix):
            if crop.about["heldOut"] or crop.about["margin"] > 0.1:
                continue
            fold = crop.about["fold"]
            key = (
                crop.about["category"],
                NO_FOLD if fold is None else fold,
                shape_of(crop),
                crop.about["seenAt"] == max(crop.about["region"][2:]),
            )
            maps, counted = light_of(crop)
            sums.setdefault(key, Sums.empty(CELLS**2, NUMBERS, each=True)).add(
                maps, counted[None]
            )
    return sums


def light_of(crop: Crop) -> tuple[NDArray[np.float32], Mask]:
    if shape_of(crop) == "box":
        return light_map(crop.pixels).reshape(1, -1, NUMBERS), EVERYWHERE
    part, counted = cells_of(crop, CELLS)
    return light_map(crop.pixels, part & counted).reshape(1, -1, NUMBERS), counted


def save_walk(path: Path, sums: dict[Key, Sums]) -> None:
    arrays = {
        f"{json.dumps(key)}#{name}": value
        for key, own in sums.items()
        for name, value in (
            ("count", own.count),
            ("first", own.first),
            ("second", own.second),
        )
    }
    np.savez_compressed(path, **arrays)  # type: ignore[arg-type]  # numpy names its own options


def read_walk(paths: list[Path]) -> dict[Key, Sums]:
    joined: dict[Key, Sums] = {}
    for path in paths:
        with np.load(path) as arrays:
            for name in {key.split("#")[0] for key in arrays.files}:
                category, fold, shape, own_size = json.loads(name)
                key = (category, fold, shape, own_size)
                own = Sums(
                    arrays[f"{name}#count"],
                    arrays[f"{name}#first"],
                    arrays[f"{name}#second"],
                    each=True,
                )
                joined[key] = joined[key].joined(own) if key in joined else own
    return joined


def together(every: list[Sums]) -> Sums:
    total = every[0]
    for own in every[1:]:
        total = total.joined(own)
    return total


def sums_for(step: Step, sums: dict[Key, Sums], category: str, fold: int) -> Sums:
    by_source = [
        together(
            [
                own
                for (other, its_fold, shape, own_size), own in sums.items()
                if other == category
                and shape == step.shape
                and (own_size or step.sizes == "both")
                and (its_fold == NO_FOLD) == (source == "fit")
                and its_fold != fold
            ]
        )
        for source in step.pictures
    ]
    if step.alike:
        by_source = [own.weighing(1000.0) for own in by_source]
    return together(by_source)


def spread_alone(sums: Sums) -> Good:
    mean = sums.first / sums.count[:, None]
    squares = np.diagonal(sums.second, axis1=1, axis2=2) / sums.count[:, None]
    spread = np.sqrt(np.maximum(squares - mean**2, LEAST_SPREAD**2))
    return Good("c", mean, np.stack([np.diag(1 / one) for one in spread]))


def walk_looks(
    prefixes: list[Path], sums: dict[Key, Sums], folder: Path, folds: dict[str, int]
) -> list[dict[str, Any]]:
    good: dict[tuple[str, str, int], Good] = {}
    plain: dict[tuple[str, int], Any] = {}
    looks = []
    for prefix in prefixes:
        for crop in crops_in(prefix):
            category, fold = crop.about["category"], crop.about["fold"]
            shape = shape_of(crop)
            maps, counted = light_of(crop)
            found: dict[str, tuple[int, float]] = {}
            if shape == "box":
                for name, left in (("1 as it was chosen", NO_FOLD), ("2 folds", fold)):
                    if (category, left) not in plain:
                        out = frozenset(i for i, own in folds.items() if own == left)
                        plain[category, left] = learned_plain(folder, category, out)
                    heat = plainest(plain[category, left], crop.pixels)
                    found[name] = highest(heat, EVERYWHERE)
            for step in WALK:
                if step.shape != shape or crop.about["margin"] > 0.1:
                    continue
                key = (step.name, category, fold)
                if key not in good:
                    own = sums_for(step, sums, category, fold)
                    good[key] = (
                        spread_alone(own)
                        if step.covariance == "spread"
                        else learned(own, "c")
                    )
                heat = good[key].unlikeness(maps).reshape(CELLS, CELLS)
                shown = smoothed(heat, counted) if step.smooth else heat
                found[step.name] = highest(shown, counted)
            if found:
                looks.append(about_crop(crop) | found_in(found))
    return looks
