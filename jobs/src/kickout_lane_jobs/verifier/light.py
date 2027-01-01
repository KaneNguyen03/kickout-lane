import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Mask, Pixels

CELLS = 28
FINE = 112
NUMBERS = 5
ROUND = 5


def light_map(
    pixels: Pixels, own: Mask | None = None, whole_numbers: bool = False
) -> NDArray[np.float32]:
    lab = cv2.cvtColor(pixels, cv2.COLOR_RGB2LAB)
    if not whole_numbers:
        lab = lab.astype(np.float32)
    fine = cv2.resize(lab, (FINE, FINE), interpolation=cv2.INTER_AREA)
    light = fine[..., 0].astype(np.float32)
    step = FINE // CELLS
    blocks = light.reshape(CELLS, step, CELLS, step)
    coarse = cv2.resize(fine, (CELLS, CELLS), interpolation=cv2.INTER_AREA)
    colour = coarse.astype(np.float32)
    within = np.ones((CELLS, CELLS), dtype=np.bool_) if own is None else own
    middle = np.median(colour[within], axis=0)
    around = cv2.blur(colour[..., 0], (ROUND, ROUND), borderType=cv2.BORDER_REFLECT)
    return np.dstack(
        [
            colour - middle,
            blocks.std(axis=(1, 3)),
            colour[..., 0] - around,
        ]
    ).astype(np.float32)
