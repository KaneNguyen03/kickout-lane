import argparse
import json
import sys
from pathlib import Path

from kickout_lane_jobs.dataset.archive import RefusedError, fetch, load_pin

SOURCES = Path("data/sources.json")
EXTRACTED = Path("data/extracted/visa")


def record_pin(sha256: str) -> None:
    data = json.loads(SOURCES.read_text(encoding="utf-8"))
    data["archive"]["sha256"] = sha256
    SOURCES.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="dataset")
    parser.add_argument("command", choices=["fetch"])
    parser.add_argument("--record-pin", action="store_true")
    options = parser.parse_args(arguments)
    pin = load_pin(SOURCES)
    try:
        fetched = fetch(pin, EXTRACTED, record=options.record_pin)
    except RefusedError as error:
        print(f"refused: {error}")
        return 1
    if options.record_pin and pin.sha256 is None:
        record_pin(fetched.sha256)
    print(json.dumps(vars(fetched)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
