import argparse
import json
import sys
from itertools import chain
from pathlib import Path
from typing import Any

from kickout_lane_jobs.verifier.crops import crops_in, write_looks
from kickout_lane_jobs.verifier.network import KINDS, apart, network_told
from kickout_lane_jobs.verifier.pointer import FORMS, pointer_in
from kickout_lane_jobs.verifier.sums import read_sums

LIGHT = Path("data/light-pointer.json")


def frozen_light_looks(prefixes: list[Path], path: Path) -> list[dict[str, Any]]:
    pointers = {category: pointer_in(path, category) for category in FORMS}
    return [
        crop.told()
        | {"found": {"light": pointers[crop.about["category"]].see(crop).told()}}
        for crop in chain.from_iterable(crops_in(prefix) for prefix in prefixes)
        if crop.about["shape"] == "plain"
    ]


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="frozen")
    parser.add_argument("command", choices=["light", "network", "apart"])
    parser.add_argument("given", nargs="+", type=Path)
    parser.add_argument("--category", default="")
    parser.add_argument("--name", default="")
    parser.add_argument("--bits", type=int, default=16, choices=sorted(KINDS))
    parser.add_argument("--out", type=Path, required=True)
    options = parser.parse_args(arguments)
    if options.command == "light":
        write_looks(options.out, frozen_light_looks(options.given, LIGHT))
    elif options.command == "network":
        kept = read_sums(options.given)
        network = network_told(kept, options.category, options.name, options.bits)
        text = json.dumps(network, indent=1)
        options.out.write_text(f"{text}\n", encoding="utf-8")
    else:
        looks = [
            look
            for path in options.given
            for look in json.loads(path.read_text(encoding="utf-8"))
        ]
        found = apart(looks)
        options.out.write_text(f"{json.dumps(found)}\n", encoding="utf-8")
        print(found)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
