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
FOLDS = 5
BEYOND = 1 / 14
KEPT = (
    "picture",
    "category",
    "condition",
    "frame",
    "at",
    "of",
    "fold",
    "shape",
    "region",
    "size",
    "turned",
    "turn",
)


@dataclass(frozen=True)
class Crop:
    about: dict[str, Any]
    pixels: Pixels

    @property
    def size(self) -> tuple[int, int]:
        height, width = self.pixels.shape[:2]
        return width, height

    def told(self) -> dict[str, Any]:
        return {name: self.about[name] for name in KEPT}


def crops_in(prefix: Path) -> Iterator[Crop]:
    sheaf = np.memmap(prefix.with_suffix(".bin"), dtype=np.uint8, mode="r")
    at = 0
    with prefix.with_suffix(".jsonl").open(encoding="utf-8") as lines:
        for line in lines:
            about = json.loads(line)
            width, height = about["pixels"]
            end = at + width * height * CHANNELS
            pixels = np.array(sheaf[at:end]).reshape(height, width, CHANNELS)
            yield Crop(about, pixels)
            at = end
    if at != sheaf.size:
        raise ValueError(f"{prefix} holds {sheaf.size} bytes and names {at}")


def left_out_for(crop: Crop, each_fold: bool) -> dict[str, int | None]:
    fold = crop.about["fold"]
    if fold is not None or not each_fold:
        return {"": fold}
    return {"": None} | {f" without {other}": other for other in range(FOLDS)}


def batches(crops: Iterator[Crop], most: int) -> Iterator[list[Crop]]:
    batch: list[Crop] = []
    for crop in crops:
        batch.append(crop)
        if len(batch) == most:
            yield batch
            batch = []
    if batch:
        yield batch


def write_looks(path: Path, looks: list[dict[str, Any]]) -> None:
    rows = ",\n".join(json.dumps(look, separators=(",", ":")) for look in looks)
    path.write_text(f"[\n{rows}\n]\n", encoding="utf-8")


def inside(
    box: list[float], size: tuple[int, int], cells: int, grown: float = 0.0
) -> Mask:
    x, y, w, h = box
    reach_x, reach_y = grown * size[0], grown * size[1]
    across = (np.arange(cells) + 0.5) * size[0] / cells
    down = (np.arange(cells) + 0.5) * size[1] / cells
    columns = (across >= x - reach_x) & (across < x + w + reach_x)
    rows = (down >= y - reach_y) & (down < y + h + reach_y)
    return np.asarray(rows[:, None] & columns[None, :], dtype=np.bool_)


def cells_of(crop: Crop, cells: int) -> tuple[Mask, Mask]:
    own = inside(crop.about["box"], crop.size, cells)
    near = inside(crop.about["box"], crop.size, cells, BEYOND)
    shown = inside(crop.about["shown"], crop.size, cells)
    others = np.zeros((cells, cells), dtype=np.bool_)
    for box in crop.about["others"]:
        others |= inside(box, crop.size, cells)
    counted = near & shown & (own | ~others)
    return np.asarray(own & shown, dtype=np.bool_), np.asarray(counted, dtype=np.bool_)
