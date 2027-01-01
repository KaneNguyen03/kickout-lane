import argparse
import json
import sys
from pathlib import Path

from kickout_lane_jobs.verifier.chosen import chosen_pointers
from kickout_lane_jobs.verifier.pointer import (
    light_looks,
    light_sums,
    old_looks,
    write_looks,
)
from kickout_lane_jobs.verifier.sums import read_sums, save_sums
from kickout_lane_jobs.verifier.walk import read_walk, save_walk, walk_looks, walk_sums

CALIBRATION = Path("data/extracted/calibration")
WALKED = Path("evals/results/verifier/light-walk.json")
COMMANDS = [
    "light-sums",
    "light-looks",
    "old-looks",
    "light-pointer",
    "join",
    "walk-sums",
    "walk-looks",
]


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=COMMANDS)
    parser.add_argument("given", nargs="+", type=Path)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--folds", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    if options.command == "light-sums":
        save_sums(options.out, light_sums(options.given))
    elif options.command == "light-looks":
        write_looks(options.out, light_looks(options.given, read_sums(options.sums)))
    elif options.command == "walk-sums":
        save_walk(options.out, walk_sums(options.given))
    elif options.command == "walk-looks":
        folds = json.loads(options.folds.read_text(encoding="utf-8"))
        write_looks(
            options.out,
            walk_looks(options.given, read_walk(options.sums), CALIBRATION, folds),
        )
    elif options.command == "join":
        save_sums(options.out, read_sums(options.given))
    elif options.command == "old-looks":
        write_looks(options.out, old_looks(options.given, CALIBRATION))
    else:
        walked = json.loads(WALKED.read_text(encoding="utf-8"))
        told = chosen_pointers(walked, read_walk(options.given))
        rows = ",\n".join(
            f"{json.dumps(category)}: {json.dumps(own, separators=(',', ':'))}"
            for category, own in told.items()
        )
        options.out.write_text(f"{{\n{rows}\n}}\n", encoding="utf-8")
        print({category: own["name"] for category, own in told.items()})
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
