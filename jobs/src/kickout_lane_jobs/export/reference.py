import argparse
import json
import sys
from pathlib import Path

import numpy as np

from kickout_lane_jobs.export.bits import CATEGORIES, packed, processor
from kickout_lane_jobs.export.drawn import PICTURES, pixels_of
from kickout_lane_jobs.verifier.crops import Crop, crops_in, write_looks
from kickout_lane_jobs.verifier.frozen import LIGHT
from kickout_lane_jobs.verifier.light import light_map
from kickout_lane_jobs.verifier.pointer import Pointer, pointer_in

WITH_CELLS = 16


def exact(pointer: Pointer, crop: Crop) -> list[float]:
    heat = pointer.heat(crop.pixels)
    return [float(heat.max()), float(np.median(heat))]


def read_crops(prefix: Path) -> None:
    pointers = {name: pointer_in(LIGHT, name) for name in CATEGORIES}
    looks = []
    with prefix.with_suffix(".f32").open("wb") as numbers:
        for crop in crops_in(prefix):
            pointer = pointers[crop.about["category"]]
            cells = light_map(crop.pixels)
            numbers.write(cells.astype("<f4").tobytes())
            numbers.write(pointer.heat(crop.pixels).astype("<f4").tobytes())
            found = {"light": pointer.see(crop).told()}
            looks.append(crop.told() | {"found": found})
    write_looks(prefix.with_name(f"{prefix.name}-python.json"), looks)


def read_drawn(out: Path) -> None:
    pointers = {name: pointer_in(LIGHT, name) for name in CATEGORIES}
    pictures = []
    for i, drawn in enumerate(PICTURES):
        crop = Crop({"holes": []}, pixels_of(drawn))
        pictures.append(
            {
                "name": drawn.name,
                "cells": packed(light_map(crop.pixels)) if i < WITH_CELLS else None,
                "told": {k: one.see(crop).told() for k, one in pointers.items()},
                "exact": {k: exact(one, crop) for k, one in pointers.items()},
            }
        )
    told = {"processor": processor(), "pictures": pictures}
    out.write_text(f"{json.dumps(told, separators=(',', ':'))}\n", encoding="utf-8")


def read_few(prefix: Path, out: Path, few: int) -> None:
    pointers = {name: pointer_in(LIGHT, name) for name in CATEGORIES}
    every = sum(1 for _ in prefix.with_suffix(".jsonl").open(encoding="utf-8"))
    asked = {round(i * (every - 1) / (few - 1)) for i in range(few)}
    told = []
    for i, crop in enumerate(crops_in(prefix)):
        if i in asked:
            pointer = pointers[crop.about["category"]]
            told.append(
                {name: crop.about[name] for name in ("picture", "category", "frame")}
                | {
                    "cells": packed(light_map(crop.pixels)),
                    "told": pointer.see(crop).told(),
                    "exact": exact(pointer, crop),
                }
            )
    out.write_text(json.dumps(told, separators=(",", ":")), encoding="utf-8")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="reference")
    parser.add_argument("command", choices=["crops", "drawn", "few", "processor"])
    parser.add_argument("crops", nargs="?", type=Path)
    parser.add_argument("--few", type=int, default=4)
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    if options.command == "crops":
        read_crops(options.crops)
    elif options.command == "drawn":
        read_drawn(options.out)
    elif options.command == "few":
        read_few(options.crops, options.out, options.few)
    else:
        print(processor())
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
