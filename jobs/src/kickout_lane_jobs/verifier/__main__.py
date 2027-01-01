import argparse
import sys
from pathlib import Path

from kickout_lane_jobs.verifier.pointer import (
    light_looks,
    light_sums,
    old_looks,
    write_looks,
)
from kickout_lane_jobs.verifier.sums import read_sums, save_sums

CALIBRATION = Path("data/extracted/calibration")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["light-sums", "light-looks", "old-looks"])
    parser.add_argument("crops", nargs="+", type=Path)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    if options.command == "light-sums":
        save_sums(options.out, light_sums(options.crops))
    elif options.command == "light-looks":
        write_looks(options.out, light_looks(options.crops, read_sums(options.sums)))
    else:
        write_looks(options.out, old_looks(options.crops, CALIBRATION))
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
