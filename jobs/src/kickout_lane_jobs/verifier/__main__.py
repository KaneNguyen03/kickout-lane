import argparse
import sys
from pathlib import Path
from typing import Any

from kickout_lane_jobs.verifier.crops import crops_in, write_looks
from kickout_lane_jobs.verifier.pointer import Pointer, pointer_in
from kickout_lane_jobs.verifier.sums import read_sums, save_sums

LIGHT = Path("data/light-pointer.json")


def light_looks(prefixes: list[Path]) -> list[dict[str, Any]]:
    pointers: dict[str, Pointer] = {}
    looks = []
    for prefix in prefixes:
        for crop in crops_in(prefix):
            category = crop.about["category"]
            if crop.about["shape"] == "plain":
                if category not in pointers:
                    pointers[category] = pointer_in(LIGHT, category)
                cell, value = pointers[category].point(crop.pixels)
                looks.append(
                    crop.told() | {"found": {"light": [cell, round(value, 4)]}}
                )
    return looks


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["join", "light"])
    parser.add_argument("given", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    if options.command == "join":
        save_sums(options.out, read_sums(options.given))
    else:
        write_looks(options.out, light_looks(options.given))
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
