import json
from pathlib import Path

import cv2
import numpy as np
import pytest
from kickout_lane_jobs.dataset.boxes import Box
from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.probe import sample
from kickout_lane_jobs.probe.measures import (
    LONG_SIDE,
    laplacian_variance,
    movement,
    noise_of,
    shake_of,
    working_size,
)
from kickout_lane_jobs.probe.places import SLOTS, boxes_on, chosen, linked

GRAIN = np.zeros((720, 1280, 1), np.float32)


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


def test_the_grain_of_the_sample_is_new_in_every_frame() -> None:
    random = np.random.default_rng(5)
    first, second = (
        np.fft.rfft2(sample.fresh_grain(random, 4)[..., 0]) for _ in range(2)
    )
    alike = np.fft.irfft2(first * np.conj(second)) / (4 * 4 * 720 * 1280)
    assert np.abs(alike).max() < 0.01


def test_the_sample_is_made_of_pictures_of_the_pack() -> None:
    pack = json.loads(Path("data/pack/pack.json").read_text(encoding="utf-8"))
    files = {item["file"]: item["label"] for item in pack}
    assert [files[f"cashew/{name}.jpg"] for name in sample.WHOLE] == ["normal"] * 3
    assert [files[f"cashew/{name}.jpg"] for name in sample.SPOILED] == ["anomaly"] * 3
