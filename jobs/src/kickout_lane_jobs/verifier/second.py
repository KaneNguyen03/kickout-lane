import argparse
import json
import math
import sys
import traceback
from collections import defaultdict
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass
from functools import cached_property
from itertools import pairwise
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

Point = tuple[float, float]
Box = tuple[float, float, float, float]
Counted = dict[str, Any]
CATEGORIES = ("candle", "capsules", "cashew", "pcb1")
WITHOUT_NEIGHBOURS = ("cashew", "pcb1")
LEVELS = ("clean", "mild", "moderate")
NETWORKS = {
    "candle": "network c14-box",
    "capsules": "network c14-square",
    "cashew": "network p28-box",
    "pcb1": "network p28-square",
}
FRAME = (1280.0, 720.0)
CLIP, SURE, SIDE = 1.5, 1.5, 1 / 56
VIEWS, WHOLE, EQUAL = 3, 0.9, 1e-9
LEAST = (0.05, 0.1, 0.2, math.inf)
AFTER = (2, 3, 4, 5, 6)
RARE_FROM = 462
DRAWS = 20_000
CLOSE = 1e-6
SEED = 20270102
MOST_PLACES = 12
BENCH = "30 a second, two crops"
BACKGROUND = "cloth not matched on, and the part's own colour"
RESULTS = Path("evals/results/verifier")
ROWS = (
    "the answer of a category",
    "pointing alone by the backbone and by light",
    "defective parts passed and good parts failed",
    "right about a part",
    "the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops",
    "right about a look that claims 1.5",
    "hits by size",
    "the three comparisons without a defect",
    'looks called "not a known part"',
    "the AUROC of whole pictures beside the background's figure",
)


@dataclass(frozen=True)
class End:
    at: float
    slack: float


@dataclass(frozen=True)
class Verdict:
    met: bool
    is_close: bool


def ends(drawn: NDArray[np.float64], step: float) -> list[End]:
    known = np.sort(drawn[~np.isnan(drawn)])
    slack = 0.3 * float(known.std()) + step
    ranks = (math.ceil(share * len(known)) - 1 for share in (0.025, 0.975))
    return [End(float(known[max(0, rank)]), slack) for rank in ranks]


def drawn_counts(pictures: int) -> NDArray[np.float64]:
    random = np.random.default_rng(SEED)
    share = np.full(pictures, 1 / pictures)
    return random.multinomial(pictures, share, size=DRAWS).astype(np.float64)


def mean_ends(values: Sequence[float], step: float = 0.0) -> list[End]:
    own = np.array(values, dtype=np.float64)
    return ends(drawn_counts(len(own)) @ own / len(own), step)


def won(over: Iterable[float], under: Iterable[float]) -> float:
    return sum((a > b) + 0.5 * (a == b) for a in over for b in under)


def ranked(
    over: dict[str, list[float]], under: dict[str, list[float]]
) -> tuple[float, list[End], tuple[int, int]]:
    pictures = sorted(over.keys() | under.keys())
    a = [over.get(picture, []) for picture in pictures]
    b = [under.get(picture, []) for picture in pictures]
    wins = np.array([[won(x, y) for y in b] for x in a])
    size_a = np.array([len(x) for x in a], dtype=np.float64)
    size_b = np.array([len(y) for y in b], dtype=np.float64)
    counts = drawn_counts(len(pictures))
    pairs = (counts @ size_a) * (counts @ size_b)
    with np.errstate(invalid="ignore", divide="ignore"):
        drawn = ((counts @ wins) * counts).sum(axis=1) / pairs
    of = int(size_a.sum()), int(size_b.sum())
    return float(wins.sum()) / (of[0] * of[1]), ends(drawn, 0.0), of


def wilson_low(hits: int, of: int) -> float:
    z = 1.959964
    share = hits / of
    middle = share + z * z / (2 * of)
    half = z * math.sqrt(share * (1 - share) / of + z * z / (4 * of * of))
    return (middle - half) / (1 + z * z / of)


def area(corners: Sequence[Point]) -> float:
    turned = zip(corners, [*corners[1:], *corners[:1]], strict=True)
    return abs(sum(x * v - u * y for (x, y), (u, v) in turned)) / 2


def cut_by(corners: list[Point], side: Callable[[Point], float]) -> list[Point]:
    kept: list[Point] = []
    for one, other in zip(corners, [*corners[1:], *corners[:1]], strict=True):
        a, b = side(one), side(other)
        if a >= 0:
            kept.append(one)
        if (a >= 0) != (b >= 0):
            along = a / (a - b)
            kept.append(
                (
                    one[0] + along * (other[0] - one[0]),
                    one[1] + along * (other[1] - one[1]),
                )
            )
    return kept


def share_in_view(corners: list[Point]) -> float:
    if all(0 <= x <= FRAME[0] and 0 <= y <= FRAME[1] for x, y in corners):
        return 1.0
    whole = area(corners)
    for side in (
        lambda point: point[0],
        lambda point: FRAME[0] - point[0],
        lambda point: point[1],
        lambda point: FRAME[1] - point[1],
    ):
        corners = cut_by(corners, side) if corners else []
    return area(corners) / whole if corners and whole > 0 else 0.0


def union(boxes: Sequence[Sequence[float]]) -> float:
    xs = sorted({x for box in boxes for x in (box[0], box[0] + box[2])})
    ys = sorted({y for box in boxes for y in (box[1], box[1] + box[3])})
    total = 0.0
    for left, right in pairwise(xs):
        for top, bottom in pairwise(ys):
            if any(
                box[0] <= left
                and right <= box[0] + box[2]
                and box[1] <= top
                and bottom <= box[1] + box[3]
                for box in boxes
            ):
                total += (right - left) * (bottom - top)
    return total


@dataclass(frozen=True)
class Track:
    part: int | None
    fails_it: bool


class Belt:
    def __init__(self, entry: Counted, drawn: Counted) -> None:
        self.entry = entry
        self.scaled: tuple[float, float] = tuple(drawn["scaled"])
        self.poses: dict[int, tuple[float, float, float]] = {
            int(frame): tuple(pose) for frame, pose in drawn["frames"].items()
        }

    def corners(self, frame: int, box: Sequence[float]) -> list[Point]:
        x, y, angle = self.poses[frame]
        cos, sin = math.cos(angle), math.sin(angle)
        left, top, w, h = box
        placed = []
        for u, v in (
            (left, top),
            (left + w, top),
            (left + w, top + h),
            (left, top + h),
        ):
            across = (u / self.entry["size"][0] - 0.5) * self.scaled[0]
            down = (v / self.entry["size"][1] - 0.5) * self.scaled[1]
            placed.append(
                (x + across * cos - down * sin, y + across * sin + down * cos)
            )
        return placed

    def back(self, frame: int, at: Point) -> Point:
        x, y, angle = self.poses[frame]
        cos, sin = math.cos(angle), math.sin(angle)
        across = (at[0] - x) * cos + (at[1] - y) * sin
        down = (at[1] - y) * cos - (at[0] - x) * sin
        return (
            (across / self.scaled[0] + 0.5) * self.entry["size"][0],
            (down / self.scaled[1] + 0.5) * self.entry["size"][1],
        )

    def view(self, frame: int, box: Sequence[float]) -> float:
        return share_in_view(self.corners(frame, box))

    @cached_property
    def views(self) -> dict[int, list[float]]:
        return {
            frame: [self.view(frame, box) for box in self.entry["parts"]]
            for frame in sorted(self.poses)
        }

    def upright(self, frame: int) -> list[Box]:
        placed = [self.corners(frame, box) for box in self.entry["parts"]]
        return [
            (
                max(0.0, min(x for x, _ in own)),
                max(0.0, min(y for _, y in own)),
                min(FRAME[0], max(x for x, _ in own)),
                min(FRAME[1], max(y for _, y in own)),
            )
            for own in placed
        ]

    @cached_property
    def least_area(self) -> float:
        across = self.scaled[0] / self.entry["size"][0]
        down = self.scaled[1] / self.entry["size"][1]
        singles = sorted(
            w * across * h * down
            for (_, _, w, h), touching in zip(
                self.entry["parts"], self.entry["touching"], strict=True
            )
            if not touching
        )
        return singles[(len(singles) - 1) // 2] / 4 if singles else 0.0

    def lie_on(self, boxes: Sequence[Box]) -> list[int | None]:
        every = np.array(boxes, dtype=np.float64)
        touching = np.array(self.entry["touching"], dtype=np.bool_)[None, :]
        low = np.maximum(every[:, None, :2], every[None, :, :2])
        high = np.minimum(every[:, None, 2:], every[None, :, 2:])
        shared = np.clip(high - low, 0, None).prod(axis=2)
        own = np.clip(every[:, 2:] - every[:, :2], 0, None).prod(axis=1)[:, None]
        over = np.where(touching, own, own + own.T - shared)
        lies = (shared > 0) & ~(touching & (own < self.least_area))
        agreed = np.divide(shared, over, out=np.zeros_like(shared), where=lies)
        most = agreed.max(axis=1)
        first = (agreed >= most[:, None] - EQUAL).argmax(axis=1)
        return [
            int(part) if best >= 0.5 - EQUAL else None
            for part, best in zip(first, most, strict=True)
        ]

    @cached_property
    def tracks(self) -> list[Track]:
        lain: list[dict[int, int | None]] = [{} for _ in self.entry["parts"]]
        for frame, views in self.views.items():
            on = self.lie_on(self.upright(frame))
            for part, view in enumerate(views):
                if view > 0:
                    lain[part][frame] = on[part]
        return [self.followed(own, part) for part, own in enumerate(lain)]

    def followed(self, lain: dict[int, int | None], handed: int) -> Track:
        on = [part for part in lain.values() if part is not None]
        if not on:
            return Track(None, False)
        votes = [on.count(part) for part in range(len(self.entry["parts"]))]
        part = votes.index(max(votes))
        if 2 * votes[part] < len(lain):
            return Track(None, False)
        inside = [frame for frame in lain if self.views[frame][handed] == 1]
        if len(inside) < VIEWS:
            return Track(part, False)
        seen = [
            frame
            for frame, lay_on in lain.items()
            if frame <= inside[VIEWS - 1]
            and lay_on == part
            and self.views[frame][part] >= WHOLE
        ]
        return Track(part, len(seen) >= VIEWS)


def pointed_at(look: Counted, cell: int, cells: int) -> Point:
    left, top, w, h = look["region"]
    column, row = (cell % cells + 0.5) / cells, (cell // cells + 0.5) / cells
    if look["turned"]:
        column, row = 1 - column, 1 - row
    return left + w * column, top + h * row


@dataclass(frozen=True)
class Pointed:
    hit: bool
    within: float | None
    chance: float


def pointed(looks: Sequence[Counted], name: str, belt: Belt) -> Pointed:
    entry = belt.entry
    cells = 14 if "14" in name else 28
    best: dict[int, tuple[float, int, Counted]] = {}
    for look in looks:
        value = look["found"][name][1]
        if len(look["of"]) == 1:
            handed = look["of"][0]
            if handed not in best or (value, -look["frame"]) > best[handed][:2]:
                best[handed] = (value, -look["frame"], look)
    scores: dict[int, float] = {}
    points = []
    for handed, (value, before, look) in best.items():
        part = belt.tracks[handed].part
        if part is not None:
            scores[part] = max(value, scores.get(part, -math.inf))
        if part is None or belt.views[-before][part] >= WHOLE:
            points.append((value, before, -handed, look))
    sides = [
        [
            scores.get(part)
            for part, touching in enumerate(entry["touching"])
            if not touching and entry["defective"][part] == is_bad
        ]
        for is_bad in (True, False)
    ]
    pairs = [
        0.0 if a is None or b is None else (a > b) + 0.5 * (a == b)
        for a in sides[0]
        for b in sides[1]
    ]
    within = sum(pairs) / len(pairs) if pairs else None
    longest = sorted(max(box[2], box[3]) for box in entry["parts"])
    by = longest[(len(longest) - 1) // 2] * SIDE
    grown = [
        (x - by, y - by, w + 2 * by, h + 2 * by) for x, y, w, h in entry["defects"]
    ]
    if not points:
        return Pointed(False, within, union(grown) / union([*grown, *entry["parts"]]))
    _, before, minus, look = max(points, key=lambda one: one[:3])
    frame, track = -before, belt.tracks[-minus]
    targets = [
        box
        for box, defect in zip(grown, entry["defects"], strict=True)
        if belt.view(frame, defect) >= 0.5
    ]
    shown = [
        box
        for box, view in zip(entry["parts"], belt.views[frame], strict=True)
        if view >= WHOLE
    ]
    u, v = belt.back(frame, pointed_at(look, look["found"][name][0], cells))
    hit = (
        track.fails_it
        and track.part is not None
        and (entry["defective"][track.part] or not any(entry["defective"]))
        and any(x <= u <= x + w and y <= v <= y + h for x, y, w, h in targets)
    )
    chance = union(targets) / union([*targets, *shown]) if targets else 0.0
    return Pointed(hit, within, chance)


def by_picture(looks: Iterable[Counted]) -> dict[str, list[Counted]]:
    found: dict[str, list[Counted]] = defaultdict(list)
    for look in looks:
        found[look["picture"]].append(look)
    return found


def level_of(condition: str) -> str:
    return condition.split("-")[-1]


def mean(values: Iterable[float | None]) -> float | None:
    known = [value for value in values if value is not None]
    return sum(known) / len(known) if known else None


@dataclass
class Category:
    name: str
    entries: dict[str, Counted]
    drawn: dict[str, Counted]
    ratio: dict[str, float]
    light_runs: bool

    @property
    def runs(self) -> str:
        return "light" if self.light_runs else NETWORKS[self.name]

    @property
    def other(self) -> str:
        return NETWORKS[self.name] if self.light_runs else "light"

    @property
    def defective(self) -> list[str]:
        return [
            name for name, entry in self.entries.items() if entry["label"] == "anomaly"
        ]

    def is_bad(self, look: Counted) -> bool:
        entry = self.entries[look["picture"]]
        return entry["label"] == "anomaly" and bool(entry["defective"][look["of"][0]])

    def says(self, score: float) -> float:
        return self.ratio["slope"] * score + self.ratio["height"]

    def belts(self, condition: str) -> dict[str, Belt]:
        return {
            picture: Belt(self.entries[picture], self.drawn[f"{picture} {condition}"])
            for picture in self.defective
        }


def points(
    belts: dict[str, Belt], looks: Iterable[Counted], name: str
) -> dict[str, Pointed]:
    found = by_picture(looks)
    return {
        picture: pointed(found[picture], name, belt) for picture, belt in belts.items()
    }


def over(
    levels: Sequence[str],
    found: dict[str, dict[str, Pointed]],
    picture: str,
    of: Callable[[Pointed], float | None],
) -> float | None:
    return mean(
        mean(
            of(points[picture])
            for condition, points in found.items()
            if level_of(condition) == level
        )
        for level in levels
    )


def side_by_side(
    category: Category,
    backbone: dict[str, dict[str, Pointed]],
    light: dict[str, dict[str, Pointed]],
) -> Counted:
    def compared(levels: Sequence[str]) -> Counted:
        def each(
            found: dict[str, dict[str, Pointed]], of: Callable[[Pointed], float | None]
        ) -> list[float | None]:
            return [over(levels, found, one, of) for one in category.defective]

        def against(
            own: list[float | None], other: list[float | None], over_levels: float
        ) -> Counted:
            apart = [
                a - b
                for a, b in zip(own, other, strict=True)
                if a is not None and b is not None
            ]
            step = (1.0 if len(levels) == 1 else over_levels) / len(apart)
            return {
                "difference": mean(apart),
                "between": mean_ends(apart, step),
                "pictures": len(apart),
            }

        hits = [each(found, lambda one: float(one.hit)) for found in (backbone, light)]
        inside = [each(found, lambda one: one.within) for found in (backbone, light)]
        luck = [each(found, lambda one: one.chance) for found in (backbone, light)]
        has_neighbours = mean(inside[0]) is not None
        return {
            "hits": {
                "backbone": sum(value or 0.0 for value in hits[0]),
                "light": sum(value or 0.0 for value in hits[1]),
                "by chance, the backbone": sum(value or 0.0 for value in luck[0]),
                "by chance, light": sum(value or 0.0 for value in luck[1]),
                **against(hits[0], hits[1], 1 / 3),
            },
            "within": {
                "backbone": mean(inside[0]),
                "light": mean(inside[1]),
                **against(inside[0], inside[1], 0.0),
            }
            if has_neighbours
            else None,
        }

    return {"clean": compared(["clean"]), "over the three levels": compared(LEVELS)}


def gates_of(category: Category, rows: Sequence[Counted]) -> list[Counted]:
    own = [
        row["reading"]
        for row in rows
        if row["line"] == BENCH
        and row["condition"] == "clean"
        and row["boxes"] == "true"
    ]
    text = Path("evals/src/harness/thresholds.json").read_text(encoding="utf-8")
    counted = []
    for gate in json.loads(text)["gates"]:
        if gate["category"] != category.name:
            continue
        if gate["gate"] == "peak on the defect":
            hits = [one["peak"]["hit"] for one in own if one["peak"] is not None]
            value = sum(hits) / len(hits)
            low = End(wilson_low(sum(hits), len(hits)), 0.0)
        elif gate["gate"] == "same photograph":
            hits = [one["within"] for one in own if one["within"] is not None]
            value = sum(hits) / len(hits)
            low = mean_ends(hits)[0]
        else:
            continue
        floor = gate["lowEndAbove"]
        met = Verdict(
            len(hits) >= gate["over"] and low.at > floor,
            abs(low.at - floor) <= low.slack,
        )
        counted.append(gate | {"value": value, "low": low, "of": len(hits), "met": met})
    return counted


def words_of(rows: Iterable[Counted]) -> dict[str, Counted]:
    names = {"PASS": "passed", "FAIL": "failed", "HOLD": "held"}
    found: dict[str, Counted] = {}
    for row in rows:
        own = found.setdefault(
            f"{row['condition']}, {row['line']}",
            {side: dict.fromkeys(names.values(), 0) for side in ("defective", "good")},
        )
        for part in row["reading"]["parts"]:
            side = "defective" if part["defective"] else "good"
            own[side][names[part["word"]]] += 1
    return found


def parts_of(rows: Iterable[Counted]) -> dict[str, dict[str, Counted]]:
    found: dict[str, dict[str, Counted]] = {}
    for row in rows:
        own = found.setdefault(row["line"], {}).setdefault(
            level_of(row["condition"]),
            {
                "parts": 0,
                "reached": [0, 0],
                "calledBad": [0, 0],
                "calledGood": [0, 0],
                "byLeastSide": [[0, 0] for _ in LEAST],
            },
        )
        for part in row["parts"]:
            own["parts"] += 1
            if part["stood"] is None:
                continue
            is_right = (part["stood"] == "bad") == part["bad"]
            shares = [
                own["reached"],
                own["calledBad" if part["stood"] == "bad" else "calledGood"],
            ]
            if part["least"] is not None:
                group = next(
                    i for i, most in enumerate(LEAST) if part["least"] <= most + 1e-9
                )
                shares.append(own["byLeastSide"][group])
            for share in shares:
                share[0] += is_right
                share[1] += 1
    return found


def single(looks: Iterable[Counted]) -> list[Counted]:
    return [look for look in looks if len(look["of"]) == 1]


def signs_of(category: Category, looks: Iterable[Counted]) -> Counted:
    parts: dict[tuple[str, int], list[Counted]] = defaultdict(list)
    for look in single(looks):
        parts[look["picture"], look["of"][0]].append(look)
    found = {side: [0] * (1 + len(AFTER)) for side in ("good", "defective")}
    for own in parts.values():
        if len(own) < max(AFTER):
            continue
        is_bad = category.is_bad(own[0])
        row = found["defective" if is_bad else "good"]
        row[0] += 1
        total = 0.0
        for i, look in enumerate(sorted(own, key=lambda one: one["frame"])):
            _, score, middle = look["found"][category.runs][:3]
            if middle <= category.ratio["limit"]:
                total += min(CLIP, max(-CLIP, category.says(score)))
            if i + 1 in AFTER:
                row[AFTER.index(i + 1) + 1] += total > 0 if is_bad else total < 0
    return found


def sure_of(category: Category, looks: Iterable[Counted]) -> Counted:
    sides: dict[bool, dict[str, list[float]]] = {
        True: defaultdict(list),
        False: defaultdict(list),
    }
    for look in single(looks):
        if category.entries[look["picture"]]["label"] != "anomaly":
            continue
        is_bad = category.is_bad(look)
        score, beside = look["found"][category.runs][1], look["found"][category.runs][3]
        if category.name not in WITHOUT_NEIGHBOURS:
            sides[is_bad][look["picture"]].append(category.says(score))
        elif is_bad and beside is not None:
            sides[True][look["picture"]].append(category.says(score))
            sides[False][look["picture"]].append(category.says(beside))
    said = right = 0.0
    sure = true = 0
    for is_bad, pictures in sides.items():
        for ratios in pictures.values():
            weight = 1 / (2 * len(pictures) * len(ratios))
            for ratio in ratios:
                if abs(ratio) >= SURE:
                    sure += 1
                    said += weight
                    if (ratio > 0) == is_bad:
                        true += 1
                        right += weight
    return {
        "looks": sum(len(own) for one in sides.values() for own in one.values()),
        "sure": sure,
        "right": true,
        "share": right / said if sure else None,
        "said": said,
    }


def strange_of(category: Category, looks: Iterable[Counted]) -> Counted:
    found = {"good": [0, 0], "bad": [0, 0]}
    for look in single(looks):
        own = found["bad" if category.is_bad(look) else "good"]
        own[0] += look["found"][category.runs][2] > category.ratio["limit"]
        own[1] += 1
    return found


def compared_without_defect(category: Category, looks: Iterable[Counted]) -> Counted:
    means: dict[tuple[str, bool], dict[str, list[float]]] = defaultdict(dict)
    parts: dict[tuple[str, int], list[Counted]] = defaultdict(list)
    for look in single(looks):
        parts[look["picture"], look["of"][0]].append(look)
    for (picture, _), own in parts.items():
        found = [look["found"][category.runs] for look in own]
        kind = category.entries[picture]["label"], category.is_bad(own[0])
        for what, at in (("value", 1), ("beside", 3)):
            value = mean(one[at] for one in found)
            if value is not None:
                means[f"{kind[0]} {what}", kind[1]].setdefault(picture, []).append(
                    value
                )

    def told(over_: dict[str, list[float]], under: dict[str, list[float]]) -> Counted:
        auroc, between, of = ranked(over_, under)
        return {"auroc": auroc, "between": between, "of": list(of)}

    normal = means["normal value", False]
    if category.name not in WITHOUT_NEIGHBOURS:
        return {
            "good parts of defective pictures against those of normal ones": told(
                means["anomaly value", False], normal
            )
        }
    found_ = {
        "defective pictures without their defect against normal ones": told(
            means["anomaly beside", True], means["normal beside", False]
        )
    }
    if category.name == "cashew":
        rare = {
            name: own
            for name, own in normal.items()
            if int(name.split("/")[-1]) > RARE_FROM
        }
        others = {name: own for name, own in normal.items() if name not in rare}
        found_["normal ones of the rare session against the others"] = told(
            rare, others
        )
    return found_


def whole_pictures(category: Category, rows: Iterable[Counted], set_: str) -> Counted:
    sides: dict[str, dict[str, list[float]]] = {"anomaly": {}, "normal": {}}
    for row in rows:
        if (row["line"], row["condition"], row["boxes"]) == (BENCH, "clean", "true"):
            score = row["reading"]["score"]
            label = category.entries[row["picture"]]["label"]
            if score is None:
                score = -math.inf if label == "anomaly" else math.inf
            sides[label][row["picture"]] = [score]
    auroc, [low, high], of = ranked(sides["anomaly"], sides["normal"])
    rows_ = json.loads(Path("data/background.json").read_text(encoding="utf-8"))["rows"]
    [background] = [
        row["auroc"]
        for row in rows_
        if (row["set"], row["category"], row["subset"])
        == (BACKGROUND, category.name, f"the turns, {set_}")
    ]
    return {
        "pictures": [{"value": auroc, "low": low, "high": high, "of": sum(of)}],
        "background": background,
    }


def read(folder: Path, category: str, kind: str) -> list[Counted]:
    return [
        one
        for path in sorted(folder.glob(f"unread-{category}-{kind}.*.json"))
        for one in json.loads(path.read_text(encoding="utf-8"))
    ]


def counted(category: Category, folder: Path, set_: str) -> Counted:
    rows = read(folder, category.name, "verdicts")
    right = [row for row in rows if row["boxes"] == "true"]
    bent = [row for row in rows if row["boxes"] == "bent"]
    conditions = sorted({row["condition"] for row in rows})
    runs: dict[str, dict[str, Pointed]] = {}
    other: dict[str, dict[str, Pointed]] = {}
    signs = {
        level: {side: [0] * (1 + len(AFTER)) for side in ("good", "defective")}
        for level in LEVELS
    }
    sure, strange = {}, {}
    sizes: dict[str, list[int]] = {}
    comparisons: Counted = {}

    def hits(found: dict[str, Pointed]) -> list[int]:
        return [sum(one.hit for one in found.values()), len(found)]

    for condition in conditions:
        looks = read(folder, category.name, f"runs-{condition}")
        belts = category.belts(condition)
        runs[condition] = points(belts, looks, category.runs)
        other[condition] = points(
            belts, read(folder, category.name, f"other-{condition}"), category.other
        )
        for side, row in signs_of(category, looks).items():
            own = signs[level_of(condition)][side]
            own[:] = [a + b for a, b in zip(own, row, strict=True)]
        sure[condition] = sure_of(category, looks)
        strange[condition] = strange_of(category, looks)
        if condition == "clean":
            sizes["the own size"] = hits(runs[condition])
            comparisons = compared_without_defect(category, looks)
    smaller = read(folder, category.name, "runs-sizes")
    for size in (160, 115, 80):
        at_size = [look for look in smaller if look["size"] == size]
        sizes[f"{size} px"] = hits(
            points(category.belts("clean"), at_size, category.runs)
        )
    backbone, light = (other, runs) if category.light_runs else (runs, other)
    return {
        ROWS[0]: {
            "runs": "light" if category.light_runs else "the backbone",
            "gates": gates_of(category, rows),
        },
        ROWS[1]: side_by_side(category, backbone, light),
        ROWS[2]: {"right boxes": words_of(right), "bent boxes, clean": words_of(bent)},
        ROWS[3]: {"right boxes": parts_of(right), "bent boxes": parts_of(bent)},
        ROWS[4]: {
            level: {
                side: {"parts": row[0], "right": row[1:]} for side, row in own.items()
            }
            for level, own in signs.items()
        },
        ROWS[5]: sure,
        ROWS[6]: sizes,
        ROWS[7]: comparisons,
        ROWS[8]: strange,
        ROWS[9]: whole_pictures(category, rows, set_),
    }


def as_named(first: Counted) -> Counted:
    words = first[ROWS[2]]
    named = {
        boxes: {
            f"{one.get('condition', 'clean')}, {one['line']}": {
                side: one[side] for side in ("defective", "good")
            }
            for one in rows
        }
        for boxes, rows in words.items()
    }
    return first | {ROWS[2]: named}


PLACES = ("first", "second", "third", "fourth", "fifth", "sixth")


def named(items: Sequence[object]) -> dict[str, object]:
    if all(isinstance(one, dict) and "gate" in one for one in items):
        return {str(one["gate"]): one for one in items if isinstance(one, dict)}
    return dict(zip(PLACES, items, strict=False))


def places(own: object, other: object) -> list[str]:
    """Names the places where two counts differ, and no value."""
    if isinstance(own, list) and isinstance(other, list):
        if len(own) != len(other):
            return ["how many there are"]
        if own and isinstance(own[0], dict) and "gate" in own[0]:
            gates = named(other)
            return [
                name
                for name, gate in named(own).items()
                if name not in gates or places(gate, gates[name])
            ]
        own, other = named(own), named(other)
    if isinstance(own, dict):
        if not isinstance(other, dict) or own.keys() != other.keys():
            return ["what is counted"]
        return [
            " / ".join((key, place)) if place else key
            for key, value in own.items()
            for place in places(value, other[key])
        ]
    return [] if is_same(own, other) else [""]


def is_same(own: object, other: object) -> bool:
    if isinstance(own, Verdict):
        return own.is_close or own.met == other
    if isinstance(own, End):
        return isinstance(other, int | float) and abs(own.at - other) <= max(
            CLOSE, own.slack
        )
    if isinstance(own, bool) or own is None or isinstance(own, str):
        return own == other
    return (
        isinstance(own, int | float)
        and isinstance(other, int | float)
        and not isinstance(other, bool)
        and abs(own - other) <= CLOSE
    )


def off_by_one(row: object) -> bool:
    for key, value in row.items() if isinstance(row, dict) else enumerate([]):
        if isinstance(value, int) and not isinstance(value, bool):
            row[key] = value + 1  # type: ignore[index]  # a dict by the line above
            return True
        if isinstance(value, list) and value and isinstance(value[0], int):
            value[0] += 1
            return True
        if off_by_one(value):
            return True
    return False


def differing(folder: Path, facts: Counted, first: Counted, planted: str) -> list[str]:
    learned = json.loads((RESULTS / "learned.json").read_text(encoding="utf-8"))
    runs = json.loads((RESULTS / "runs.json").read_text(encoding="utf-8"))
    found = []
    for name in CATEGORIES:
        category = Category(
            name,
            {one["id"]: one for one in facts["entries"] if one["category"] == name},
            facts["belts"],
            learned[name]["all"],
            runs[name]["what"] == "light",
        )
        own = counted(category, folder, facts["set"])
        if planted:
            off_by_one(own[planted])
        other = as_named(first["categories"][name])
        if other.keys() != own.keys():
            found.append(f"{name}: the names of the rows")
            continue
        for row in ROWS:
            where = places(own[row], other[row])
            found += [f"{name}: {row}: {place}" for place in where[:MOST_PLACES]]
            if len(where) > MOST_PLACES:
                found.append(f"{name}: {row}: and more")
    return found


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="second")
    parser.add_argument("scores", type=Path)
    parser.add_argument("--facts", type=Path, required=True)
    parser.add_argument("--first", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--off-by-one", default="", choices=["", *ROWS])
    options = parser.parse_args(arguments)
    facts = json.loads(options.facts.read_text(encoding="utf-8"))
    text = options.first.read_text(encoding="utf-8")
    if options.off_by_one and facts["set"] == "test":
        print("no fault is planted where test is counted")
        return 2
    try:
        found = differing(options.scores, facts, json.loads(text), options.off_by_one)
    except Exception as error:
        own = [
            frame
            for frame in traceback.extract_tb(error.__traceback__)
            if Path(frame.filename) == Path(__file__)
        ][-1]
        kind = type(error).__name__
        print(f"the second count broke off: {kind} in {own.name}, line {own.lineno}")
        return 4
    if found:
        print("the two counts differ, and no figure is printed:")
        for place in found:
            print(f"  {place}")
        return 3
    print("the two counts agree in all ten rows of all four categories")
    options.out.write_text(text, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
