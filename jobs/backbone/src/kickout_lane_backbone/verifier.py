import argparse
import json
import sys
from pathlib import Path
from typing import Any

import numpy as np
import timm
import torch
from kickout_lane_backbone.__main__ import MEAN, MODEL, STD
from kickout_lane_backbone.export import STAGES
from kickout_lane_jobs.verifier.crops import (
    Crop,
    batches,
    cells_of,
    crops_in,
    left_out_for,
    write_looks,
)
from kickout_lane_jobs.verifier.light import CELLS, light_map, light_on
from kickout_lane_jobs.verifier.settings import (
    AT_FIRST,
    BY_NAME,
    GRIDS,
    Answers,
    empty_sums,
    good_for,
    key_of,
    seen_by,
)
from kickout_lane_jobs.verifier.statistics import Good
from kickout_lane_jobs.verifier.sums import Kept, read_sums, save_sums
from numpy.typing import NDArray
from torch.nn.functional import adaptive_avg_pool2d, interpolate

BATCH = 64
Maps = dict[int, NDArray[np.float32]]
Asked = dict[str, list[tuple[str, Answers]]]


def backbone(weights: Path) -> torch.nn.Module:
    model = timm.create_model(
        MODEL,
        pretrained=True,
        features_only=True,
        out_indices=STAGES,
        pretrained_cfg_overlay={"file": str(weights)},
    )
    return model.eval()


def on_grid(stages: list[torch.Tensor], cells: int) -> NDArray[np.float32]:
    drawn = [
        adaptive_avg_pool2d(stage, cells)
        if stage.shape[-1] >= cells
        else interpolate(stage, size=cells, mode="bilinear", align_corners=False)
        for stage in stages
    ]
    together = torch.cat(drawn, dim=1)
    return np.asarray(together.flatten(2).transpose(1, 2).numpy(), dtype=np.float32)


def maps_of(model: torch.nn.Module, crops: list[Crop]) -> Maps:
    pixels = np.stack([crop.pixels for crop in crops]).astype(np.float32) / 255.0
    ready = ((pixels - MEAN) / STD).transpose(0, 3, 1, 2).astype(np.float32)
    with torch.inference_mode():
        stages = model(torch.from_numpy(ready))
    light = [light_map(crop.pixels, cells_of(crop, CELLS)[0]) for crop in crops]
    return {
        cells: np.concatenate(
            [
                on_grid(stages, cells),
                np.stack([light_on(cells, one) for one in light]),
            ],
            axis=2,
        )
        for cells in GRIDS
    }


def sums_of(model: torch.nn.Module, prefixes: list[Path]) -> Kept:
    sums: Kept = {}
    for prefix in prefixes:
        seen = (crop for crop in crops_in(prefix) if not crop.about["heldOut"])
        for batch in batches(seen, BATCH):
            maps = maps_of(model, batch)
            for cells in GRIDS:
                keys = [key_of(crop, cells) for crop in batch]
                for key in set(keys):
                    own = [i for i, other in enumerate(keys) if other == key]
                    counted = np.stack([cells_of(batch[i], cells)[1] for i in own])
                    sums.setdefault(key, empty_sums(cells)).add(
                        maps[cells][own], counted
                    )
    return sums


def asked_in(path: Path | None, categories: set[str]) -> Asked:
    if path is None:
        return {name: [(other, AT_FIRST) for other in BY_NAME] for name in categories}
    told = json.loads(path.read_text(encoding="utf-8"))
    return {
        category: [(one["setting"], Answers.named(one["answers"])) for one in every]
        for category, every in told.items()
    }


def looks_of(
    model: torch.nn.Module,
    prefixes: list[Path],
    kept: Kept,
    asked: Asked,
    each_fold: bool,
) -> list[dict[str, Any]]:
    good: dict[tuple[str, str, Answers, int | None], Good] = {}
    looks = []
    for prefix in prefixes:
        deep = (crop for crop in crops_in(prefix) if crop.about["shape"] != "plain")
        for batch in batches(deep, BATCH):
            maps = maps_of(model, batch)
            for i, crop in enumerate(batch):
                category = crop.about["category"]
                found = {}
                for name, answers in asked[category]:
                    setting = BY_NAME[name]
                    if setting.shape != crop.about["shape"]:
                        continue
                    for without, fold in left_out_for(crop, each_fold).items():
                        key = (category, name, answers, fold)
                        if key not in good:
                            good[key] = good_for(kept, category, setting, answers, fold)
                        seen = seen_by(good[key], maps[setting.cells][i], crop, setting)
                        found[f"{name} {answers.name}{without}"] = seen.told()
                if found:
                    looks.append(crop.told() | {"found": found})
    return looks


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["sums", "looks"])
    parser.add_argument("crops", nargs="+", type=Path)
    parser.add_argument("--weights", type=Path, required=True)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--asked", type=Path)
    parser.add_argument("--each-fold", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    torch.set_num_threads(1)
    model = backbone(options.weights)
    if options.command == "sums":
        save_sums(options.out, sums_of(model, options.crops))
    else:
        kept = read_sums(options.sums)
        asked = asked_in(options.asked, {key.category for key in kept})
        looks = looks_of(model, options.crops, kept, asked, options.each_fold)
        write_looks(options.out, looks)
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
