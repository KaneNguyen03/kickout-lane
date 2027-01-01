from pathlib import Path

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.statistics import Sums

Key = tuple[str, float, int]


def save_sums(path: Path, sums: dict[Key, Sums]) -> None:
    arrays: dict[str, NDArray[np.float64]] = {}
    for (category, margin, cells), own in sums.items():
        name = f"{category}|{margin}|{cells}"
        arrays[f"{name}|count"] = own.count
        arrays[f"{name}|first"] = own.first
        arrays[f"{name}|second"] = own.second
    np.savez_compressed(path, **arrays)  # type: ignore[arg-type]  # numpy names its own options


def read_sums(paths: list[Path]) -> dict[Key, Sums]:
    joined: dict[Key, Sums] = {}
    for path in paths:
        with np.load(path) as arrays:
            for name in {key.rsplit("|", 1)[0] for key in arrays.files}:
                category, margin, cells = name.split("|")
                second = arrays[f"{name}|second"]
                own = Sums(
                    arrays[f"{name}|count"],
                    arrays[f"{name}|first"],
                    second,
                    each=second.ndim == 3,
                )
                key = (category, float(margin), int(cells))
                joined[key] = joined[key].joined(own) if key in joined else own
    return joined
