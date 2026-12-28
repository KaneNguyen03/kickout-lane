from collections import Counter

import pytest
from kickout_lane_jobs.dataset.split import (
    Item,
    connected_groups,
    distance,
    place,
    scales,
)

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


def board(name: str, label: str, value: int, turned: bool) -> Item:
    return Item(f"pcb1/{label}/{name}", "pcb1", label, (value, 10, 10), turned)


boards = (
    [board(f"{n:03d}", "anomaly", 100 + n, False) for n in range(100)]
    + [board(f"a{n:03d}", "normal", 101 + n, False) for n in range(100)]
    + [board(f"b{n:03d}", "normal", 100 + n, True) for n in range(100)]
    + [board(f"c{n:03d}", "normal", 0, False) for n in range(300)]
)
board_label = {item.id: item.label for item in boards}


def test_draws_the_closest_unused_normal_as_each_anomaly_s_partner() -> None:
    placement = place(boards, [], partners=True)
    held = [name for name, where in placement.split.items() if where != "fit"]
    counts = Counter((board_label[name], placement.split[name]) for name in held)

    assert counts == {
        ("anomaly", "test"): 50,
        ("anomaly", "calibration"): 50,
        ("normal", "test"): 50,
        ("normal", "calibration"): 50,
    }
    assert {name.split("/")[2][0] for name in held if "normal" in name} == {"a"}
    value = {item.id: item.features[0] for item in boards}
    gaps = [abs(value[a] - value[p]) for a, p in placement.partners.items()]
    assert len(gaps) == 100 and sum(gaps) / len(gaps) < 3
    for anomaly, partner in placement.partners.items():
        assert partner.split("/")[2][0] == "a"
        assert placement.split[anomaly] == placement.split[partner]


def test_partners_are_turned_the_same_way() -> None:
    turned = [
        board(name.split("/")[2], label, value, True)
        if label == "anomaly"
        else Item(name, "pcb1", label, (value, 10, 10), item_turned)
        for name, label, value, item_turned in (
            (item.id, item.label, item.features[0], item.turned) for item in boards
        )
    ]
    placement = place(turned, [], partners=True)
    held = {name for name, where in placement.split.items() if where != "fit"}

    assert {name.split("/")[2][0] for name in held if "normal" in name} == {"b"}


def test_a_partner_brings_its_duplicate_group_and_the_quota_holds() -> None:
    pairs = [("pcb1/normal/a000", "pcb1/normal/c000")]
    placement = place(boards, pairs, partners=True)
    held = Counter(
        (board_label[name], where)
        for name, where in placement.split.items()
        if where != "fit"
    )

    assert placement.split["pcb1/normal/a000"] == placement.split["pcb1/normal/c000"]
    assert held[("normal", "test")] == held[("normal", "calibration")] == 50


def test_the_old_draw_ignores_the_numbers() -> None:
    assert place(boards, []).split != place(boards, [], partners=True).split


def test_the_distance_adds_the_squares_of_hundredths_of_each_scale() -> None:
    first = Item("x/normal/a", "x", "normal", (10, 20))
    second = Item("x/normal/b", "x", "normal", (13, 24))

    assert distance(first, second, [1, 2]) == 300**2 + 200**2


def test_the_scale_runs_from_the_10th_to_the_90th_percentile() -> None:
    spread = [Item(f"x/normal/{n:03d}", "x", "normal", (n, 7)) for n in range(100)]
    far = Item("x/normal/far", "x", "normal", (10_000, 7))

    assert scales([*spread, far]) == [80, 1]


def kernel(name: str, label: str, value: int) -> Item:
    return Item(f"cashew/{label}/{name}", "cashew", label, (value, 5))


sessions = (
    [kernel(f"{n:03d}", "anomaly", 90) for n in range(100)]
    + [kernel(f"s{n:02d}", "normal", 90) for n in range(38)]
    + [kernel(f"o{n:03d}", "normal", 40 + n % 7) for n in range(400)]
)


def test_calibration_and_test_take_turns_and_share_a_rare_session() -> None:
    placement = place(sessions, [], partners=True)
    rare = Counter(placement.split[f"cashew/normal/s{n:02d}"] for n in range(38))

    assert rare == {"test": 19, "calibration": 19}
    assert placement.without_partner == []


def test_names_the_anomaly_left_without_a_partner() -> None:
    pairs = [("cashew/normal/s00", "cashew/normal/s01")]
    placement = place(sessions, pairs, partners=True)
    held = Counter(
        (name.split("/")[1], where)
        for name, where in placement.split.items()
        if where != "fit"
    )

    assert len(placement.without_partner) == 1
    assert placement.without_partner[0] not in placement.partners
    assert held[("normal", "test")] == held[("normal", "calibration")] == 50
    assert len(placement.partners) == 99
