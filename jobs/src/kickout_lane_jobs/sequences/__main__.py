import argparse
import json
import sys
from pathlib import Path
from typing import Any

from kickout_lane_jobs.dataset.background import fold_keys
from kickout_lane_jobs.sequences.another_hand import compare, decoded_sources
from kickout_lane_jobs.sequences.reader import SHUFFLES, read_all

MANIFEST = Path("data/manifest.json")


def with_folds(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    images = json.loads(MANIFEST.read_text(encoding="utf-8"))["images"]
    keys = fold_keys(images)
    return [
        record | {"fold": keys.get(record["photo"], record["photo"])}
        for record in records
    ]


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="sequences")
    parser.add_argument("command", choices=["reader", "another-hand", "sources"])
    parser.add_argument("--features", default="data/extracted/sequences/features.json")
    parser.add_argument("--folder", default="data/extracted/another-hand")
    parser.add_argument("--shuffles", type=int, default=SHUFFLES)
    parser.add_argument("--out", required=True)
    options = parser.parse_args(arguments)
    if options.command == "reader":
        records = json.loads(Path(options.features).read_text(encoding="utf-8"))
        result = read_all(with_folds(records), options.shuffles)
    elif options.command == "sources":
        result = decoded_sources(Path("data/pack"))
    else:
        result = compare(Path(options.folder))
    Path(options.out).write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {options.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
