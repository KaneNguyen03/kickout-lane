import numpy as np
from kickout_lane_jobs.export.bits import CATEGORIES, packed, set_beside
from kickout_lane_jobs.export.drawn import PICTURES, Drawn, pixels_of


def test_a_drawn_picture_is_the_formulas_to_the_byte() -> None:
    pixels = pixels_of(Drawn(3, 2, 5))
    assert pixels.shape == (2, 3, 3)
    across, down, channel, seed = 2, 1, 1, 5
    bits = 2**32
    mixed = (
        across * 2654435761
        + down * 1597334677
        + channel * 3812015801
        + seed * 958282693
    ) % bits
    mixed ^= mixed >> 15
    mixed = mixed * 2246822519 % bits
    mixed ^= mixed >> 13
    slope = across * (3 + seed % 5) + down * (2 + seed % 3) + channel * 40
    whole = (slope % 256 * 3 + mixed % 256) >> 2
    assert pixels[down, across, channel] == whole >> 3


def test_the_drawn_pictures_are_dark_bright_plain_and_neither() -> None:
    for drawn in PICTURES[:4]:
        pixels = pixels_of(drawn)
        assert {
            0: pixels.max() > 200 and pixels.min() < 50,
            1: pixels.max() < 32,
            2: pixels.min() > 223,
            3: len(np.unique(pixels.reshape(-1, 3), axis=0)) == 1,
        }[drawn.seed % 4]


def test_one_other_bit_is_counted_and_measured() -> None:
    cells = np.ones(8, dtype=np.float32)
    other = cells.copy()
    other[3] = np.nextafter(np.float32(1), np.float32(2))

    def told(values: np.ndarray, score: float) -> dict[str, object]:
        return {
            "processor": "drawn",
            "colours": "same",
            "pictures": {
                "one": {
                    "cells": packed(values),
                    "heat": {name: packed(cells) for name in CATEGORIES},
                    "told": {name: [0, score, 1.0, None] for name in CATEGORIES},
                }
            },
        }

    found = set_beside(told(cells, 1.0), told(other, 1.0001))
    assert found["cells with other bits"] == [1, 8]
    assert 0 < found["cells, most"] < 1e-6
    assert found["distances with other bits"] == [0, 24]
    assert found["readings told otherwise"] == 3
    assert found["same colours"]
