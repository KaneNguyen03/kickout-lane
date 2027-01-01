import json
from dataclasses import dataclass
from pathlib import Path

import numpy as np

from kickout_lane_jobs.verifier.crops import Mask, Pixels
from kickout_lane_jobs.verifier.light import CELLS, NUMBERS, light_map
from kickout_lane_jobs.verifier.statistics import Good, highest, smoothed

EVERYWHERE: Mask = np.ones((CELLS, CELLS), dtype=np.bool_)


@dataclass(frozen=True)
class Pointer:
    good: Good
    smooth: bool

    def point(self, cutout: Pixels) -> tuple[int, float]:
        maps = light_map(cutout).reshape(1, -1, NUMBERS)
        heat = self.good.unlikeness(maps).reshape(CELLS, CELLS)
        shown = smoothed(heat, EVERYWHERE) if self.smooth else heat
        return highest(shown, EVERYWHERE)


def pointer_in(path: Path, category: str) -> Pointer:
    own = json.loads(path.read_text(encoding="utf-8"))[category]
    mean = np.array(own["mean"]).reshape(-1, NUMBERS)
    whitening = np.array(own["whitening"]).reshape(-1, NUMBERS, NUMBERS)
    return Pointer(Good(mean, whitening), own["smooth"])
