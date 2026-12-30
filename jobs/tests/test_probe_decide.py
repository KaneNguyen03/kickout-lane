import copy
import hashlib
import json
import subprocess
import sys
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from kickout_lane_jobs.probe.decide import decided, noise_of_phone, subject_of
from kickout_lane_jobs.probe.places import SLOTS

Clips = dict[str, Any]


def seen(
    count: int, frames: int = SLOTS, width: int = 115, threshold: int = 61
) -> dict[str, Any]:
    boxes = {str(number): [0, 0, width, 70] for number in range(1, count + 1)}
    return {
        "frames": [
            {"threshold": threshold, "boxes": boxes if slot < frames else {}}
            for slot in range(SLOTS)
        ],
        "places": [
            {"number": number, "seen": frames} for number in range(1, count + 1)
        ],
    }


def shot(letter: str, count: int, **figures: float) -> dict[str, Any]:
    crops = {f"{letter}{number}": ["", number] for number in range(1, count + 1)}
    return {"spans": {"whole": seen(count)}, "crops": crops, **figures}


def rows(count: int, whole: int) -> dict[str, list[Any]]:
    return {
        str(number): ["whole" if number <= whole else "defective"]
        for number in range(1, count + 1)
    }


def five(desk: int = 6) -> Clips:
    sheet = shot("e", 3)
    sheet["spans"] = {"empty": seen(2, 3, threshold=0), "laid": seen(3)}
    return {
        "shot 1": shot("a", desk, brightness=100, gate_sharpness=400, shake=8.0),
        "shot 2": shot("b", 6, brightness=40, gate_sharpness=60, noise=6.0, shake=1.0),
        "shot 3": shot("c", 6, brightness=100, gate_sharpness=200, shake=40.0),
        "shot 4": shot("d", 6),
        "shot 5": sheet,
    }


def reading(desk: int = 6) -> dict[str, Any]:
    said = {"shot 1": rows(desk, 3), "shot 4": rows(6, 3), "shot 5": rows(3, 1)}
    named = {
        f"{letter}{number}": word
        for letter, name in (("a", "shot 1"), ("d", "shot 4"), ("e", "shot 5"))
        for number, (word,) in said[name].items()
    }
    return {
        "overlays": [said, copy.deepcopy(said)],
        "crops": [named, dict(named)],
    }


def answers(clips: Clips, said: dict[str, Any]) -> list[str]:
    return [answer.answer for answer in decided(clips, said).values()]


def test_figures_and_readers_become_the_three_answers() -> None:
    clips, said = five(), reading()
    assert answers(clips, said) == ["stays", "cashews", "they fit"]
    for reader in said["overlays"]:
        reader["shot 1"]["6"] = ["nothing"]
    assert answers(clips, said) == ["stays, on a sheet of paper", "cashews", "they fit"]


@pytest.mark.parametrize(
    ("desk", "expected"),
    [(5, "stays, on a sheet of paper"), (3, "stays, on a sheet of paper")],
)
def test_a_hand_in_one_empty_frame_leaves_the_sheet_a_yes(
    desk: int, expected: str
) -> None:
    clips = five(desk)
    clips["shot 5"]["spans"]["empty"] = seen(5, 3, threshold=0)
    clips["shot 5"]["spans"]["empty"]["frames"][-1] = {"threshold": 35, "boxes": {}}
    assert answers(clips, reading(desk))[:2] == [expected, "cashews"]


@pytest.mark.parametrize(
    ("threshold", "expected"),
    [(30, "stays, on a sheet of paper"), (31, "entry 26 moves forward")],
)
def test_a_sheet_that_is_not_empty_stays_a_no(threshold: int, expected: str) -> None:
    clips = five(3)
    clips["shot 5"]["spans"]["empty"] = seen(2, 7, threshold=threshold)
    assert answers(clips, reading(3))[0] == expected


def test_two_readers_who_differ_have_seen_nothing() -> None:
    clips, said = five(), reading()
    said["overlays"][1]["shot 1"]["4"] = ["nothing"]
    subject = subject_of("shot 1", clips["shot 1"], said)
    assert (subject.kept, subject.ghosts, subject.told) == (5, 1, 5)
    said = reading()
    said["overlays"][0]["shot 1"]["4"] = ["whole"]
    assert subject_of("shot 1", clips["shot 1"], said).ghosts == 1


def test_a_frame_that_either_reader_takes_off_is_not_counted() -> None:
    clips, said = five(), reading()
    said["overlays"][0]["shot 1"]["4"] += [1, 2]
    said["overlays"][1]["shot 1"]["4"] += [2, 3]
    assert subject_of("shot 1", clips["shot 1"], said).kept == 6
    said["overlays"][1]["shot 1"]["4"] += [12]
    subject = subject_of("shot 1", clips["shot 1"], said)
    assert (subject.kept, subject.ghosts) == (5, 0)


def test_the_width_is_the_median_of_the_kept_places_without_the_frames_off() -> None:
    clips, said = five(), reading()
    span = clips["shot 1"]["spans"]["whole"]
    widths = [60, 62, 64, 66, 300, 310]
    span["frames"] = [
        {
            "threshold": 61,
            "boxes": {
                str(number): [0, 0, 900 if slot < 3 and number == 1 else width, 70]
                for number, width in enumerate(widths, 1)
            },
        }
        for slot in range(SLOTS)
    ]
    for reader in said["overlays"]:
        reader["shot 1"]["1"] += [1, 2, 3]
    assert subject_of("shot 1", clips["shot 1"], said).width == 65


def without_words(said: dict[str, Any]) -> None:
    said["overlays"] = [{}, {}]


def without_one_line(said: dict[str, Any]) -> None:
    del said["overlays"][1]["shot 5"]["3"]


def with_a_capital(said: dict[str, Any]) -> None:
    said["overlays"][0]["shot 1"]["1"] = ["Whole"]


def with_another_name(said: dict[str, Any]) -> None:
    said["overlays"][0]["shot1"] = said["overlays"][0].pop("shot 1")


def without_a_crop(said: dict[str, Any]) -> None:
    del said["crops"][1]["d2"]


def with_a_bare_word(said: dict[str, Any]) -> None:
    said["overlays"][0]["shot 4"]["2"] = "whole"


def with_a_frame_there_is_not(said: dict[str, Any]) -> None:
    said["overlays"][0]["shot 4"]["2"] = ["whole", 13]


def with_one_reader(said: dict[str, Any]) -> None:
    said["crops"].pop()


@pytest.mark.parametrize(
    ("slip", "names"),
    [
        (without_words, "shot 1, place 1: reader 1"),
        (without_one_line, "shot 5, place 3: reader 2"),
        (with_a_capital, "shot 1, place 1: reader 1"),
        (with_another_name, "shot 1, place 1: reader 1"),
        (without_a_crop, "shot 4, crop d2: reader 2"),
        (with_a_bare_word, "shot 4, place 2: reader 1"),
        (with_a_frame_there_is_not, "shot 4, place 2: reader 1"),
        (with_one_reader, "crops: two readers"),
    ],
)
def test_a_slip_in_the_reading_stops_and_is_named(
    slip: Callable[[dict[str, Any]], None], names: str
) -> None:
    said = reading()
    slip(said)
    with pytest.raises(SystemExit, match=names):
        decided(five(), said)


def test_the_worse_reader_counts() -> None:
    clips, said = five(), reading()
    said["crops"][1] |= {"a5": "whole", "a6": "nothing"}
    assert subject_of("shot 1", clips["shot 1"], said).told == 4
    said["crops"][0] |= {"a1": "defective"}
    assert subject_of("shot 1", clips["shot 1"], said).told == 4


def test_a_place_seen_too_seldom_is_neither_cashew_nor_ghost() -> None:
    clips = five()
    clips["shot 1"]["spans"]["whole"] = seen(6, 8)
    subject = subject_of("shot 1", clips["shot 1"], reading())
    assert (subject.kept, subject.ghosts) == (0, 0)


def test_the_command_prints_the_hash_of_the_reading_it_used(tmp_path: Path) -> None:
    (tmp_path / "figures.json").write_text(json.dumps(five()), encoding="utf-8")
    written = json.dumps(reading(), indent=3).encode() + b"\n\n"
    said = tmp_path / "said.json"
    said.write_bytes(written)
    command = ["-m", "kickout_lane_jobs.probe", "decide", str(tmp_path), str(said)]
    run = subprocess.run(
        [sys.executable, *command],
        env={"PYTHONPATH": "jobs/src"},
        capture_output=True,
        check=True,
        text=True,
    )
    first, *answered = run.stdout.splitlines()
    assert first == f"reading {hashlib.sha256(written).hexdigest()}"
    assert [line.split(" (")[0] for line in answered] == [
        "the classical locator: stays",
        "live mode aims at: cashews",
        "our noise ranges: they fit",
    ]


def test_a_refused_shot_answers_nothing_whatever_the_others_say() -> None:
    for name, silent in (
        ("shot 1", [0, 1, 2]),
        ("shot 2", [2]),
        ("shot 3", [2]),
        ("shot 4", [1]),
        ("shot 5", [0, 1]),
    ):
        for refused in ({"refused": "hdr"}, None):
            clips = five()
            if refused:
                clips[name] = refused
            else:
                del clips[name]
            said = answers(clips, reading())
            assert [i for i, word in enumerate(said) if word == "not shown"] == silent


def test_more_cashews_than_lie_there_is_a_slip_of_the_reader() -> None:
    with pytest.raises(SystemExit, match="more cashews"):
        decided(five(7), reading(7))


def test_each_kind_is_read_in_its_own_shot() -> None:
    phone = {"dim": 0.4, "blur": 0.5, "noise": 6.0, "shake": 8.0}
    clips = five()
    assert noise_of_phone(clips) == phone
    clips["shot 2"]["shake"] = 9.0
    assert noise_of_phone(clips) == phone


def test_the_blur_is_freed_from_the_light() -> None:
    clips = five()
    clips["shot 3"] |= {"brightness": 200, "gate_sharpness": 800}
    phone = noise_of_phone(clips)
    assert phone is not None
    assert phone["blur"] == pytest.approx(0.5)
