import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Mask, Pixels

CELLS = 28
FINE = 112
NUMBERS = 5
ROUND = 5


def light_map(pixels: Pixels, own: Mask | None = None) -> NDArray[np.float32]:
    lab = cv2.cvtColor(pixels, cv2.COLOR_RGB2LAB).astype(np.float32)
    fine = cv2.resize(lab, (FINE, FINE), interpolation=cv2.INTER_AREA)
    step = FINE // CELLS
    blocks = fine[..., 0].reshape(CELLS, step, CELLS, step)
    colour = cv2.resize(fine, (CELLS, CELLS), interpolation=cv2.INTER_AREA)
    within = np.ones((CELLS, CELLS), dtype=np.bool_) if own is None else own
    middle = np.median(colour[within], axis=0) if within.any() else 0.0
    around = cv2.blur(colour[..., 0], (ROUND, ROUND), borderType=cv2.BORDER_REFLECT)
    return np.dstack(
        [colour - middle, blocks.std(axis=(1, 3)), colour[..., 0] - around]
    ).astype(np.float32)


def light_on(grid: int, light: NDArray[np.float32]) -> NDArray[np.float32]:
    step = CELLS // grid
    blocks = light.reshape(grid, step, grid, step, NUMBERS).mean(axis=(1, 3))
    return np.asarray(blocks.reshape(-1, NUMBERS), dtype=np.float32)
