import json
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import numpy as np

from kickout_lane_jobs.verifier.crops import Crop, cells_of, crops_in
from kickout_lane_jobs.verifier.light import CELLS, NUMBERS, light_map
from kickout_lane_jobs.verifier.old_form import (
    EVERYWHERE,
    Plain,
    by_the_recipe,
    learned_plain,
    plainest,
)
from kickout_lane_jobs.verifier.statistics import (
    FORMS,
    Good,
    Sums,
    highest,
    learned,
    smoothed,
)
from kickout_lane_jobs.verifier.sums import Key

BATCH = 256
OLD_FORMS = {"the recipe": by_the_recipe, "the plainest": plainest}


def named(key: Key, form: str) -> str:
    return f"light-{form}-{round(key[1] * 10)}"


def batches(crops: Iterator[Crop], most: int = BATCH) -> Iterator[list[Crop]]:
    batch: list[Crop] = []
    for crop in crops:
        batch.append(crop)
        if len(batch) == most:
            yield batch
            batch = []
    if batch:
        yield batch


def key_of(crop: Crop) -> Key:
    return crop.about["category"], crop.about["margin"], CELLS


def light_sums(prefixes: list[Path]) -> dict[Key, Sums]:
    sums: dict[Key, Sums] = {}
    for prefix in prefixes:
        seen = (crop for crop in crops_in(prefix) if not crop.about["heldOut"])
        for batch in batches(seen):
            for key in {key_of(crop) for crop in batch}:
                own = [crop for crop in batch if key_of(crop) == key]
                masks = [cells_of(crop, CELLS) for crop in own]
                maps = np.stack(
                    [
                        light_map(crop.pixels, part & counted).reshape(-1, NUMBERS)
                        for crop, (part, counted) in zip(own, masks, strict=True)
                    ]
                )
                counted = np.stack([mask for _, mask in masks])
                sums.setdefault(key, Sums.empty(CELLS**2, NUMBERS, each=True)).add(
                    maps, counted
                )
    return sums


def about_crop(crop: Crop) -> dict[str, Any]:
    kept = (
        "picture",
        "category",
        "condition",
        "frame",
        "at",
        "of",
        "margin",
        "region",
        "seenAt",
        "turned",
    )
    return {name: crop.about[name] for name in kept}


def found_in(found: dict[str, tuple[int, float]]) -> dict[str, Any]:
    return {
        "found": {
            name: [cell, round(value, 4)] for name, (cell, value) in found.items()
        }
    }


def light_looks(prefixes: list[Path], sums: dict[Key, Sums]) -> list[dict[str, Any]]:
    good: dict[tuple[Key, str], Good] = {
        (key, form): learned(own, form) for key, own in sums.items() for form in FORMS
    }
    looks = []
    for prefix in prefixes:
        for crop in crops_in(prefix):
            key = key_of(crop)
            part, counted = cells_of(crop, CELLS)
            maps = light_map(crop.pixels, part & counted).reshape(1, -1, NUMBERS)
            found = {
                named(key, form): highest(
                    smoothed(
                        good[key, form].unlikeness(maps).reshape(CELLS, CELLS), counted
                    ),
                    counted,
                )
                for form in FORMS
            }
            looks.append(about_crop(crop) | found_in(found))
    return looks


def old_looks(prefixes: list[Path], folder: Path) -> list[dict[str, Any]]:
    plain: dict[tuple[str, bool], Plain] = {}
    looks = []
    for prefix in prefixes:
        for crop in crops_in(prefix):
            category = crop.about["category"]
            found = {}
            for whole_numbers, added in ((False, ""), (True, ", whole numbers")):
                key = (category, whole_numbers)
                if key not in plain:
                    plain[key] = learned_plain(folder, *key)
                for name, reading in OLD_FORMS.items():
                    heat = reading(plain[key], crop.pixels)
                    found[f"{name}{added}"] = highest(heat, EVERYWHERE)
            looks.append(about_crop(crop) | found_in(found))
    return looks


def write_looks(path: Path, looks: list[dict[str, Any]]) -> None:
    rows = ",\n".join(json.dumps(look, separators=(",", ":")) for look in looks)
    path.write_text(f"[\n{rows}\n]\n", encoding="utf-8")
