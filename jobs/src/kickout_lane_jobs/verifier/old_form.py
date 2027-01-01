import json
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import decode
from kickout_lane_jobs.verifier.crops import Mask, Pixels
from kickout_lane_jobs.verifier.light import CELLS, light_map

HEIGHT = 0.85 * 720
TILTS = (-4.5, -2.0, 0.0, 2.0, 4.5)
ADDED = 2.0
EVERYWHERE: Mask = np.ones((CELLS, CELLS), dtype=np.bool_)


def tilted(picture: Pixels, boxes: list[list[int]], degrees: float) -> Iterator[Pixels]:
    height, width = picture.shape[:2]
    scale = HEIGHT / height
    size = (round(width * scale), round(HEIGHT))
    small = cv2.resize(picture, size, interpolation=cv2.INTER_AREA)
    middle = (size[0] / 2, size[1] / 2)
    turn = cv2.getRotationMatrix2D(middle, degrees, 1.0)
    shown = cv2.warpAffine(
        small, turn, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE
    )
    for x, y, w, h in boxes:
        corners = np.array(
            [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]],
            dtype=np.float64,
        ) * [scale, scale, 1]
        at = corners @ turn.T
        left, top = np.maximum(np.floor(at.min(axis=0)), 0).astype(int)
        right, bottom = np.ceil(at.max(axis=0)).astype(int)
        yield np.asarray(shown[top:bottom, left:right], dtype=np.uint8)


@dataclass(frozen=True)
class Plain:
    mean: NDArray[np.float32]
    spread: NDArray[np.float32]


def learned_plain(
    folder: Path, category: str, left_out: frozenset[str] = frozenset()
) -> Plain:
    listed: list[dict[str, Any]] = json.loads(
        (folder / "calibration.json").read_text(encoding="utf-8")
    )
    maps = []
    for item in listed:
        if item["category"] != category or item["label"] != "normal":
            continue
        if item["id"] in left_out:
            continue
        picture = decode((folder / item["file"]).read_bytes())
        if picture is None:
            raise ValueError(f"{item['id']} cannot be decoded")
        rgb = np.asarray(picture[..., ::-1], dtype=np.uint8).copy()
        boxes = [part["box"] for part in item["parts"]]
        for degrees in TILTS:
            maps += [light_map(cutout) for cutout in tilted(rgb, boxes, degrees)]
    every = np.stack(maps)
    return Plain(every.mean(axis=0), every.std(axis=0))


def blurred(heat: NDArray[np.float32]) -> NDArray[np.float32]:
    return np.asarray(cv2.GaussianBlur(heat, (0, 0), 1.0), dtype=np.float32)


def by_the_recipe(plain: Plain, cutout: Pixels) -> NDArray[np.float32]:
    spread = blurred(plain.spread) + ADDED
    away = np.abs(light_map(cutout) - plain.mean) / spread
    return blurred(np.asarray(away.mean(axis=2), dtype=np.float32))


def plainest(plain: Plain, cutout: Pixels) -> NDArray[np.float32]:
    away = (light_map(cutout) - plain.mean) / np.maximum(plain.spread, 1e-3)
    return np.asarray(np.sqrt((away**2).mean(axis=2)), dtype=np.float32)


SPOT = 5


def spot(cutout: Pixels, sign: int) -> tuple[int, float]:
    grey = cv2.cvtColor(cutout, cv2.COLOR_RGB2GRAY).astype(np.float32)
    even = sign * cv2.blur(grey, (SPOT, SPOT), borderType=cv2.BORDER_REPLICATE)
    height, width = even.shape
    row, column = divmod(int(even.argmax()), width)
    cell = row * CELLS // height * CELLS + column * CELLS // width
    return cell, float(even.max())
