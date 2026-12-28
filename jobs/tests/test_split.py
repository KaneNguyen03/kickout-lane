from collections import Counter

import pytest
from kickout_lane_jobs.dataset.split import Item, connected_groups, place

normals = [Item(f"capsules/normal/{n:03d}", "capsules", "normal") for n in range(200)]
anomalies = [
    Item(f"capsules/anomaly/{n:03d}", "capsules", "anomaly") for n in range(100)
]
items = normals + anomalies


def counted(split: dict[str, str]) -> Counter[tuple[str, str]]:
    labels = {item.id: item.label for item in items}
    return Counter((labels[name], where) for name, where in split.items())


def test_holds_fifty_and_fifty_out_for_calibration_and_test() -> None:
    assert counted(place(items, []).split) == {
        ("normal", "test"): 50,
        ("normal", "calibration"): 50,
        ("normal", "fit"): 100,
        ("anomaly", "test"): 50,
        ("anomaly", "calibration"): 50,
    }


def test_keeps_each_duplicate_group_in_one_split() -> None:
    pairs = [
        ("capsules/normal/000", "capsules/normal/001"),
        ("capsules/normal/001", "capsules/normal/002"),
        ("capsules/normal/150", "capsules/anomaly/007"),
        ("capsules/anomaly/010", "capsules/anomaly/011"),
    ]
    placement = place(items, pairs)
    split = placement.split

    assert split["capsules/normal/000"] == split["capsules/normal/002"]
    assert split["capsules/normal/150"] == split["capsules/anomaly/007"] != "fit"
    assert split["capsules/anomaly/010"] == split["capsules/anomaly/011"]
    assert counted(split)[("anomaly", "test")] == 50
    assert len(set(placement.groups.values())) == 3


def test_never_puts_an_anomalous_picture_in_the_fit() -> None:
    pairs = [(f"capsules/normal/{n:03d}", "capsules/anomaly/000") for n in range(60)]
    placement = place(items, pairs)

    assert "fit" not in {placement.split[item.id] for item in anomalies}
    assert "capsules/anomaly/000" in placement.overflow


def test_decides_by_seed_alone() -> None:
    assert place(items, []).split == place(items, []).split
    assert place(items, []).split != place(items, [], seed="another").split


def test_refuses_a_group_across_two_categories() -> None:
    other = Item("candle/normal/0000", "candle", "normal")
    with pytest.raises(ValueError, match="two categories"):
        place([*items, other], [("candle/normal/0000", "capsules/normal/000")])


def test_joins_pairs_into_groups() -> None:
    assert connected_groups(["a", "b", "c", "d"], [("b", "a"), ("c", "b")]) == [
        ["a", "b", "c"],
        ["d"],
    ]
