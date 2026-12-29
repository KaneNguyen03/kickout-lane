import math
from collections.abc import Callable
from pathlib import Path

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.boxes import SETTINGS, find_parts
from kickout_lane_jobs.dataset.images import Image, decode
from kickout_lane_jobs.probe.measures import resized

PACK = Path("data/pack/cashew")
WHOLE = ("normal-016", "normal-060", "normal-074")
SPOILED = ("anomaly-012", "anomaly-026", "anomaly-032")
WIDTH, HEIGHT = 1280, 720
EDGE = 120
CASHEW = 115
RATE = 21
SECONDS = {"1": 8.2, "2": 8.2, "3": 8.2, "4": 6.2, "5": 12.2}
STEADY = (0.0, 1.0, 1.0)
HELD = {"2": (0.0, 1.0, 0.42), "3": (90.0, 7.0, 1.0)}
LAID_AT = 6.0
PAPER = (236, 238, 240)
Colour = tuple[int, int, int]
Canvas = NDArray[np.float32]


def picture(name: str) -> Image:
    image = decode((PACK / f"{name}.jpg").read_bytes())
    if image is None:
        raise ValueError(f"{name} is no picture")
    return image


def field(seed: int, across: int, down: int) -> Canvas:
    coarse = np.random.default_rng(seed).normal(0, 1, (down, across))
    size = (WIDTH + 2 * EDGE, HEIGHT + 2 * EDGE)
    return cv2.resize(coarse, size, interpolation=cv2.INTER_CUBIC).astype(np.float32)


def plain(colour: Colour) -> Canvas:
    grain = field(1, 700, 400)[..., None] * 1.5
    return np.asarray(np.array(colour, np.float32) + grain, np.float32)


def wood() -> Canvas:
    grain = field(2, 5, 160)[..., None] * 14 + field(3, 4, 3)[..., None] * 10
    return np.asarray(np.array((128, 172, 206), np.float32) + grain, np.float32)


def patterned() -> Canvas:
    spots = field(4, 26, 17) > 0.45
    cloth = plain((70, 90, 150))
    cloth[spots] = (60, 190, 235)
    return cloth


DESKS: dict[str, Callable[[], Canvas]] = {
    "ideal": lambda: plain((52, 54, 58)),
    "middling": wood,
    "hopeless": patterned,
}


def lay(ground: Canvas, name: str, middle: tuple[int, int]) -> None:
    image = picture(name)
    parts, labels = find_parts(image, SETTINGS["cashew"])
    x, y, w, h = parts[0].box
    mask = np.repeat(np.repeat(labels == 1, 2, axis=0), 2, axis=1)
    size = (CASHEW, round(CASHEW * h / w))
    part = resized(image[y : y + h, x : x + w], size).astype(np.float32)
    cover = mask[y : y + h, x : x + w].astype(np.float32)
    alpha = cv2.resize(cover, size, interpolation=cv2.INTER_AREA)
    for shift, layer in ((8, None), (0, part)):
        left = EDGE + middle[0] - size[0] // 2 + shift
        top = EDGE + middle[1] - size[1] // 2 + shift
        under = ground[top : top + size[1], left : left + size[0]]
        if layer is None:
            soft = cv2.GaussianBlur(alpha, (0, 0), 5)[..., None] * 0.5
            under *= 1 - soft
        else:
            under += (layer - under) * alpha[..., None]


def six_on(ground: Canvas) -> Canvas:
    for row, names in enumerate((WHOLE, SPOILED)):
        for column, name in enumerate(names):
            lay(ground, name, (WIDTH * (column + 1) // 4, HEIGHT * (row + 1) // 3))
    return ground


def in_a_row(ground: Canvas, names: tuple[str, ...]) -> Canvas:
    for column, name in enumerate(names):
        lay(ground, name, (WIDTH * (column + 1) // 4, HEIGHT // 2))
    return ground


def card() -> Canvas:
    size = (WIDTH // 3 + 1, HEIGHT // 2)
    rows = []
    for names in (WHOLE, SPOILED):
        cut = [picture(name) for name in names]
        kept = [round(image.shape[1] * size[1] / size[0]) for image in cut]
        tops = [
            (image.shape[0] - high) // 2 for image, high in zip(cut, kept, strict=True)
        ]
        rows.append(
            np.hstack(
                [
                    resized(image[top : top + high], size)
                    for image, top, high in zip(cut, tops, kept, strict=True)
                ]
            )
        )
    field_of_six = np.vstack(rows)[:, :WIDTH].astype(np.float32)
    ground = plain(PAPER)
    ground[EDGE : EDGE + HEIGHT, EDGE : EDGE + WIDTH] = field_of_six
    return ground


def through(
    ground: Image, grain: Canvas, seconds: float, held: tuple[float, float, float]
) -> Image:
    reach, shake, light = held

    def at(moment: float) -> Image:
        sway = [math.sin(moment * f + p) for f, p in ((9, 0), (23, 1), (11, 2))]
        across = reach * math.sin(1.6 * moment) + shake * (sway[0] + sway[1])
        down = shake * (sway[2] + sway[1])
        shift = np.array([[1, 0, across - EDGE], [0, 1, down - EDGE]], np.float32)
        return np.asarray(cv2.warpAffine(ground, shift, (WIDTH, HEIGHT)), np.uint8)

    frame = at(seconds)
    if reach:
        frame = np.asarray(
            cv2.addWeighted(frame, 0.5, at(seconds + 0.5 / RATE), 0.5, 0), np.uint8
        )
    start = int(seconds * 1000) % EDGE
    fresh = grain[start : start + HEIGHT, start : start + WIDTH]
    lit = frame.astype(np.float32) * light + fresh
    return np.clip(lit, 0, 255).astype(np.uint8)


def make(desk: str, folder: Path) -> list[Path]:
    folder.mkdir(parents=True, exist_ok=True)
    sheet = patterned if desk == "hopeless" else lambda: plain(PAPER)
    grounds = {
        "1": six_on(DESKS[desk]()),
        "4": card(),
        "empty": sheet(),
        "laid": in_a_row(sheet(), (WHOLE[0], *SPOILED[:2])),
    }
    ready = {
        name: np.clip(ground, 0, 255).astype(np.uint8)
        for name, ground in grounds.items()
    }
    grain = np.random.default_rng(5).normal(0, 1, (*ready["1"].shape[:2], 1))
    made = []
    for shot, seconds in SECONDS.items():
        path = folder / f"{shot}.mp4"
        fourcc = cv2.VideoWriter.fourcc(*"mp4v")
        writer = cv2.VideoWriter(
            str(path), cv2.CAP_FFMPEG, fourcc, RATE, (WIDTH, HEIGHT)
        )
        noise = (grain * (4 if shot == "2" else 1.5)).astype(np.float32)
        for index in range(math.ceil(seconds * RATE)):
            now = index / RATE
            laid = "laid" if now > LAID_AT else "empty"
            ground = ready[{"2": "1", "3": "1", "5": laid}.get(shot, shot)]
            writer.write(through(ground, noise, now, HELD.get(shot, STEADY)))
        writer.release()
        made.append(path)
    return made
