from dataclasses import dataclass

import numpy as np

from kickout_lane_jobs.verifier.crops import CHANNELS, Pixels

WHOLE, DARK, BRIGHT, PLAIN = range(4)


@dataclass(frozen=True)
class Drawn:
    width: int
    height: int
    seed: int

    @property
    def name(self) -> str:
        return f"{self.width} by {self.height}, {self.seed}"


SIZES = (
    (227, 227),
    (343, 201),
    (558, 301),
    (301, 558),
    (224, 224),
    (336, 448),
    (115, 80),
    (64, 64),
    (112, 300),
    (300, 111),
    (113, 112),
    (28, 28),
    (20, 75),
    (5, 9),
    (1, 40),
    (40, 1),
)
PICTURES = tuple(
    Drawn(width, height, 4 * i + kind)
    for i, (width, height) in enumerate(SIZES)
    for kind in (WHOLE, DARK, BRIGHT, PLAIN)
)


def pixels_of(drawn: Drawn) -> Pixels:
    down, across, channel = np.meshgrid(
        np.arange(drawn.height, dtype=np.uint32),
        np.arange(drawn.width, dtype=np.uint32),
        np.arange(CHANNELS, dtype=np.uint32),
        indexing="ij",
    )
    seed = np.uint32(drawn.seed)
    mixed = (
        across * np.uint32(2654435761)
        + down * np.uint32(1597334677)
        + channel * np.uint32(3812015801)
        + np.full_like(down, seed) * np.uint32(958282693)
    )
    mixed ^= mixed >> np.uint32(15)
    mixed *= np.uint32(2246822519)
    mixed ^= mixed >> np.uint32(13)
    slope = across * (3 + seed % 5) + down * (2 + seed % 3) + channel * 40
    whole = (slope % 256 * 3 + mixed % 256) >> 2
    kind = drawn.seed % 4
    if kind == DARK:
        whole = whole >> 3
    elif kind == BRIGHT:
        whole = 255 - (whole >> 3)
    elif kind == PLAIN:
        whole = np.broadcast_to(whole[:1, :1], whole.shape)
    return np.asarray(whole, dtype=np.uint8)
