import cv2
import numpy as np
from kickout_lane_jobs.dataset.images import Image

WIDTH, HEIGHT = 600, 400
GREEN = (40, 200, 40)


def scene(boxes: list[tuple[int, int, int, int]], seed: int = 0) -> Image:
    noise = np.random.default_rng(seed).integers(92, 108, (HEIGHT, WIDTH, 1))
    picture = np.repeat(noise, 3, axis=2).astype(np.uint8)
    for x, y, w, h in boxes:
        cv2.rectangle(picture, (x, y), (x + w - 1, y + h - 1), GREEN, -1)
    return picture


def jpeg(picture: Image) -> bytes:
    ok, encoded = cv2.imencode(".jpg", picture, [cv2.IMWRITE_JPEG_QUALITY, 95])
    assert ok
    return bytes(encoded.tobytes())


def png(mask: Image) -> bytes:
    ok, encoded = cv2.imencode(".png", mask)
    assert ok
    return bytes(encoded.tobytes())


def mask_of(boxes: list[tuple[int, int, int, int]], value: int = 1) -> Image:
    mask = np.zeros((HEIGHT, WIDTH), dtype=np.uint8)
    for x, y, w, h in boxes:
        mask[y : y + h, x : x + w] = value
    return mask


FOUR = [(40, 40, 120, 60), (300, 40, 120, 60), (40, 250, 120, 60), (300, 250, 120, 60)]
