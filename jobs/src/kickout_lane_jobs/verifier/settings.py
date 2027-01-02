from dataclasses import dataclass

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Crop, Mask, cells_of, inside
from kickout_lane_jobs.verifier.light import NUMBERS
from kickout_lane_jobs.verifier.statistics import Good, Sums, highest, learned, smoothed
from kickout_lane_jobs.verifier.sums import THE_FIT, Kept, Key

DEEP = 88
FEATURES = DEEP + NUMBERS
GRIDS = (14, 28)
SHAPES = ("box", "square")
AROUND_A_HOLE = 2 / 28


@dataclass(frozen=True)
class Setting:
    form: str
    cells: int
    shape: str

    @property
    def name(self) -> str:
        return f"{self.form}{self.cells}-{self.shape}"


SETTINGS = tuple(
    Setting(form, cells, shape)
    for form, cells in (
        ("a", 14),
        ("a", 28),
        ("b", 14),
        ("b", 28),
        ("p", 28),
        ("c", 14),
    )
    for shape in SHAPES
)
BY_NAME = {setting.name: setting for setting in SETTINGS}


@dataclass(frozen=True)
class Answers:
    spoiled: bool = False
    both_sizes: bool = True
    light: bool = False

    @property
    def name(self) -> str:
        return "".join("y" if answer else "n" for answer in self.each)

    @property
    def each(self) -> tuple[bool, bool, bool]:
        return self.spoiled, self.both_sizes, self.light

    @classmethod
    def named(cls, name: str) -> "Answers":
        return cls(*(letter == "y" for letter in name))


AT_FIRST = Answers()


def empty_sums(cells: int) -> Sums:
    return Sums.empty(cells**2, FEATURES, each=cells == GRIDS[0])


def together(every: list[Sums]) -> Sums:
    total = every[0]
    for own in every[1:]:
        total = total.joined(own)
    return total


def taught_by(
    kept: Kept, category: str, setting: Setting, answers: Answers, left_out: int | None
) -> Sums:
    asked = {
        key: own
        for key, own in kept.items()
        if (key.category, key.shape, key.cells)
        == (category, setting.shape, setting.cells)
        and (answers.spoiled or not key.spoiled)
        and (answers.both_sizes or not key.small)
        and (left_out is None or key.fold != left_out)
    }
    sources = [
        together([own for key, own in asked.items() if (key.fold == THE_FIT) == is_fit])
        for is_fit in (True, False)
    ]
    alike = [own.weighing(1.0) for own in sources]
    return together(alike).of(FEATURES if answers.light else DEEP)


def good_for(
    kept: Kept, category: str, setting: Setting, answers: Answers, left_out: int | None
) -> Good:
    sums = taught_by(kept, category, setting, answers, left_out)
    return learned(sums, setting.form)


def key_of(crop: Crop, cells: int) -> Key:
    told = crop.about
    fold = THE_FIT if told["fold"] is None else told["fold"]
    spoiled = told["condition"] != "clean"
    return Key(
        told["category"],
        told["shape"],
        cells,
        fold,
        spoiled,
        told["size"] is not None,
    )


def outside(holes: list[list[float]], crop: Crop, cells: int) -> Mask:
    left = np.ones((cells, cells), dtype=np.bool_)
    for hole in holes:
        left &= ~inside(hole, crop.size, cells, AROUND_A_HOLE)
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


def seen_by(
    good: Good, maps: NDArray[np.floating], crop: Crop, setting: Setting
) -> Seen:
    cells = setting.cells
    part, counted = cells_of(crop, cells)
    heat = good.unlikeness(maps[None, :, : good.mean.shape[1]]).reshape(cells, cells)

    def top(allowed: Mask) -> tuple[int, float]:
        shown = heat if setting.form == "p" else smoothed(heat, allowed)
        return highest(shown, allowed)

    cell, value = top(counted)
    holes = crop.about["holes"]
    beside = top(counted & outside(holes, crop, cells))[1] if holes else None
    own = part & counted
    middle = float(np.median(heat[own])) if own.any() else float("nan")
    return Seen(cell, value, middle, None if beside != beside else beside)
