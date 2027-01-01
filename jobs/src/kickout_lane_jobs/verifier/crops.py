import json
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

Pixels = NDArray[np.uint8]
Mask = NDArray[np.bool_]
CHANNELS = 3


@dataclass(frozen=True)
class Crop:
    about: dict[str, Any]
    pixels: Pixels

    @property
    def size(self) -> tuple[int, int]:
        height, width = self.pixels.shape[:2]
        return width, height


def crops_in(prefix: Path) -> Iterator[Crop]:
    index = prefix.with_suffix(".jsonl")
    sheaf = np.memmap(prefix.with_suffix(".bin"), dtype=np.uint8, mode="r")
    at = 0
    with index.open(encoding="utf-8") as lines:
        for line in lines:
            about = json.loads(line)
            width, height = about["size"]
            end = at + width * height * CHANNELS
            pixels = np.array(sheaf[at:end]).reshape(height, width, CHANNELS)
            yield Crop(about, pixels)
            at = end
    if at != sheaf.size:
        raise ValueError(f"{prefix} holds {sheaf.size} bytes and names {at}")


def inside(box: list[float], size: tuple[int, int], cells: int) -> Mask:
    x, y, w, h = box
    across = (np.arange(cells) + 0.5) * size[0] / cells
    down = (np.arange(cells) + 0.5) * size[1] / cells
    columns = (across >= x) & (across < x + w)
    rows = (down >= y) & (down < y + h)
    return np.asarray(rows[:, None] & columns[None, :], dtype=np.bool_)


def cells_of(crop: Crop, cells: int) -> tuple[Mask, Mask]:
    own = inside(crop.about["box"], crop.size, cells)
    others = np.zeros((cells, cells), dtype=np.bool_)
    for box in crop.about["others"]:
        others |= inside(box, crop.size, cells)
    counted = own | ~others
    return np.asarray(own, dtype=np.bool_), np.asarray(counted, dtype=np.bool_)
