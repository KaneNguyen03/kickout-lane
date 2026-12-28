import hashlib
from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from itertools import zip_longest

SEED = "kickout-lane-split-1"
QUOTA = 50
HELD_OUT = ("test", "calibration")


@dataclass(frozen=True)
class Item:
    id: str
    category: str
    label: str
    features: tuple[int, ...] = ()
    turned: bool | None = None


@dataclass
class Placement:
    split: dict[str, str]
    groups: dict[str, int]
    overflow: list[str]
    partners: dict[str, str]
    without_partner: list[str]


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


def scales(normals: list[Item]) -> list[int]:
    found = []
    for index in range(len(normals[0].features)):
        values = sorted(item.features[index] for item in normals)
        found.append(max(1, values[len(values) * 9 // 10] - values[len(values) // 10]))
    return found


def distance(first: Item, second: Item, scale: list[int]) -> int:
    return sum(
        (abs(a - b) * 100 // s) ** 2
        for a, b, s in zip(first.features, second.features, scale, strict=True)
    )


def place(
    items: Sequence[Item],
    pairs: Iterable[tuple[str, str]],
    seed: str = SEED,
    partners: bool = False,
) -> Placement:
    by_id = {item.id: item for item in items}
    split: dict[str, str] = {}
    group_of: dict[str, int] = {}
    overflow: list[str] = []
    partner: dict[str, str] = {}
    without: list[str] = []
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
        placed = place_groups(anomalous, by_id, filled, split, overflow)
        if partners and normal:
            normal = draw_partners(placed, normal, by_id, filled, split, seed, partner)
            without += [
                name
                for members in placed
                for name in members
                if by_id[name].label == "anomaly"
                and split[name] in HELD_OUT
                and name not in partner
            ]
        place_groups(normal, by_id, filled, split, overflow)
    return Placement(split, group_of, overflow, partner, without)


def draw_partners(
    anomalous: list[list[str]],
    normal: list[list[str]],
    by_id: dict[str, Item],
    filled: dict[str, dict[str, int]],
    split: dict[str, str],
    seed: str,
    partner: dict[str, str],
) -> list[list[str]]:
    left = list(normal)
    scale = scales([by_id[name] for members in normal for name in members])
    queues = [
        [
            name
            for members in anomalous
            for name in members
            if by_id[name].label == "anomaly" and split[name] == target
        ]
        for target in HELD_OUT
    ]
    for turn in zip_longest(*queues):
        for name in turn:
            if name is None:
                continue
            target = split[name]
            room = QUOTA - filled[target]["normal"]
            choices = [
                group
                for group in left
                if len(group) <= room
                and all(by_id[other].turned == by_id[name].turned for other in group)
            ]
            if not choices:
                continue
            best = min(
                choices,
                key=lambda group: (
                    min(distance(by_id[name], by_id[other], scale) for other in group),
                    order_key(seed, group),
                ),
            )
            left.remove(best)
            partner[name] = best[0]
            filled[target]["normal"] += len(best)
            for other in best:
                split[other] = target
    return left


def place_groups(
    groups: list[list[str]],
    by_id: dict[str, Item],
    filled: dict[str, dict[str, int]],
    split: dict[str, str],
    overflow: list[str],
) -> list[list[str]]:
    for members in groups:
        counts = {
            label: sum(by_id[name].label == label for name in members)
            for label in ("normal", "anomaly")
        }
        target = next(
            (
                name
                for name in HELD_OUT
                if all(filled[name][label] + counts[label] <= QUOTA for label in counts)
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
    return groups
