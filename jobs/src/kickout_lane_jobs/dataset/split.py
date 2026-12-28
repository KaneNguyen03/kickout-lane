import hashlib
from collections.abc import Iterable, Sequence
from dataclasses import dataclass

SEED = "kickout-lane-split-1"
QUOTA = 50
HELD_OUT = ("test", "calibration")


@dataclass(frozen=True)
class Item:
    id: str
    category: str
    label: str


@dataclass
class Placement:
    split: dict[str, str]
    groups: dict[str, int]
    overflow: list[str]


def connected_groups(
    ids: Sequence[str], pairs: Iterable[tuple[str, str]]
) -> list[list[str]]:
    parent = {name: name for name in ids}

    def root(name: str) -> str:
        while parent[name] != name:
            parent[name] = parent[parent[name]]
            name = parent[name]
        return name

    for first, second in pairs:
        first_root, second_root = root(first), root(second)
        if first_root != second_root:
            parent[max(first_root, second_root)] = min(first_root, second_root)
    groups: dict[str, list[str]] = {}
    for name in ids:
        groups.setdefault(root(name), []).append(name)
    return sorted(sorted(members) for members in groups.values())


def order_key(seed: str, members: Sequence[str]) -> str:
    return hashlib.sha256(f"{seed}:{members[0]}".encode()).hexdigest()


def place(
    items: Sequence[Item], pairs: Iterable[tuple[str, str]], seed: str = SEED
) -> Placement:
    by_id = {item.id: item for item in items}
    split: dict[str, str] = {}
    group_of: dict[str, int] = {}
    overflow: list[str] = []
    groups = connected_groups([item.id for item in items], pairs)
    for number, members in enumerate(groups):
        if len(members) > 1:
            for name in members:
                group_of[name] = number
    for category in sorted({item.category for item in items}):
        mine = [members for members in groups if by_id[members[0]].category == category]
        if any(
            {by_id[name].category for name in members} != {category} for members in mine
        ):
            raise ValueError("a duplicate group spans two categories")
        mine.sort(key=lambda members: order_key(seed, members))
        filled = {name: {"normal": 0, "anomaly": 0} for name in HELD_OUT}
        anomalous = [m for m in mine if any(by_id[n].label == "anomaly" for n in m)]
        normal = [m for m in mine if all(by_id[n].label == "normal" for n in m)]
        for members in anomalous + normal:
            counts = {
                label: sum(by_id[name].label == label for name in members)
                for label in ("normal", "anomaly")
            }
            target = next(
                (
                    name
                    for name in HELD_OUT
                    if all(
                        filled[name][label] + counts[label] <= QUOTA for label in counts
                    )
                ),
                None,
            )
            if target is None and counts["anomaly"] == 0:
                target = "fit"
            if target is None:
                target = min(HELD_OUT, key=lambda name: filled[name]["anomaly"])
                overflow.append(members[0])
            if target != "fit":
                for label in counts:
                    filled[target][label] += counts[label]
            for name in members:
                split[name] = target
    return Placement(split, group_of, overflow)
