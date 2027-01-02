import json
import math
from pathlib import Path
from typing import Any

import pytest
from kickout_lane_jobs.verifier import second
from kickout_lane_jobs.verifier.second import (
    ROWS,
    Category,
    End,
    Photograph,
    Verdict,
    agree,
    as_named,
    main,
    mean_ends,
    parts_of,
    pointed,
    ranked,
    signs_of,
    strange_of,
    sure_of,
    union,
    wilson_low,
    words_of,
)

STRAIGHT = [100.0, 50.0, 300.0, 50.0, 300.0, 150.0, 100.0, 150.0]


def entry(**more: object) -> dict[str, Any]:
    return {
        "id": "candle/anomaly/001",
        "category": "candle",
        "label": "anomaly",
        "size": [400, 200],
        "parts": [[0, 0, 200, 200], [200, 0, 200, 200]],
        "touching": [False, False],
        "defective": [True, False],
        "defects": [[20, 20, 40, 40]],
    } | more


def look(part: int = 0, **more: object) -> dict[str, Any]:
    return {
        "picture": "candle/anomaly/001",
        "condition": "clean",
        "frame": 10,
        "of": [part],
        "region": [100, 50, 100, 100] if part == 0 else [200, 50, 100, 100],
        "turned": False,
        "size": None,
        "found": {"light": [0, 5.0, 1.0, None]},
    } | more


def category(*entries: dict[str, Any], name: str = "candle") -> Category:
    every = entries or (entry(),)
    photographs = {f"{one['id']} clean": {"10": STRAIGHT} for one in every}
    ratio = {"slope": 1.0, "height": -5.0, "limit": 3.0}
    return Category(name, {one["id"]: one for one in every}, photographs, ratio, True)


def light(cell: int, value: float) -> dict[str, list[float | None]]:
    return {"light": [cell, value, 1.0, None]}


def test_a_point_is_carried_back_through_a_photograph_that_is_turned() -> None:
    turn = math.radians(30)
    across, down = (math.cos(turn), math.sin(turn)), (-math.sin(turn), math.cos(turn))
    corners = [
        value
        for u, v in ((0, 0), (400, 0), (400, 200), (0, 200))
        for value in (
            500 + u * across[0] + v * down[0],
            300 + u * across[1] + v * down[1],
        )
    ]
    at = (500 + 120 * across[0] + 60 * down[0], 300 + 120 * across[1] + 60 * down[1])
    assert Photograph(corners, (400, 200)).back(at) == pytest.approx((120, 60))


def test_what_leaves_the_frame_is_seen_by_its_share() -> None:
    half_out = Photograph([-100, 0, 100, 0, 100, 100, -100, 100], (200, 100))
    assert half_out.view([0, 0, 200, 100]) == pytest.approx(0.5)
    assert half_out.view([0, 0, 50, 100]) == 0
    assert half_out.view([150, 0, 50, 100]) == pytest.approx(1)


def test_boxes_that_overlap_are_counted_once() -> None:
    assert union([[0, 0, 10, 10], [5, 5, 10, 10]]) == 175
    assert union([[0, 0, 10, 10], [2, 2, 3, 3]]) == 100


def test_the_highest_look_points_and_only_at_a_defective_part() -> None:
    on_it, off_it = 28 * 5 + 5, 28 * 20 + 20
    photographs = {"10": STRAIGHT}

    def found(*looks: dict[str, Any], **more: object) -> second.Pointed:
        return pointed(looks, "light", entry(**more), photographs)

    hit = found(look(found=light(on_it, 9)), look(1, found=light(off_it, 8)))
    assert (hit.hit, hit.within) == (True, 1.0)
    grown = 40 + 2 * 200 / 56
    lies_out = grown * grown - (20 + 40 + 200 / 56) ** 2 if grown > 60 else 0
    assert hit.chance == pytest.approx(grown**2 / (400 * 200 + lies_out))
    assert not found(look(found=light(off_it, 9))).hit
    other = found(look(found=light(on_it, 7)), look(1, found=light(on_it, 8)))
    assert (other.hit, other.within) == (False, 0.0)
    from_its_neighbour = look(1, region=[100, 50, 100, 100], found=light(on_it, 8))
    assert not found(look(found=light(off_it, 7)), from_its_neighbour).hit
    nobody = found(look(found=light(on_it, 9)), defective=[False, False])
    assert (nobody.hit, nobody.within) == (True, None)
    assert found(look(found=light(on_it, 9))).within == 0.0
    assert found(look(found=light(on_it, 9)), touching=[True, False]).within is None
    assert not found(look(found=light(on_it, 9), of=[0, 1])).hit
    turned = look(found=light(28 * 22 + 22, 9), turned=True)
    assert found(turned).hit


def test_signs_follow_six_looks_in_their_order_and_clip_them() -> None:
    def looks(scores: list[float], middle: float = 1.0) -> list[dict[str, Any]]:
        return [
            look(frame=100 - i, found={"light": [0, score, middle, None]})
            for i, score in enumerate(reversed(scores))
        ]

    own = category()
    assert signs_of(own, looks([4, 4, 5.9, 5.9, 7, 7]))["defective"] == [
        1,
        *[0, 0, 0, 1, 1],
    ]
    assert signs_of(own, looks([6, 3.6, 3.6, 3.6, 99, 99]))["defective"] == [
        1,
        *[0, 0, 0, 0, 0],
    ]
    assert signs_of(own, looks([9] * 5))["defective"][0] == 0
    assert signs_of(own, looks([9] * 6, 3.5))["defective"] == [1, 0, 0, 0, 0, 0]


def test_sure_looks_weigh_each_side_and_each_picture_alike() -> None:
    own = category()
    looks = [look(found=light(0, 7))] + [
        look(1, found=light(0, score)) for score in (7, 3, 3, 5.5)
    ]
    found = sure_of(own, looks)
    assert (found["looks"], found["sure"], found["right"]) == (5, 4, 3)
    assert found["share"] == pytest.approx((0.5 + 2 / 8) / (0.5 + 3 / 8))
    alone = category(
        entry(id="cashew/anomaly/001", parts=[[0, 0, 400, 200]], defective=[True]),
        name="cashew",
    )
    both = look(picture="cashew/anomaly/001", found={"light": [0, 7.0, 1.0, 3.0]})
    none = look(picture="cashew/anomaly/001", found={"light": [0, 7.0, 1.0, None]})
    twice = sure_of(alone, [both, none])
    assert (twice["looks"], twice["sure"], twice["right"]) == (2, 2, 2)


def test_strange_looks_are_told_apart_by_what_the_part_is() -> None:
    looks = [
        look(found={"light": [0, 5.0, 3.1, None]}),
        look(1, found={"light": [0, 5.0, 3.0, None]}),
        look(of=[0, 1], found={"light": [0, 5.0, 9.0, None]}),
    ]
    assert strange_of(category(), looks) == {"good": [0, 1], "bad": [1, 1]}


def test_words_and_parts_are_counted_by_what_the_manifest_says() -> None:
    row = {
        "condition": "dim-mild",
        "line": "173 ms",
        "reading": {
            "parts": [
                {"defective": True, "word": "PASS"},
                {"defective": False, "word": "FAIL"},
                {"defective": False, "word": "HOLD"},
            ]
        },
        "parts": [
            {"bad": True, "least": 0.05, "stood": "bad"},
            {"bad": True, "least": 1.4, "stood": "good"},
            {"bad": False, "least": None, "stood": None},
        ],
    }
    assert words_of([row, row]) == {
        "dim-mild, 173 ms": {
            "defective": {"passed": 2, "failed": 0, "held": 0},
            "good": {"passed": 0, "failed": 2, "held": 2},
        }
    }
    assert parts_of([row])["173 ms"]["mild"] == {
        "parts": 3,
        "reached": [1, 2],
        "calledBad": [1, 1],
        "calledGood": [0, 1],
        "byLeastSide": [[1, 1], [0, 0], [0, 0], [0, 1]],
    }


def test_ranks_go_by_pairs_and_the_low_end_is_wilsons() -> None:
    auroc, between, of = ranked({"a": [3, 2]}, {"b": [1], "c": [2]})
    assert (auroc, of) == (3.5 / 4, (2, 2))
    assert between[0].at <= auroc <= between[1].at
    assert wilson_low(22, 50) == pytest.approx(0.3116, abs=1e-4)
    low, high = mean_ends([0.0] * 25 + [1.0] * 25)
    assert (low.at, high.at) == pytest.approx((0.36, 0.64), abs=0.021)


def test_counts_agree_exactly_and_ends_within_their_own_draws() -> None:
    assert agree({"a": [1, 2.0, None]}, {"a": [1, 2.0, None]})
    assert not agree({"a": [1]}, {"a": [2]})
    assert not agree({"a": 1}, {"a": 1, "b": 1})
    assert not agree([1], [1, 2])
    assert not agree(0.5, 0.50001)
    assert not agree(1, None)
    assert not agree(True, 1.5)
    assert agree(End(0.5, 0.02), 0.519)
    assert not agree(End(0.5, 0.02), 0.521)
    assert agree(Verdict(True, False), True)
    assert not agree(Verdict(True, False), False)
    assert agree(Verdict(True, True), False)


@pytest.fixture
def scores(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    def drawn(own: Category, _: Path, set_: str) -> dict[str, Any]:
        rows: dict[str, Any] = {row: {"count": 7, "set": set_} for row in ROWS}
        return rows | {ROWS[2]: {}, "the name": own.name}

    monkeypatch.setattr(second, "counted", drawn)
    return tmp_path


def asked(folder: Path, set_: str, off: int = 7, *more: str) -> int:
    rows: dict[str, Any] = {row: {"count": 7, "set": set_} for row in ROWS}
    told = {name: rows | {ROWS[2]: {}, "the name": name} for name in second.CATEGORIES}
    told["cashew"][ROWS[6]] = {"count": off, "set": set_}
    (folder / "first.json").write_text(json.dumps({"categories": told}), "utf-8")
    facts = {"set": set_, "entries": [], "photographs": {}}
    (folder / "facts.json").write_text(json.dumps(facts), "utf-8")
    out = folder / "out.json"
    out.unlink(missing_ok=True)
    return main(
        [
            str(folder),
            *("--facts", str(folder / "facts.json")),
            *("--first", str(folder / "first.json")),
            *("--out", str(out)),
            *more,
        ]
    )


def test_the_report_comes_out_only_when_both_agree(
    scores: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    assert asked(scores, "test") == 0
    assert (scores / "out.json").read_text("utf-8") == (
        scores / "first.json"
    ).read_text("utf-8")
    assert "agree in all ten rows" in capsys.readouterr().out
    assert asked(scores, "test", 8) == 3
    told = capsys.readouterr().out
    assert not (scores / "out.json").exists()
    assert "cashew: hits by size" in told
    assert "candle" not in told
    assert not any(letter.isdigit() for letter in told)


def test_a_fault_is_planted_on_calibration_and_never_on_test(
    scores: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    planted = ("--off-by-one", ROWS[5])
    assert asked(scores, "calibration", 7, *planted) == 3
    told = capsys.readouterr().out
    assert told.count(ROWS[5]) == 4
    assert not (scores / "out.json").exists()
    assert asked(scores, "test", 7, *planted) == 2
    assert not (scores / "out.json").exists()


def test_a_count_that_breaks_off_names_no_figure(
    scores: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    def broken(*_: object) -> dict[str, Any]:
        raise ValueError("0.44 of 50")

    monkeypatch.setattr(second, "counted", broken)
    assert asked(scores, "test") == 4
    assert capsys.readouterr().out == "the second count broke off: ValueError\n"
    assert not (scores / "out.json").exists()


def test_the_rows_of_words_are_held_by_name_and_not_by_their_order() -> None:
    one = {"condition": "clean", "line": "a", "defective": 1, "good": 2}
    bent = {"line": "a", "defective": 3, "good": 4}
    first = {ROWS[2]: {"right boxes": [one], "bent boxes, clean": [bent]}}
    assert as_named(first)[ROWS[2]] == {
        "right boxes": {"clean, a": {"defective": 1, "good": 2}},
        "bent boxes, clean": {"clean, a": {"defective": 3, "good": 4}},
    }
