import argparse
import sys
from pathlib import Path
from typing import Any

import numpy as np
import timm
import torch
from kickout_lane_backbone.__main__ import MEAN, MODEL, STD
from kickout_lane_backbone.export import STAGES
from kickout_lane_jobs.verifier.crops import Crop, cells_of, crops_in
from kickout_lane_jobs.verifier.pointer import about_crop, batches, write_looks
from kickout_lane_jobs.verifier.settings import (
    GRIDS,
    SETTINGS,
    empty_sums,
    learned_settings,
    seen_by,
)
from kickout_lane_jobs.verifier.statistics import Sums
from kickout_lane_jobs.verifier.sums import Key, read_sums, save_sums
from numpy.typing import NDArray
from torch.nn.functional import adaptive_avg_pool2d, interpolate

BATCH = 64
Maps = dict[int, NDArray[np.float32]]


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
    return {cells: on_grid(stages, cells) for cells in GRIDS}


def sums_of(model: torch.nn.Module, prefixes: list[Path]) -> dict[Key, Sums]:
    sums: dict[Key, Sums] = {}
    for prefix in prefixes:
        seen = (crop for crop in crops_in(prefix) if not crop.about["heldOut"])
        for batch in batches(seen, BATCH):
            maps = maps_of(model, batch)
            kinds = [(c.about["category"], c.about["margin"]) for c in batch]
            for kind in set(kinds):
                own = [i for i, other in enumerate(kinds) if other == kind]
                for cells in GRIDS:
                    counted = np.stack([cells_of(batch[i], cells)[1] for i in own])
                    sums.setdefault((*kind, cells), empty_sums(cells)).add(
                        maps[cells][own], counted
                    )
    return sums


def looks_of(
    model: torch.nn.Module,
    prefixes: list[Path],
    sums: dict[Key, Sums],
    names: list[str],
    held_out_only: bool,
) -> list[dict[str, Any]]:
    good = learned_settings(sums)
    chosen = [setting for setting in SETTINGS if not names or setting.name in names]
    looks = []
    for prefix in prefixes:
        asked = (
            crop
            for crop in crops_in(prefix)
            if crop.about["heldOut"] or not held_out_only
        )
        for batch in batches(asked, BATCH):
            maps = maps_of(model, batch)
            for i, crop in enumerate(batch):
                found = {
                    setting.name: seen_by(
                        good[crop.about["category"], setting.name],
                        maps[setting.cells][i],
                        crop,
                        setting.cells,
                    ).told()
                    for setting in chosen
                    if setting.margin == crop.about["margin"]
                }
                looks.append(about_crop(crop) | {"found": found})
    return looks


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["sums", "looks"])
    parser.add_argument("crops", nargs="+", type=Path)
    parser.add_argument("--weights", type=Path, required=True)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--settings", nargs="*", default=[])
    parser.add_argument("--held-out-only", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    torch.set_num_threads(1)
    model = backbone(options.weights)
    if options.command == "sums":
        save_sums(options.out, sums_of(model, options.crops))
    else:
        looks = looks_of(
            model,
            options.crops,
            read_sums(options.sums),
            options.settings,
            options.held_out_only,
        )
        write_looks(options.out, looks)
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
