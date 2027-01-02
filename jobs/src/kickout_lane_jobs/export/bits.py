import argparse
import hashlib
import json
import platform
import sys
from base64 import b64decode, b64encode
from itertools import combinations
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.export.drawn import PICTURES, pixels_of
from kickout_lane_jobs.verifier.crops import Crop
from kickout_lane_jobs.verifier.frozen import LIGHT
from kickout_lane_jobs.verifier.light import light_map
from kickout_lane_jobs.verifier.pointer import pointer_in

CATEGORIES = ("candle", "cashew", "pcb1")
Told = dict[str, Any]


def processor() -> str:
    for line in Path("/proc/cpuinfo").read_text(encoding="utf-8").splitlines():
        if line.startswith("model name"):
            return line.partition(":")[2].strip()
    return platform.machine()


def every_colour() -> str:
    green, blue = np.meshgrid(np.arange(256), np.arange(256), indexing="ij")
    hashed = hashlib.sha256()
    for red in range(256):
        plane = np.stack([np.full_like(green, red), green, blue], axis=-1)
        lab = cv2.cvtColor(plane.astype(np.uint8), cv2.COLOR_RGB2LAB)
        hashed.update(lab.tobytes())
    return hashed.hexdigest()


def packed(values: NDArray[np.float32]) -> str:
    return b64encode(values.astype("<f4").tobytes()).decode("ascii")


def unpacked(text: str) -> NDArray[np.float32]:
    return np.frombuffer(b64decode(text), dtype="<f4")


def read_here() -> Told:
    pointers = {name: pointer_in(LIGHT, name) for name in CATEGORIES}
    pictures = {}
    for drawn in PICTURES:
        pixels = pixels_of(drawn)
        crop = Crop({"holes": []}, pixels)
        pictures[drawn.name] = {
            "cells": packed(light_map(pixels)),
            "heat": {k: packed(one.heat(pixels)) for k, one in pointers.items()},
            "told": {k: one.see(crop).told() for k, one in pointers.items()},
        }
    return {
        "processor": processor(),
        "opencv": cv2.__version__,
        "instructions": cv2.getCPUFeaturesLine(),
        "colours": every_colour(),
        "pictures": pictures,
    }


def apart(one: str, other: str) -> tuple[int, int, float]:
    a, b = unpacked(one), unpacked(other)
    return int((a != b).sum()), a.size, float(np.abs(a - b).max())


def set_beside(one: Told, other: Told) -> Told:
    pairs = [(own, other["pictures"][name]) for name, own in one["pictures"].items()]
    cells = [apart(a["cells"], b["cells"]) for a, b in pairs]
    heat = [
        apart(a["heat"][name], b["heat"][name]) for a, b in pairs for name in CATEGORIES
    ]
    return {
        "processors": [one["processor"], other["processor"]],
        "same colours": one["colours"] == other["colours"],
        "cells with other bits": [
            sum(n for n, _, _ in cells),
            sum(m for _, m, _ in cells),
        ],
        "cells, most": max(most for _, _, most in cells),
        "distances with other bits": [
            sum(n for n, _, _ in heat),
            sum(m for _, m, _ in heat),
        ],
        "distances, most": max(most for _, _, most in heat),
        "readings told otherwise": sum(
            a["told"][name] != b["told"][name] for a, b in pairs for name in CATEGORIES
        ),
    }


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="bits")
    parser.add_argument("command", choices=["read", "beside"])
    parser.add_argument("read", nargs="*", type=Path)
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    if options.command == "read":
        options.out.write_text(json.dumps(read_here()), encoding="utf-8")
        return 0
    every = [json.loads(path.read_text(encoding="utf-8")) for path in options.read]
    for one in every:
        print(one["processor"], one["opencv"], one["colours"], one["instructions"])
    for one, other in combinations(every, 2):
        print(json.dumps(set_beside(one, other)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
