import argparse
import json
import sys
from itertools import chain
from pathlib import Path
from typing import Any

from kickout_lane_jobs.verifier.crops import crops_in, write_looks
from kickout_lane_jobs.verifier.pointer import (
    FORMS,
    Pointer,
    light_sums,
    pointer_from,
    told,
)
from kickout_lane_jobs.verifier.sums import Kept, read_sums, save_sums

ARMS = {"light n": False, "light y": True}


def light_looks(prefixes: list[Path], kept: Kept) -> list[dict[str, Any]]:
    pointers: dict[tuple[str, str, int | None], Pointer] = {}
    looks = []
    for crop in chain.from_iterable(crops_in(prefix) for prefix in prefixes):
        if crop.about["shape"] != "plain":
            continue
        category, fold = crop.about["category"], crop.about["fold"]
        found = {}
        for name, spoiled in ARMS.items():
            key = (name, category, fold)
            if key not in pointers:
                pointers[key] = pointer_from(kept, category, spoiled, fold)
            cell, value = pointers[key].point(crop.pixels)
            found[name] = [cell, round(value, 4)]
        looks.append(crop.told() | {"found": found})
    return looks


def light_pointers(kept: Kept) -> dict[str, Any]:
    return {
        name: {
            category: told(pointer_from(kept, category, spoiled, None))
            for category in FORMS
        }
        for name, spoiled in ARMS.items()
    }


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="verifier")
    parser.add_argument("command", choices=["join", "light-sums", "light", "pointers"])
    parser.add_argument("given", nargs="+", type=Path)
    parser.add_argument("--sums", nargs="*", type=Path, default=[])
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    if options.command == "join":
        save_sums(options.out, read_sums(options.given))
    elif options.command == "light-sums":
        crops = chain.from_iterable(crops_in(prefix) for prefix in options.given)
        save_sums(options.out, light_sums(crops))
    elif options.command == "light":
        write_looks(options.out, light_looks(options.given, read_sums(options.sums)))
    else:
        pointers = light_pointers(read_sums(options.given))
        options.out.write_text(json.dumps(pointers) + "\n", encoding="utf-8")
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
