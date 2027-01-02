import json
import sys
from collections import Counter
from collections.abc import Iterable
from pathlib import Path

from kickout_lane_jobs.verifier.second import CLOSE, Belt, Counted, pointed


def apart(case: Counted) -> list[str]:
    own = pointed(case["looks"], case["name"], Belt(case["entry"], case["belt"]))
    found = []
    for what, value in (
        ("hit", own.hit),
        ("within", own.within),
        ("chance", own.chance),
    ):
        first = case["first"][what]
        if (value is None) != (first is None) or (
            value is not None and abs(value - first) > CLOSE
        ):
            found.append(what)
    return found


def compared(lines: Iterable[str]) -> tuple[Counter[str], set[str]]:
    counts: Counter[str] = Counter()
    pictures = set()
    for line in lines:
        case = json.loads(line)
        where = apart(case)
        counts["cases"] += 1
        counts["hits"] += case["first"]["hit"]
        counts["differ"] += bool(where)
        counts.update(f"differ in {what}" for what in where)
        if where:
            pictures.add(case["entry"]["id"])
    return counts, pictures


def main(paths: list[str]) -> int:
    differ = 0
    for path in paths:
        with Path(path).open(encoding="utf-8") as lines:
            counts, pictures = compared(lines)
        print(Path(path).stem, dict(counts), sorted(pictures))
        differ += counts["differ"]
    return 1 if differ else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
