import argparse
import hashlib
import json
import sys
import urllib.request
from collections import Counter
from pathlib import Path
from typing import Any

import numpy as np

from kickout_lane_jobs.dataset.archive import (
    USER_AGENT,
    RefusedError,
    fetch,
    load_pin,
    verified,
)
from kickout_lane_jobs.dataset.duplicates import (
    COSINE_LIMIT,
    DETAIL_FLOOR,
    centred,
    cosine_pairs,
    detail_vector,
)
from kickout_lane_jobs.dataset.images import decode
from kickout_lane_jobs.dataset.inventory import (
    against_manifest,
    annotations,
    list_images,
    official_split,
)
from kickout_lane_jobs.dataset.manifest import assemble, read_record, serialise
from kickout_lane_jobs.dataset.overlays import review_set, write_overlays, write_pairs
from kickout_lane_jobs.dataset.pack import pack_image

SOURCES = Path("data/sources.json")
EXTRACTED = Path("data/extracted/visa")
SPLIT_FILE = Path("data/fetched/1cls.csv")
DUPLICATES = Path("data/duplicates.json")
MANIFEST = Path("data/manifest.json")
DETAIL = Path("data/extracted/detail.json")
REVIEW = Path("data/extracted/review")
PACK = Path("data/pack")
ALLOWED = Path("tools/allowed_media.json")


def record_pin(sha256: str) -> None:
    data = json.loads(SOURCES.read_text(encoding="utf-8"))
    data["archive"]["sha256"] = sha256
    SOURCES.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def split_text(source: dict[str, Any]) -> str:
    if not SPLIT_FILE.is_file():
        request = urllib.request.Request(
            source["url"], headers={"User-Agent": USER_AGENT}
        )
        with urllib.request.urlopen(request, timeout=120) as response:
            data = response.read(source["size"] + 1)
        SPLIT_FILE.parent.mkdir(parents=True, exist_ok=True)
        SPLIT_FILE.write_bytes(data)
    data = SPLIT_FILE.read_bytes()
    if (
        len(data) != source["size"]
        or hashlib.sha256(data).hexdigest() != source["sha256"]
    ):
        SPLIT_FILE.unlink()
        raise RefusedError("1cls.csv does not match its pin")
    return data.decode("utf-8")


def build() -> int:
    sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    pin = load_pin(SOURCES)
    if not verified(pin, EXTRACTED):
        fetch(pin, EXTRACTED)
    entries = list_images(EXTRACTED, pin.categories)
    kinds, disagreements = annotations(entries, EXTRACTED)
    official, missing = official_split(entries, split_text(sources["split"]))
    if MANIFEST.is_file():
        committed = json.loads(MANIFEST.read_text(encoding="utf-8"))["images"]
        disagreements += against_manifest(entries, EXTRACTED, committed)
    if disagreements + missing:
        for line in disagreements + missing:
            print(f"disagreement: {line}")
        return 1
    duplicates = json.loads(DUPLICATES.read_text(encoding="utf-8"))
    records = [
        read_record(EXTRACTED, entry, kinds[entry.id], official[entry.id])
        for entry in entries
    ]
    verdicts = {
        (entry["a"], entry["b"]): entry["verdict"] for entry in duplicates["verdicts"]
    }
    manifest = assemble(records, sources, duplicates["pairs"], COSINE_LIMIT, verdicts)
    text = serialise(manifest)
    MANIFEST.write_text(text, encoding="utf-8")
    flags = Counter(flag for image in manifest["images"] for flag in image["flags"])
    print(json.dumps(manifest["counts"], indent=1))
    print(json.dumps(dict(sorted(flags.items())), indent=1))
    print(f"{MANIFEST} sha256 {hashlib.sha256(text.encode()).hexdigest()}")
    return 0


def detail() -> int:
    pin = load_pin(SOURCES)
    if not verified(pin, EXTRACTED):
        fetch(pin, EXTRACTED)
    entries = list_images(EXTRACTED, pin.categories)
    vectors = []
    for entry in entries:
        picture = decode((EXTRACTED / entry.image).read_bytes())
        if picture is None:
            raise RefusedError(f"{entry.id} cannot be decoded")
        vectors.append(detail_vector(picture))
    pairs = []
    for category in pin.categories:
        mine = [i for i, entry in enumerate(entries) if entry.category == category]
        ids = [entries[i].id for i in mine]
        names = [category] * len(mine)
        block = centred(names, np.stack([vectors[i] for i in mine]))
        pairs += cosine_pairs(ids, names, block, 0.5)
    DETAIL.parent.mkdir(parents=True, exist_ok=True)
    DETAIL.write_text(
        json.dumps(
            [
                {"a": first, "b": second, "detail": round(value, 3)}
                for first, second, value in sorted(pairs, key=lambda pair: -pair[2])
            ],
            indent=1,
        )
        + "\n",
        encoding="utf-8",
    )
    print(
        f"{sum(value >= DETAIL_FLOOR for _, _, value in pairs)} pairs at 0.80 or more"
    )
    return 0


def manifest_images() -> list[dict[str, Any]]:
    images: list[dict[str, Any]] = json.loads(MANIFEST.read_text(encoding="utf-8"))[
        "images"
    ]
    return images


def review() -> int:
    images = manifest_images()
    for name, image in write_overlays(images, EXTRACTED, REVIEW / "overlays"):
        print(name, image)
    flagged = json.loads(MANIFEST.read_text(encoding="utf-8"))["duplicates"]["flagged"]
    duplicates = json.loads(DUPLICATES.read_text(encoding="utf-8"))
    chosen = review_set(flagged, duplicates["pairs"], COSINE_LIMIT)
    sheets = write_pairs(images, chosen, EXTRACTED, REVIEW / "pairs")
    index = [
        {"sheet": sheet, **pair} for sheet, pair in zip(sheets, chosen, strict=True)
    ]
    (REVIEW / "pairs" / "index.json").write_text(
        json.dumps(index, indent=1) + "\n", encoding="utf-8"
    )
    print(f"{len(sheets)} pair sheets")
    return 0


def pack() -> int:
    images = [image for image in manifest_images() if image["split"] == "test"]
    items = [pack_image(EXTRACTED, image, PACK) for image in images]
    lines = ",\n".join(json.dumps(item, sort_keys=True) for item in items)
    (PACK / "pack.json").write_text(f"[\n{lines}\n]\n", encoding="utf-8")
    files = [
        (file, digest)
        for item in items
        for file, digest in (
            (item["file"], item["sha256"]),
            (item["mask"], item["mask_sha256"]),
        )
        if file is not None
    ]
    allowed = [
        {"path": f"{PACK}/{file}", "sha256": digest, "source": "VisA"}
        | {"licence": "CC-BY-4.0"}
        for file, digest in files
    ]
    ALLOWED.write_text(json.dumps(allowed, indent=2) + "\n", encoding="utf-8")
    size = sum((PACK / file).stat().st_size for file, _ in files)
    print(f"{len(items)} images, {len(files)} files, {size} bytes")
    return 0


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="dataset")
    parser.add_argument(
        "command",
        nargs="?",
        default="build",
        choices=["fetch", "build", "review", "pack", "detail"],
    )
    parser.add_argument("--record-pin", action="store_true")
    options = parser.parse_args(arguments)
    try:
        if options.command == "build":
            return build()
        if options.command == "review":
            return review()
        if options.command == "pack":
            return pack()
        if options.command == "detail":
            return detail()
        pin = load_pin(SOURCES)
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
