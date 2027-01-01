from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Crop, Mask, cells_of, inside
from kickout_lane_jobs.verifier.statistics import Good, Sums, highest, learned, smoothed
from kickout_lane_jobs.verifier.sums import Key

FEATURES = 88
GRIDS = (14, 28)
AROUND_A_HOLE = 2 / 28


@dataclass(frozen=True)
class Setting:
    form: str
    cells: int
    margin: float

    @property
    def name(self) -> str:
        return f"{self.form}{self.cells}-{round(self.margin * 10)}"


SETTINGS = tuple(
    Setting(form, cells, margin)
    for form, cells in (("a", 14), ("a", 28), ("b", 14), ("b", 28), ("c", 14))
    for margin in (0.1, 0.2)
)


def empty_sums(cells: int) -> Sums:
    return Sums.empty(cells**2, FEATURES, each=cells == GRIDS[0])


def learned_settings(sums: dict[Key, Sums]) -> dict[tuple[str, str], Good]:
    return {
        (category, setting.name): learned(
            sums[category, setting.margin, setting.cells], setting.form
        )
        for category in {key[0] for key in sums}
        for setting in SETTINGS
    }


def outside(holes: list[list[float]], crop: Crop, cells: int) -> Mask:
    width, height = crop.size
    left = np.ones((cells, cells), dtype=np.bool_)
    for x, y, w, h in holes:
        reach_x, reach_y = AROUND_A_HOLE * width, AROUND_A_HOLE * height
        grown = [x - reach_x, y - reach_y, w + 2 * reach_x, h + 2 * reach_y]
        left &= ~inside(grown, crop.size, cells)
    return left


@dataclass(frozen=True)
class Seen:
    cell: int
    value: float
    middle: float
    beside: float | None

    def told(self) -> list[float | int | None]:
        return [
            self.cell,
            round(self.value, 4),
            round(self.middle, 4),
            None if self.beside is None else round(self.beside, 4),
        ]


def seen_by(good: Good, maps: NDArray[np.floating], crop: Crop, cells: int) -> Seen:
    part, counted = cells_of(crop, cells)
    heat = good.unlikeness(maps[None]).reshape(cells, cells)
    smooth = smoothed(heat, counted)
    cell, value = highest(smooth, counted)
    holes = crop.about.get("holes") or []
    beside = (
        highest(smoothed(heat, counted & outside(holes, crop, cells)), kept)[1]
        if holes and (kept := counted & outside(holes, crop, cells)).any()
        else None
    )
    own = part & counted
    middle = float(np.median(heat[own])) if own.any() else float("nan")
    return Seen(cell, value, middle, beside)
