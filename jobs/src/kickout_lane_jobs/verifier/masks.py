import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

GROWTH = 1 / 56


def on_mask(mask: NDArray[np.uint8], at: list[float], grown: float) -> bool:
    height, width = mask.shape[:2]
    across = np.arange(width) + 0.5 - at[0] * width
    down = np.arange(height) + 0.5 - at[1] * height
    near = (across[None, :] ** 2 + down[:, None] ** 2) <= max(grown, 0.75) ** 2
    return bool((mask[near] > 0).any())


def hits_on_masks(
    pointings: list[dict[str, Any]], manifest: Path, folder: Path
) -> dict[str, dict[str, int]]:
    images = {
        image["id"]: image
        for image in json.loads(manifest.read_text(encoding="utf-8"))["images"]
    }
    counted: dict[str, dict[str, int]] = {}
    for one in pointings:
        image = images[one["picture"]]
        mask = cv2.imread(str(folder / image["mask"]), cv2.IMREAD_GRAYSCALE)
        if mask is None:
            raise FileNotFoundError(image["mask"])
        sides = sorted(max(part["box"][2:]) for part in image["parts"])
        by = sides[(len(sides) + 1) // 2 - 1] * GROWTH
        own = counted.setdefault(
            one["category"], {"pictures": 0, "box": 0, "grown": 0, "mask": 0}
        )
        own["pictures"] += 1
        own["box"] += one["isOnTheBox"]
        own["grown"] += on_mask(np.asarray(mask, np.uint8), one["at"], by)
        own["mask"] += on_mask(np.asarray(mask, np.uint8), one["at"], 0)
    return counted
