import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import pytest
from kickout_lane_jobs.dataset.boxes import Box
from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.probe import sample
from kickout_lane_jobs.probe.decide import decided, noise_of_phone
from kickout_lane_jobs.probe.measures import (
    LONG_SIDE,
    laplacian_variance,
    movement,
    noise_of,
    shake_of,
    working_size,
)
from kickout_lane_jobs.probe.places import SLOTS, boxes_on, chosen, linked

GRAIN = np.zeros((960, 1520, 1), np.float32)


def still(ground: sample.Canvas) -> Image:
    ready = np.clip(ground, 0, 255).astype(np.uint8)
    return sample.through(ready, GRAIN, 0.0, (0.0, 0.0, 1.0))


def test_the_frames_are_chosen_by_the_clock_alone() -> None:
    times = tuple(index / 30 for index in range(451))
    frames = chosen(times, 1, 13)
    assert frames == [45 + 30 * slot for slot in range(SLOTS)]
    half = tuple(times[::2])
    assert [half[index] for index in chosen(half, 1, 13)] == pytest.approx(
        [times[index] for index in frames], abs=1 / 15
    )


def test_boxes_that_come_back_are_one_place() -> None:
    cashew: Box = (100, 100, 100, 60)
    drifted: Box = (120, 110, 100, 60)
    beside: Box = (400, 100, 100, 60)
    still_there = [(0.0, 0.0)] * 3
    found = [[cashew, beside], [drifted], [beside, (125, 112, 100, 60)]]
    places = linked(found, still_there)
    assert [sorted(place.boxes) for place in places] == [[0, 1, 2], [0, 2]]
    assert places[0].boxes[1] == drifted


def test_two_boxes_in_one_frame_are_two_places() -> None:
    one: Box = (100, 100, 100, 60)
    near: Box = (110, 100, 100, 60)
    assert len(linked([[one], [one, near]], [(0.0, 0.0)] * 2)) == 2


def test_a_box_of_another_size_or_further_off_is_another_place() -> None:
    cashew: Box = (100, 100, 100, 60)
    still_there = [(0.0, 0.0)] * 2
    for box, places in (
        ((180, 100, 100, 60), 1),
        ((181, 100, 100, 60), 2),
        ((100, 100, 200, 90), 1),
        ((60, 90, 200, 95), 2),
    ):
        assert len(linked([[cashew], [box]], still_there)) == places


def test_a_place_follows_the_hand_that_holds_the_phone() -> None:
    drift = [(0.0, 0.0), (90.0, -60.0), (200.0, 10.0)]
    boxes: list[list[Box]] = [
        [(500 + int(dx), 300 + int(dy), 60, 60)] for dx, dy in drift
    ]
    assert len(linked(boxes, drift)) == 1
    assert len(linked(boxes, [(0.0, 0.0)] * 3)) == 3


def test_an_ideal_desk_a_sheet_and_the_card_give_every_cashew_one_box() -> None:
    for ground, things in (
        (sample.six_on(sample.DESKS["ideal"]()), 6),
        (sample.card(), 6),
        (sample.in_a_row(sample.plain(sample.PAPER), sample.WHOLE), 3),
        (sample.plain(sample.PAPER), 0),
    ):
        assert len(boxes_on(still(ground))) == things


def test_the_card_printed_in_grey_is_found_too() -> None:
    grey = cv2.cvtColor(still(sample.card()), cv2.COLOR_BGR2GRAY)
    assert len(boxes_on(np.repeat(grey[..., None], 3, axis=2))) == 6


def test_a_patterned_desk_does_not_pass_for_a_plain_one() -> None:
    boxes = boxes_on(still(sample.six_on(sample.DESKS["hopeless"]())))
    cashews = [box for box in boxes if abs(box[2] - sample.CASHEW) < 12]
    assert len(cashews) <= 3
    assert len(boxes) > 3


def test_a_box_that_touches_the_edge_is_left_out() -> None:
    ground = sample.plain((52, 54, 58))
    sample.lay(ground, sample.WHOLE[0], (20, 300))
    sample.lay(ground, sample.WHOLE[1], (600, 300))
    assert len(boxes_on(still(ground))) == 1


def test_a_large_picture_is_shrunk_and_a_small_one_is_not_blown_up() -> None:
    tall = np.zeros((3840, 2160, 3), np.uint8)
    assert working_size(tall).shape == (LONG_SIDE, 720, 3)
    assert working_size(tall[:640, :360]).shape == (640, 360, 3)


def test_the_measures_say_what_was_done_to_a_picture() -> None:
    grey = cv2.cvtColor(still(sample.wood()), cv2.COLOR_BGR2GRAY).astype(np.uint8)
    blurred = np.asarray(cv2.GaussianBlur(grey, (0, 0), 3), np.uint8)
    assert laplacian_variance(blurred) < laplacian_variance(grey) / 2
    speckle = np.random.default_rng(0).normal(0, 6, grey.shape)
    noisy = np.clip(blurred + speckle, 0, 255).astype(np.uint8)
    assert noise_of(noisy) == pytest.approx(6, abs=0.8)
    shift = np.array([[1, 0, 12], [0, 1, -8]], np.float32)
    moved = np.asarray(cv2.warpAffine(noisy, shift, grey.shape[::-1]), np.uint8)
    assert movement(noisy, moved) == pytest.approx((12, -8), abs=2)


def test_shake_is_what_is_left_of_a_smooth_path() -> None:
    clock = np.arange(120)
    jerk = 10 * np.sin(clock)
    path = np.stack([7.0 * clock + jerk, jerk], axis=1)
    assert shake_of(path) == pytest.approx(10 / np.sqrt(2), rel=0.1)
    straight = np.stack([7.0 * clock, 0.0 * clock], axis=1)
    assert shake_of(straight) == pytest.approx(0, abs=1e-6)


def seen(
    count: int, frames: int = 12, width: float = 115, threshold: int = 60
) -> dict[str, Any]:
    places = [
        {"number": number, "seen": frames, "width": width}
        for number in range(1, count + 1)
    ]
    return {"frames": [{"threshold": threshold}] * SLOTS, "places": places}


def shot(count: int, **figures: float) -> dict[str, Any]:
    crops = {f"c{number}": ["", number] for number in range(1, count + 1)}
    return {"spans": {"whole": seen(count)}, "crops": crops, **figures}


def rows(count: int) -> dict[str, str]:
    return {
        str(number): "whole" if number <= count / 2 else "defective"
        for number in range(1, count + 1)
    }


def five() -> dict[str, Any]:
    sheet = {"empty": seen(0), "laid": seen(3)}
    crops = {f"c{number}": ["", number] for number in range(1, 4)}
    return {
        "shot 1": shot(6, brightness=100, gate_sharpness=400),
        "shot 2": shot(6, brightness=40, gate_sharpness=60, noise=6.0),
        "shot 3": shot(6, brightness=100, gate_sharpness=200, shake=8.0),
        "shot 4": shot(6),
        "shot 5": {"spans": sheet, "crops": crops},
    }


def reading() -> dict[str, Any]:
    said = {"shot 1": rows(6), "shot 4": rows(6), "shot 5": rows(3)}
    names = {f"c{number}": word for number, word in rows(6).items()}
    return {"rows": said, "readers": [dict(names), dict(names)]}


def answers(clips: dict[str, Any], said: dict[str, Any]) -> list[str]:
    return [answer.answer for answer in decided(clips, said).values()]


def test_figures_and_readers_become_the_three_answers() -> None:
    said = reading()
    said["readers"] = [
        {f"c{number}": rows(6)[str(number)] for number in range(1, 7)} for _ in "ab"
    ]
    clips = five()
    del clips["shot 5"]["crops"]["c2"], clips["shot 5"]["crops"]["c3"]
    clips["shot 5"]["crops"] |= {"d2": ["", 2], "d3": ["", 3]}
    for reader in said["readers"]:
        reader |= {"d2": "defective", "d3": "defective"}
    assert answers(clips, said) == ["stays", "cashews", "they fit"]
    said["rows"]["shot 1"]["6"] = "nothing"
    assert answers(clips, said) == ["stays, on a sheet of paper", "cashews", "they fit"]
    clips["shot 5"]["spans"]["empty"] = seen(1, frames=3, threshold=31)
    assert answers(clips, said)[:2] == ["not shown", "not shown"]
    clips["shot 5"]["spans"]["empty"] = seen(1, frames=3, threshold=30)
    assert answers(clips, said)[0] == "stays, on a sheet of paper"


def test_a_place_seen_too_seldom_is_no_cashew() -> None:
    clips, said = five(), reading()
    clips["shot 1"]["spans"]["whole"]["places"][0]["seen"] = 8
    clips["shot 5"]["spans"]["laid"]["places"][0]["seen"] = 8
    assert answers(clips, said)[0] == "not shown"


def test_the_worse_reader_counts() -> None:
    clips, said = five(), reading()
    clips["shot 5"] = {"spans": {"empty": seen(0), "laid": seen(0)}, "crops": {}}
    said["readers"][1] |= {"c5": "whole", "c6": "whole"}
    assert answers(clips, said)[1] == "not shown"
    said["readers"][1] = {}
    assert answers(clips, said)[1] == "neither, until entry 26"


def test_a_missing_shot_answers_nothing() -> None:
    for name in ("shot 1", "shot 4", "shot 5"):
        clips = five()
        clips[name] = {"refused": "hdr"}
        assert answers(clips, reading())[1] == "not shown"
    assert noise_of_phone({}) is None
    clips = five()
    del clips["shot 2"]
    assert answers(clips, reading())[2] == "not shown"


def test_more_cashews_than_lie_there_is_a_slip_of_the_reader() -> None:
    clips, said = five(), reading()
    clips["shot 1"]["spans"]["whole"] = seen(7)
    said["rows"]["shot 1"]["7"] = "whole"
    with pytest.raises(SystemExit, match="more cashews"):
        decided(clips, said)


def test_the_phone_beside_our_levels() -> None:
    phone = noise_of_phone(json.loads(json.dumps(five())))
    assert phone == {"dim": 0.4, "blur": 0.5, "noise": 6.0, "shake": 8.0}


def test_the_sample_is_made_of_pictures_of_the_pack() -> None:
    pack = json.loads(Path("data/pack/pack.json").read_text(encoding="utf-8"))
    files = {item["file"]: item["label"] for item in pack}
    assert [files[f"cashew/{name}.jpg"] for name in sample.WHOLE] == ["normal"] * 3
    assert [files[f"cashew/{name}.jpg"] for name in sample.SPOILED] == ["anomaly"] * 3
