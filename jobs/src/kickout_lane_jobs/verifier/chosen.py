import json
from pathlib import Path
from typing import Any

import numpy as np

from kickout_lane_jobs.verifier.old_form import Plain, learned_plain
from kickout_lane_jobs.verifier.pointer import OLD_FORMS, SPOTS, named
from kickout_lane_jobs.verifier.statistics import FORMS, Good, Sums, learned
from kickout_lane_jobs.verifier.sums import Key

MARGINS = (0.1, 0.2)
CELLS = 28
IN_ORDER = (
    *OLD_FORMS,
    *(named(("", margin, CELLS), form) for form in FORMS for margin in MARGINS),
    *SPOTS,
)


def hits_of(pointed: list[dict[str, Any]], category: str) -> dict[str, int]:
    return {
        one["name"]: sum(
            bool(picture["hit"])
            for picture in one["pictures"]
            if picture["category"] == category
        )
        for one in pointed
    }


def strongest(hits: dict[str, int]) -> str:
    return max(IN_ORDER, key=lambda name: (hits[name], -IN_ORDER.index(name)))


def numbers(values: np.ndarray[Any, Any]) -> list[float]:
    return [float(f"{value:.6g}") for value in np.asarray(values).reshape(-1)]


def kept(
    name: str, category: str, sums: dict[Key, Sums], folder: Path
) -> dict[str, Any]:
    if name in OLD_FORMS:
        plain = learned_plain(folder, category)
        return {"mean": numbers(plain.mean), "spread": numbers(plain.spread)}
    if name in SPOTS:
        return {}
    form, margin = name.split("-")[1:]
    good = learned(sums[category, int(margin) / 10, CELLS], form)
    return {
        "form": form,
        "margin": int(margin) / 10,
        "mean": numbers(good.mean),
        "whitening": numbers(good.whitening),
    }


def chosen_pointers(
    pointed: list[dict[str, Any]], sums: dict[Key, Sums], folder: Path
) -> dict[str, Any]:
    categories = sorted({p["category"] for one in pointed for p in one["pictures"]})
    told = {}
    for category in categories:
        hits = hits_of(pointed, category)
        name = strongest(hits)
        told[category] = {
            "name": name,
            "hits": {other: hits[other] for other in IN_ORDER},
            **kept(name, category, sums, folder),
        }
    return told


def pointer_in(path: Path, category: str) -> Plain | Good | int:
    own = json.loads(path.read_text(encoding="utf-8"))[category]
    if own["name"] in SPOTS:
        return SPOTS[own["name"]]
    if own["name"] in OLD_FORMS:
        shape = (CELLS, CELLS, 5)
        mean, spread = (
            np.array(own[key], dtype=np.float32).reshape(shape)
            for key in ("mean", "spread")
        )
        return Plain(mean, spread)
    square = (-1, 5, 5) if own["form"] == "c" else (5, 5)
    return Good(
        own["form"],
        np.array(own["mean"]).reshape(-1, 5),
        np.array(own["whitening"]).reshape(square),
    )
