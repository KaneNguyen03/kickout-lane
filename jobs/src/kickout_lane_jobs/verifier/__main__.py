import argparse
import sys
from pathlib import Path

from kickout_lane_jobs.verifier.sums import read_sums, save_sums


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["join"])
    parser.add_argument("given", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    save_sums(options.out, read_sums(options.given))
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
