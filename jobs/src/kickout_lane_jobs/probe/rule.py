from dataclasses import dataclass
from typing import Literal

Shown = Literal["yes", "no", "not shown"]

NARROWEST = 64
KINDS = {
    "dim": (0.50, 0.11),
    "blur": (0.74, 0.09),
    "noise": (5.2, 13.9),
    "shake": (5.2, 29.0),
}
FALLING = ("dim", "blur")
OURS = {
    "dim": ("1", "0.50", "0.24", "0.11"),
    "blur": ("1", "0.71 to 0.74", "0.38 to 0.48", "0.11 to 0.29"),
    "noise": ("1.3", "5.2", "8.9", "13.9"),
    "shake": ("1.0", "5.2", "12.3", "29.0"),
}


@dataclass(frozen=True)
class Subject:
    things: int
    kept: int
    ghosts: int
    width: float
    told: int


@dataclass(frozen=True)
class Answer:
    answer: str
    because: str


def found(subject: Subject) -> Shown:
    if subject.kept == subject.things and subject.ghosts == 0:
        return "yes" if subject.width >= NARROWEST else "not shown"
    if 2 * subject.kept <= subject.things or 2 * subject.ghosts >= subject.things:
        return "no"
    return "not shown"


def told_apart(subject: Subject) -> Shown:
    if 6 * subject.told >= 5 * subject.things:
        return "yes"
    return "no" if 2 * subject.told <= subject.things else "not shown"


def locator(desk: Subject, sheet: Subject) -> Answer:
    on_desk, on_sheet = found(desk), found(sheet)
    because = f"on the desk: {on_desk}; on the sheet of paper: {on_sheet}"
    if on_desk == "yes":
        return Answer("stays", because)
    if on_sheet == "yes":
        return Answer("stays, on a sheet of paper", because)
    if on_desk == on_sheet == "no":
        return Answer("entry 26 moves forward", because)
    return Answer("not shown", because)


def usable(subject: Subject) -> Shown:
    both = {found(subject), told_apart(subject)}
    return "no" if "no" in both else "not shown" if "not shown" in both else "yes"


def live_subject(desk: Subject, sheet: Subject, card: Subject) -> Answer:
    grounds = {usable(desk), usable(sheet)}
    cashews: Shown = (
        "yes" if "yes" in grounds else "not shown" if "not shown" in grounds else "no"
    )
    on_card = usable(card)
    because = f"cashews: {cashews}; the card: {on_card}"
    if cashews == "yes":
        return Answer("cashews", because)
    if cashews == "no" and on_card == "yes":
        return Answer("the card", because)
    if cashews == on_card == "no":
        return Answer("neither, until entry 26", because)
    return Answer("not shown", because)


def placed(kind: str, value: float) -> str:
    mild, severe = KINDS[kind]
    if kind in FALLING:
        value, mild, severe = -value, -mild, -severe
    if value > severe:
        return "worse than our severe"
    return "within our levels" if value >= mild else "short of our mild"


def noise_ranges(phone: dict[str, float]) -> Answer:
    places = {kind: placed(kind, phone[kind]) for kind in KINDS}
    said = list(places.values())
    dark = "no" if places["dim"] == "short of our mild" else "yes"
    because = "; ".join(f"{kind}: {place}" for kind, place in places.items())
    because += f"; did shot 2 come out dim: {dark}"
    if "worse than our severe" in said:
        return Answer("too narrow", because)
    if said.count("within our levels") >= 2:
        return Answer("they fit", because)
    return Answer("not shown", because)
