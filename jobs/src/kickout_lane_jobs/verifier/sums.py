import json
from dataclasses import astuple, dataclass
from pathlib import Path

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.statistics import Sums

THE_FIT = -1
PARTS = ("count", "first", "squares", "second")


@dataclass(frozen=True)
class Key:
    category: str
    shape: str
    cells: int
    fold: int
    spoiled: bool
    small: bool


Kept = dict[Key, Sums]


def save_sums(path: Path, sums: Kept) -> None:
    arrays: dict[str, NDArray[np.float32]] = {
        f"{json.dumps(astuple(key))}#{part}": getattr(own, part).astype(np.float32)
        for key, own in sums.items()
        for part in PARTS
    }
    np.savez_compressed(path, **arrays)  # type: ignore[arg-type]  # numpy names its own options


def read_sums(paths: list[Path]) -> Kept:
    joined: Kept = {}
    for path in paths:
        with np.load(path) as arrays:
            for name in {key.split("#")[0] for key in arrays.files}:
                key = Key(*json.loads(name))
                own = Sums(
                    *(arrays[f"{name}#{part}"].astype(np.float64) for part in PARTS)
                )
                joined[key] = joined[key].joined(own) if key in joined else own
    return joined
