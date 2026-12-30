import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

from kickout_lane_jobs.dataset.images import decode
from kickout_lane_jobs.probe.decide import decided
from kickout_lane_jobs.probe.intake import (
    Misplaced,
    intake,
    outside_a_repository,
)
from kickout_lane_jobs.probe.measures import RATE, Meter, Reading, summary
from kickout_lane_jobs.probe.sample import DESKS, make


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
    take = commands.add_parser("intake", help="a folder of clips in, one page out")
    take.add_argument("clips", type=Path)
    take.add_argument("--out", type=Path, required=True)
    take.add_argument("--only-pictures", action="store_true")
    answer = commands.add_parser("decide", help="the three answers by the rule")
    answer.add_argument("page", type=Path, help="the folder intake wrote")
    answer.add_argument("reading", type=Path, help="what the readers said, as JSON")
    made = commands.add_parser("sample", help="five clips made from VisA stills")
    made.add_argument("desk", choices=DESKS)
    made.add_argument("--out", type=Path, required=True)
    levels = commands.add_parser("levels", help="our own frames in the kit's units")
    levels.add_argument("folder", type=Path)
    options = parser.parse_args(arguments)
    if options.command == "intake":
        try:
            intake(options.clips, options.out, options.only_pictures)
        except Misplaced as misplaced:
            print(misplaced, file=sys.stderr)
            return 2
        print("wrote the pictures" if options.only_pictures else "wrote page.html")
    elif options.command == "decide":
        clips = json.loads((options.page / "figures.json").read_text(encoding="utf-8"))
        written = options.reading.read_bytes()
        reading = json.loads(written)
        print(f"reading {hashlib.sha256(written).hexdigest()}")
        for question, said in decided(clips, reading).items():
            print(f"{question}: {said.answer} ({said.because})")
    elif options.command == "sample":
        make(options.desk, outside_a_repository(options.out))
    else:
        figures = summary(frames_in(options.folder))
        print(json.dumps({name: float(np.round(v, 2)) for name, v in figures.items()}))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
