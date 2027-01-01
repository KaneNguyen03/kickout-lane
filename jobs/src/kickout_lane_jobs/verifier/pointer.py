import json
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Crop, cells_of, crops_in
from kickout_lane_jobs.verifier.light import CELLS, NUMBERS, light_map
from kickout_lane_jobs.verifier.old_form import (
    EVERYWHERE,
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

Key = tuple[str, float]
BATCH = 256


def named(key: Key, form: str) -> str:
    return f"light-{form}-{round(key[1] * 10)}"


def batches(crops: Iterator[Crop]) -> Iterator[list[Crop]]:
    batch: list[Crop] = []
    for crop in crops:
        batch.append(crop)
        if len(batch) == BATCH:
            yield batch
            batch = []
    if batch:
        yield batch


def key_of(crop: Crop) -> Key:
    return crop.about["category"], crop.about["margin"]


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


def save_sums(path: Path, sums: dict[Key, Sums]) -> None:
    arrays: dict[str, NDArray[np.float64]] = {}
    for (category, margin), own in sums.items():
        name = f"{category}|{margin}"
        arrays[f"{name}|count"] = own.count
        arrays[f"{name}|first"] = own.first
        arrays[f"{name}|second"] = own.second
    np.savez_compressed(path, **arrays)  # type: ignore[arg-type]  # numpy names its own options


def read_sums(paths: list[Path]) -> dict[Key, Sums]:
    joined: dict[Key, Sums] = {}
    for path in paths:
        with np.load(path) as arrays:
            for name in {key.rsplit("|", 1)[0] for key in arrays.files}:
                category, margin = name.split("|")
                second = arrays[f"{name}|second"]
                own = Sums(
                    arrays[f"{name}|count"],
                    arrays[f"{name}|first"],
                    second,
                    each=second.ndim == 3,
                )
                key = (category, float(margin))
                joined[key] = joined[key].joined(own) if key in joined else own
    return joined


def about_look(crop: Crop, found: dict[str, tuple[int, float]]) -> dict[str, Any]:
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
    return {name: crop.about[name] for name in kept} | {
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
            looks.append(about_look(crop, found))
    return looks


def old_looks(prefixes: list[Path], folder: Path) -> list[dict[str, Any]]:
    plain: dict[str, Any] = {}
    looks = []
    for prefix in prefixes:
        for crop in crops_in(prefix):
            category = crop.about["category"]
            if category not in plain:
                plain[category] = learned_plain(folder, category)
            found = {
                "the recipe": highest(
                    by_the_recipe(plain[category], crop.pixels), EVERYWHERE
                ),
                "the plainest": highest(
                    plainest(plain[category], crop.pixels), EVERYWHERE
                ),
            }
            looks.append(about_look(crop, found))
    return looks


def write_looks(path: Path, looks: list[dict[str, Any]]) -> None:
    rows = ",\n".join(json.dumps(look, separators=(",", ":")) for look in looks)
    path.write_text(f"[\n{rows}\n]\n", encoding="utf-8")
