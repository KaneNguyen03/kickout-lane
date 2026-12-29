import hashlib
from collections.abc import Callable, Sequence
from typing import Any

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.background import TooFewError, probe

SHUFFLES = 50

PATH = [
    "direction",
    "speed",
    "wobble",
    "entry_y",
    "exit_y",
    "sway",
    "tilt",
    "drift",
    "scale",
]
LENGTH = ["frames", "delivered"]
SIZES = ["width", "height"]
STRENGTH = [
    "light_mean",
    "light_spread",
    "exposure_mean",
    "exposure_spread",
    "defocus_mean",
    "defocus_spread",
    "noise_mean",
    "noise_spread",
    "quality_mean",
    "quality_spread",
    "glare_mean",
    "glare_spread",
    "drops",
    "longest_drop",
    "first_drop",
    "spot_x",
    "spot_y",
    "spot_radius",
    "shake",
]
FILE = ["file_bytes"]
BORDER = [
    "border_r",
    "border_r_spread",
    "border_g",
    "border_g_spread",
    "border_b",
    "border_b_spread",
]

FEATURE_SETS: dict[str, list[str]] = {
    "path": PATH,
    "length": LENGTH,
    "sizes": SIZES,
    "noise strength": STRENGTH,
    "file size": FILE,
    "everything outside the picture": PATH + LENGTH + SIZES + STRENGTH + FILE,
    "the frame's border": BORDER,
    "the degradation alone": STRENGTH,
}

Record = dict[str, Any]


def equals(field: str, wanted: str) -> Callable[[Record], bool]:
    return lambda record: bool(record[field] == wanted)


def shuffled_key(name: str, turn: int) -> str:
    return hashlib.sha256(f"sequence-shuffle:{turn}:{name}".encode()).hexdigest()


def figure(
    records: Sequence[Record],
    positive: Callable[[Record], bool],
    columns: list[str],
    shuffles: int = SHUFFLES,
) -> dict[str, Any]:
    numbers = np.array(
        [[float(record["features"][name]) for name in columns] for record in records],
        dtype=np.float64,
    )
    labels: NDArray[np.bool_] = np.array([positive(record) for record in records])
    keys = [str(record.get("fold", record["photo"])) for record in records]
    try:
        auroc = probe(numbers, labels, keys)
        found = []
        for turn in range(shuffles):
            order = sorted(
                range(len(records)), key=lambda i: shuffled_key(keys[i], turn)
            )
            found.append(probe(numbers, labels[order], keys))
    except TooFewError as refusal:
        return {"auroc": None, "refused": str(refusal)}
    return {
        "auroc": round(auroc, 3),
        "shuffled_95th": round(float(np.percentile(found, 95)), 3) if found else None,
        "positive": int(labels.sum()),
        "negative": int((~labels).sum()),
    }


def by(records: Sequence[Record], **wanted: str) -> list[Record]:
    return [
        record
        for record in records
        if all(record[name] == value for name, value in wanted.items())
    ]


def label_figures(records: Sequence[Record], shuffles: int) -> list[dict[str, Any]]:
    rows = []
    test = by(records, set="test")
    for name, columns in FEATURE_SETS.items():
        cells = []
        for category in sorted({record["category"] for record in test}):
            for condition in sorted({record["condition"] for record in test}):
                chosen = by(test, category=category, condition=condition)
                cell = figure(
                    chosen,
                    equals("label", "anomaly"),
                    columns,
                    shuffles,
                )
                cells.append({"category": category, "condition": condition} | cell)
        scored = [cell for cell in cells if cell["auroc"] is not None]
        above = [
            cell
            for cell in scored
            if cell["shuffled_95th"] is not None
            and cell["auroc"] > cell["shuffled_95th"]
        ]
        worst = max(scored, key=lambda cell: abs(cell["auroc"] - 0.5))
        rows.append(
            {
                "features": name,
                "cells": len(scored),
                "median": round(float(np.median([c["auroc"] for c in scored])), 3),
                "highest": max(c["auroc"] for c in scored),
                "lowest": min(c["auroc"] for c in scored),
                "above_their_shuffles": len(above),
                "furthest_from_chance": worst,
                "by_category_clean": [
                    cell for cell in cells if cell["condition"] == "clean"
                ],
            }
        )
    return rows


def category_figures(records: Sequence[Record], shuffles: int) -> list[dict[str, Any]]:
    clean = by(records, set="test", condition="clean")
    rows = []
    for name, columns in FEATURE_SETS.items():
        for category in sorted({record["category"] for record in clean}):
            rows.append(
                {"features": name, "category": category}
                | figure(
                    clean,
                    equals("category", category),
                    columns,
                    shuffles,
                )
            )
    return rows


def condition_figures(records: Sequence[Record], shuffles: int) -> list[dict[str, Any]]:
    test = by(records, set="test")
    rows = []
    conditions = sorted({record["condition"] for record in test} - {"clean"})
    for name in ["path", "the frame's border", "the degradation alone"]:
        for condition in conditions:
            chosen = [
                record for record in test if record["condition"] in {"clean", condition}
            ]
            rows.append(
                {"features": name, "condition": condition}
                | figure(
                    chosen,
                    equals("condition", condition),
                    FEATURE_SETS[name],
                    shuffles,
                )
            )
    return rows


def level_figures(records: Sequence[Record], shuffles: int) -> list[dict[str, Any]]:
    test = by(records, set="test")
    kinds = sorted({record["condition"].split("-")[0] for record in test} - {"clean"})
    rows = []
    for name in ["path", "the frame's border", "the degradation alone"]:
        for kind in kinds:
            for lower, upper in (("mild", "moderate"), ("moderate", "severe")):
                pair = {f"{kind}-{lower}", f"{kind}-{upper}"}
                chosen = [record for record in test if record["condition"] in pair]
                rows.append(
                    {"features": name, "kind": kind, "levels": [lower, upper]}
                    | figure(
                        chosen,
                        equals("condition", f"{kind}-{upper}"),
                        FEATURE_SETS[name],
                        shuffles,
                    )
                )
    return rows


def read_all(records: Sequence[Record], shuffles: int = SHUFFLES) -> dict[str, Any]:
    """The trivial reader on every group a figure will compare."""
    return {
        "probe": "ridge on the numbers and their squares, five folds by photograph",
        "shuffles": shuffles,
        "label": label_figures(records, shuffles),
        "category": category_figures(records, shuffles),
        "condition": condition_figures(records, max(1, shuffles // 5)),
        "level": level_figures(records, max(1, shuffles // 5)),
    }
