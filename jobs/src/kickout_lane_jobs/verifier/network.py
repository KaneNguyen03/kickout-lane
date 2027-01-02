import json
from base64 import b64decode, b64encode
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np

from kickout_lane_jobs.verifier.settings import (
    BY_NAME,
    DEEP,
    Answers,
    Setting,
    good_for,
)
from kickout_lane_jobs.verifier.statistics import Good, Numbers
from kickout_lane_jobs.verifier.sums import Kept

KINDS = {16: "<f2", 32: "<f4"}
EXACT = "exact"


@dataclass(frozen=True)
class Network:
    category: str
    told: str
    good: Good

    @property
    def setting(self) -> Setting:
        return BY_NAME[self.told.split(" ")[0]]

    @property
    def name(self) -> str:
        return f"network {self.setting.name}"


def network_from(kept: Kept, category: str, told: str) -> Network:
    setting, answers = told.split(" ")
    good = good_for(kept, category, BY_NAME[setting], Answers.named(answers), None)
    return Network(category, told, good)


def packed(values: Numbers, bits: int) -> str:
    return b64encode(values.astype(KINDS[bits]).tobytes()).decode("ascii")


def unpacked(text: str, bits: int) -> Numbers:
    return np.frombuffer(b64decode(text), dtype=KINDS[bits]).astype(np.float64)


def network_told(kept: Kept, category: str, told: str, bits: int) -> dict[str, Any]:
    good = network_from(kept, category, told).good
    whitening = good.whitening
    if whitening.ndim == 3:
        whitening = whitening[:, *np.tril_indices(DEEP)]
    return {
        "category": category,
        "network": told,
        "bits": bits,
        "mean": packed(good.mean, 32),
        "whitening": packed(whitening, bits),
    }


def network_in(path: Path) -> Network:
    own = json.loads(path.read_text(encoding="utf-8"))
    mean = unpacked(own["mean"], 32).reshape(-1, DEEP)
    flat = unpacked(own["whitening"], own["bits"]).reshape(mean.shape[0], -1)
    if flat.shape[1] == DEEP:
        return Network(own["category"], own["network"], Good(mean, flat))
    whitening = np.zeros((mean.shape[0], DEEP, DEEP))
    whitening[:, *np.tril_indices(DEEP)] = flat
    return Network(own["category"], own["network"], Good(mean, whitening))


def apart(looks: list[dict[str, Any]]) -> dict[str, float]:
    pairs = []
    for look in looks:
        found = dict(look["found"])
        exact = found.pop(EXACT)
        [stored] = found.values()
        pairs.append((exact, stored))
    return {
        "looks": len(pairs),
        "moved": sum(exact[0] != stored[0] for exact, stored in pairs),
        "most": max(abs(exact[1] - stored[1]) / exact[1] for exact, stored in pairs),
        "most in the middle": max(
            abs(exact[2] - stored[2]) / exact[2] for exact, stored in pairs
        ),
    }
