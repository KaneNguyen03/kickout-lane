import hashlib
from pathlib import Path

import pytest
from kickout_lane_jobs.probe.places import GHOST, KEPT, SLOTS
from kickout_lane_jobs.probe.rule import (
    FALLING,
    KINDS,
    NARROWEST,
    Subject,
    found,
    live_subject,
    locator,
    noise_ranges,
    placed,
    told_apart,
)


def six(kept: int, ghosts: int = 0, told: int = 6, width: float = 115) -> Subject:
    return Subject(6, kept, ghosts, width, told)


def three(kept: int, ghosts: int = 0, told: int = 3, width: float = 115) -> Subject:
    return Subject(3, kept, ghosts, width, told)


IDEAL = (six(6), three(3), six(6))
MIDDLING = (six(4, 1, 4), three(2, 0, 2), six(6))
HOPELESS = (six(1, 5, 3), three(0, 2, 1), six(3, 4, 3))
STEADY_HAND = {"dim": 0.9, "blur": 0.95, "noise": 1.0, "shake": 1.5}
USUAL_PHONE = {"dim": 0.4, "blur": 0.5, "noise": 2.0, "shake": 8.0}
WALKING = {"dim": 0.3, "blur": 0.2, "noise": 6.0, "shake": 45.0}


@pytest.mark.parametrize(
    ("desk", "answer"),
    [
        (IDEAL, "stays"),
        ((six(4, 1), three(3), six(6)), "stays, on a sheet of paper"),
        (MIDDLING, "not shown"),
        (HOPELESS, "entry 26 moves forward"),
    ],
)
def test_the_first_rule_can_give_each_of_its_answers(
    desk: tuple[Subject, Subject, Subject], answer: str
) -> None:
    assert locator(desk[0], desk[1]).answer == answer


@pytest.mark.parametrize(
    ("desk", "answer"),
    [
        (IDEAL, "cashews"),
        ((six(3), three(1), six(6)), "the card"),
        (MIDDLING, "not shown"),
        (HOPELESS, "neither, until entry 26"),
    ],
)
def test_the_second_rule_can_give_each_of_its_answers(
    desk: tuple[Subject, Subject, Subject], answer: str
) -> None:
    assert live_subject(*desk).answer == answer


@pytest.mark.parametrize(
    ("phone", "answer"),
    [
        (STEADY_HAND, "not shown"),
        (USUAL_PHONE, "they fit"),
        (WALKING, "too narrow"),
    ],
)
def test_the_third_rule_can_give_each_of_its_answers(
    phone: dict[str, float], answer: str
) -> None:
    assert noise_ranges(phone).answer == answer


DESK = {"yes": six(6), "not shown": six(4), "no": six(3)}
PAPER = {"yes": three(3), "not shown": three(2), "no": three(1)}
ON_PAPER = "stays, on a sheet of paper"


@pytest.mark.parametrize(
    ("desk", "paper", "answer"),
    [
        ("yes", "yes", "stays"),
        ("yes", "not shown", "stays"),
        ("yes", "no", "stays"),
        ("not shown", "yes", ON_PAPER),
        ("not shown", "not shown", "not shown"),
        ("not shown", "no", "not shown"),
        ("no", "yes", ON_PAPER),
        ("no", "not shown", "not shown"),
        ("no", "no", "entry 26 moves forward"),
    ],
)
def test_every_pair_of_the_first_table(desk: str, paper: str, answer: str) -> None:
    assert (found(DESK[desk]), found(PAPER[paper])) == (desk, paper)
    assert locator(DESK[desk], PAPER[paper]).answer == answer


@pytest.mark.parametrize(
    ("cashews", "card", "answer"),
    [
        ("yes", "yes", "cashews"),
        ("yes", "not shown", "cashews"),
        ("yes", "no", "cashews"),
        ("not shown", "yes", "not shown"),
        ("not shown", "not shown", "not shown"),
        ("not shown", "no", "not shown"),
        ("no", "yes", "the card"),
        ("no", "not shown", "not shown"),
        ("no", "no", "neither, until entry 26"),
    ],
)
def test_every_pair_of_the_second_table(cashews: str, card: str, answer: str) -> None:
    for better, other in ((cashews, "no"), (cashews, cashews)):
        assert live_subject(DESK[better], PAPER[other], DESK[card]).answer == answer
        assert live_subject(DESK[other], PAPER[better], DESK[card]).answer == answer


@pytest.mark.parametrize(
    ("within", "answer"),
    [
        (0, "not shown"),
        (1, "not shown"),
        (2, "they fit"),
        (3, "they fit"),
        (4, "they fit"),
    ],
)
def test_how_many_kinds_within_our_levels_make_them_fit(
    within: int, answer: str
) -> None:
    for start in range(len(KINDS)):
        order = [*KINDS][start:] + [*KINDS][:start]
        phone = {
            kind: KINDS[kind][0] if place < within else STEADY_HAND[kind]
            for place, kind in enumerate(order)
        }
        assert noise_ranges(phone).answer == answer


@pytest.mark.parametrize("kind", KINDS)
def test_one_kind_worse_than_our_severe_is_enough(kind: str) -> None:
    worse = KINDS[kind][1] * (0.9 if kind in FALLING else 1.1)
    assert noise_ranges(USUAL_PHONE | {kind: worse}).answer == "too narrow"


@pytest.mark.parametrize(("dim", "said"), [(0.51, "no"), (0.5, "yes"), (0.1, "yes")])
def test_the_answer_says_whether_the_dim_shot_came_out_dim(
    dim: float, said: str
) -> None:
    because = noise_ranges(USUAL_PHONE | {"dim": dim}).because
    assert because.endswith(f"did shot 2 come out dim: {said}")


@pytest.mark.parametrize(
    ("subject", "shown"),
    [
        (six(6), "yes"),
        (six(6, width=64), "yes"),
        (six(6, width=63.9), "not shown"),
        (six(6, ghosts=1), "not shown"),
        (six(5), "not shown"),
        (six(4), "not shown"),
        (six(3), "no"),
        (six(6, ghosts=3), "no"),
        (three(2), "not shown"),
        (three(1), "no"),
        (three(3, ghosts=1), "not shown"),
        (three(3, ghosts=2), "no"),
    ],
)
def test_the_edges_of_found(subject: Subject, shown: str) -> None:
    assert found(subject) == shown


@pytest.mark.parametrize(
    ("subject", "shown"),
    [
        (six(6, told=5), "yes"),
        (six(6, told=4), "not shown"),
        (six(6, told=3), "no"),
        (three(3, told=3), "yes"),
        (three(3, told=2), "not shown"),
        (three(3, told=1), "no"),
    ],
)
def test_the_edges_of_told_apart(subject: Subject, shown: str) -> None:
    assert told_apart(subject) == shown


@pytest.mark.parametrize(
    ("kind", "value", "place"),
    [
        ("dim", 0.51, "short of our mild"),
        ("dim", 0.50, "within our levels"),
        ("dim", 0.11, "within our levels"),
        ("dim", 0.10, "worse than our severe"),
        ("blur", 0.08, "worse than our severe"),
        ("noise", 5.1, "short of our mild"),
        ("noise", 14.0, "worse than our severe"),
        ("shake", 5.2, "within our levels"),
        ("shake", 29.1, "worse than our severe"),
    ],
)
def test_the_edges_of_our_levels(kind: str, value: float, place: str) -> None:
    assert placed(kind, value) == place


def test_the_page_and_the_rule_hold_the_same_limits() -> None:
    page = Path("docs/spikes/g0-rule.md").read_text(encoding="utf-8")
    rows = [line.split("|") for line in page.splitlines() if line.startswith("| **")]
    limits = {row[1].strip(" *"): row[4].strip() for row in rows if len(row) == 6}
    assert limits == {
        kind: f"{mild:.{1 if mild > 1 else 2}f}, {severe:.{1 if severe > 1 else 2}f}"
        for kind, (mild, severe) in KINDS.items()
    }
    assert f"at least {KEPT} of the {SLOTS} frames" in page
    assert f"at least {GHOST} of the {SLOTS} frames" in page
    assert f"the width is at least {NARROWEST} px" in page


@pytest.mark.parametrize(
    "path",
    [
        "probe/rule.py",
        "probe/decide.py",
        "probe/places.py",
        "probe/measures.py",
        "probe/intake.py",
        "probe/clip.py",
        "probe/container.py",
        "dataset/boxes.py",
    ],
)
def test_the_plan_names_the_hash_of_each_file_of_the_rule(path: str) -> None:
    source = Path("jobs/src/kickout_lane_jobs", path)
    plan = Path("docs/plan.md").read_text(encoding="utf-8")
    assert (
        f"`{source.name}` `{hashlib.sha256(source.read_bytes()).hexdigest()}`" in plan
    )
