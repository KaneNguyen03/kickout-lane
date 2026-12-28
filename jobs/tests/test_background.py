import numpy as np
from kickout_lane_jobs.dataset.background import (
    auroc,
    cloth,
    frame_mask,
    pins_up,
    probe,
    ridge_fit,
)

rng = np.random.default_rng(11)
names = [f"capsules/x/{n:03d}" for n in range(200)]
labels = np.array([n < 100 for n in range(200)])


def test_auroc_counts_ties_as_half() -> None:
    assert (
        auroc(np.array([1.0, 2.0, 3.0, 4.0]), np.array([False, False, True, True]))
        == 1.0
    )
    assert auroc(np.array([1.0, 1.0]), np.array([False, True])) == 0.5


def test_the_probe_finds_a_planted_difference_in_the_cloth() -> None:
    numbers = rng.normal(40, 5, (200, 5))
    numbers[:100, 0] += 8
    assert probe(numbers, labels, names) > 0.85


def test_the_probe_finds_nothing_where_there_is_nothing() -> None:
    numbers = rng.normal(40, 5, (200, 5))
    assert 0.38 < probe(numbers, labels, names) < 0.62


def test_reads_the_cloth_outside_every_part() -> None:
    half = np.full((300, 400, 3), 50, dtype=np.uint8)
    half[100:200, 150:250] = 220
    half[:6, :6] = 51
    numbers = cloth(half, [[300, 200, 200, 200]])

    assert numbers["median"] == [50, 50, 50]
    assert numbers["spread"] <= 1
    assert numbers["pixels"] == int(
        frame_mask(300, 400, [[300, 200, 200, 200]], 2).sum()
    )


def test_keeps_the_frame_off_a_part_that_reaches_the_edge() -> None:
    mask = frame_mask(300, 400, [[0, 0, 200, 600]], 2)
    assert not mask[:, :100].any()
    assert mask[:, 300:].any()


def board(pins_above: bool) -> np.ndarray:
    half = np.full((400, 400, 3), 60, dtype=np.uint8)
    half[150:250, 100:300] = (200, 120, 40)
    rows = slice(100, 145) if pins_above else slice(255, 300)
    for x in range(170, 230, 12):
        half[rows, x : x + 4] = 230
    return half


def test_tells_which_way_the_board_lies() -> None:
    assert pins_up(board(True), [200, 300, 400, 200])[0]
    assert not pins_up(board(False), [200, 300, 400, 200])[0]


def test_the_fit_weighs_the_two_labels_alike_however_many_pictures_each_has() -> None:
    design = np.c_[rng.normal(0, 1, (40, 2)), np.ones(40)]
    marked = np.arange(40) < 10
    design[marked, 0] += 1.5
    normal = ~marked
    once = ridge_fit(design, marked)
    thrice = ridge_fit(
        np.r_[design, design[normal], design[normal]],
        np.r_[marked, marked[normal], marked[normal]],
    )

    assert np.allclose(once, thrice, rtol=0.05, atol=0.01)
