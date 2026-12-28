import numpy as np
from kickout_lane_jobs.dataset.duplicates import (
    DETAIL_FLOOR,
    centred,
    cosine_pairs,
    detail_vector,
)
from kickout_lane_jobs.dataset.images import Image
from scenes import FOUR, HEIGHT, WIDTH, scene


def shot(marks: int, light: int, session: int) -> Image:
    picture = scene(FOUR, seed=session).astype(np.int64)
    rows, columns = np.mgrid[0:HEIGHT, 0:WIDTH]
    slope = np.random.default_rng(1000 + light)
    turn = slope.uniform(0, 2 * np.pi)
    ramp = (np.cos(turn) * columns + np.sin(turn) * rows) / WIDTH * 60
    picture += ramp.astype(np.int64)[..., None]
    specks = np.random.default_rng(marks).integers(0, (HEIGHT - 9, WIDTH - 9), (30, 2))
    for y, x in specks:
        picture[y : y + 9, x : x + 9] -= 60
    return np.clip(picture, 0, 255).astype(np.uint8)


def detail_pairs(pictures: list[Image]) -> dict[tuple[str, str], float]:
    names = [f"capsules/normal/{n:03d}" for n in range(len(pictures))]
    vectors = np.stack([detail_vector(picture) for picture in pictures])
    categories = ["capsules"] * len(pictures)
    found = cosine_pairs(names, categories, centred(categories, vectors), -1.0)
    return {(first, second): value for first, second, value in found}


def test_two_shots_of_one_scene_meet_under_another_light() -> None:
    pictures = [shot(marks=0, light=0, session=0), shot(marks=0, light=1, session=1)]
    pictures += [shot(marks=n, light=n % 2, session=n) for n in range(2, 14)]

    pairs = detail_pairs(pictures)
    same = pairs.pop(("capsules/normal/000", "capsules/normal/001"))

    assert same >= DETAIL_FLOOR
    assert max(pairs.values()) < DETAIL_FLOOR


def test_reads_a_picture_two_hundred_pixels_wide() -> None:
    vector = detail_vector(shot(marks=0, light=0, session=0))

    assert vector.shape == (200 * round(200 * HEIGHT / WIDTH),)
    assert abs(float(vector.mean())) < 1.0
