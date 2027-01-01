import argparse
import sys
from pathlib import Path
from typing import Any

import torch
from kickout_lane_backbone.verifier import BATCH, backbone, maps_of
from kickout_lane_jobs.verifier.crops import batches, crops_in, write_looks
from kickout_lane_jobs.verifier.network import EXACT, Network, network_from, network_in
from kickout_lane_jobs.verifier.settings import seen_by
from kickout_lane_jobs.verifier.sums import read_sums


def network_looks(
    model: torch.nn.Module, prefix: Path, networks: dict[str, Network]
) -> list[dict[str, Any]]:
    [shape] = {network.setting.shape for network in networks.values()}
    [cells] = {network.setting.cells for network in networks.values()}
    crops = (crop for crop in crops_in(prefix) if crop.about["shape"] == shape)
    looks = []
    for batch in batches(crops, BATCH):
        maps = maps_of(model, batch)[cells]
        for crop, own in zip(batch, maps, strict=True):
            found = {
                name: seen_by(network.good, own, crop, network.setting).told()
                for name, network in networks.items()
            }
            looks.append(crop.told() | {"found": found})
    return looks


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="network")
    parser.add_argument("crops", type=Path)
    parser.add_argument("--network", type=Path, required=True)
    parser.add_argument("--weights", type=Path, required=True)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    torch.set_num_threads(1)
    frozen = network_in(options.network)
    networks = {frozen.name: frozen}
    if options.sums:
        kept = read_sums(options.sums)
        networks[EXACT] = network_from(kept, frozen.category, frozen.told)
    model = backbone(options.weights)
    write_looks(options.out, network_looks(model, options.crops, networks))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
