import argparse
import json
import sys
from pathlib import Path

import numpy as np

from kickout_lane_jobs.dataset.images import decode
from kickout_lane_jobs.probe.measures import RATE, Meter, Reading, summary


def frames_in(folder: Path) -> list[Reading]:
    meter = Meter()
    readings = []
    for path in sorted(folder.glob("*.png")):
        image = decode(path.read_bytes())
        if image is None:
            raise SystemExit(f"{path.name} is no picture")
        readings.append(meter.read(image, int(path.stem) / RATE))
    return readings


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="probe")
    commands = parser.add_subparsers(dest="command", required=True)
    levels = commands.add_parser("levels", help="our own frames in the kit's units")
    levels.add_argument("folder", type=Path)
    options = parser.parse_args(arguments)
    figures = summary(frames_in(options.folder))
    print(json.dumps({name: float(np.round(v, 2)) for name, v in figures.items()}))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
