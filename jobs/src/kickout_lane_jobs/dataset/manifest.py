import hashlib
import json
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.background import (
    cloth,
    cloth_apart,
    part_colour,
    pins_up,
)
from kickout_lane_jobs.dataset.boxes import SETTINGS, find_defects, find_parts
from kickout_lane_jobs.dataset.duplicates import (
    COSINE_WATCH,
    DETAIL_FLOOR,
    DHASH_LIMIT,
    DHASH_WATCH,
    dhash_pairs,
)
from kickout_lane_jobs.dataset.images import (
    blocks,
    decode,
    dhash_of,
    halve,
    jpeg_header,
)
from kickout_lane_jobs.dataset.inventory import Entry, kind_list
from kickout_lane_jobs.dataset.split import QUOTA, SEED, Item, place

TURNING = "pcb1"
CLASS_NAMES = {
    "candle": [
        "chunk of wax missing",
        "damaged corner of packaging",
        "weird candle wick",
        "different colour spot",
        "extra wax in candle",
        "foreign particals on candle",
        "wax melded out of the candle",
        "other",
    ],
    "capsules": ["bubble", "discolor", "scratch", "leak", "misshape"],
    "cashew": [
        "burnt",
        "corner or edge breakage",
        "different colour spot",
        "middle breakage",
        "small holes",
        "small scratches",
        "stuck together",
        "same colour spot",
        "other",
    ],
    "pcb1": ["bent", "melt", "scratch", "missing"],
}


@dataclass
class Record:
    entry: Entry
    sha256: str
    width: int
    height: int
    kinds: list[str]
    official: str
    blocks: Any = None
    mask_sha256: str | None = None
    parts: list[dict[str, Any]] = field(default_factory=list)
    defects: list[dict[str, Any]] = field(default_factory=list)
    flags: list[str] = field(default_factory=list)
    background: dict[str, Any] | None = None
    second: dict[str, Any] | None = None
    part_colour: list[int] | None = None
    pins: list[int] | None = None


def features(record: Record) -> tuple[int, ...]:
    if record.background is None:
        return ()
    cloth_numbers = record.background
    return (
        *cloth_numbers["median"],
        cloth_numbers["spread"],
        cloth_numbers["sharpness"],
    )


def read_record(root: Path, entry: Entry, kind: str, official: str) -> Record:
    data = (root / entry.image).read_bytes()
    width, height, orientation = jpeg_header(data)
    record = Record(
        entry,
        hashlib.sha256(data).hexdigest(),
        width,
        height,
        kind_list(kind),
        official,
    )
    if orientation not in (None, 1):
        record.flags.append("orientation")
    image = decode(data)
    if image is None:
        record.flags.append("unreadable")
        return record
    record.blocks = blocks(image)
    settings = SETTINGS[entry.category]
    parts, labels = find_parts(image, settings)
    record.parts = [
        {"box": list(part.box), "cut": part.cut, "touching": part.touching}
        for part in parts
    ]
    if not parts:
        record.flags.append("no-part")
    if settings.expected is not None and len(parts) != settings.expected:
        record.flags.append("part-count")
    if any(part.cut for part in parts):
        record.flags.append("part-cut")
    if any(part.touching for part in parts):
        record.flags.append("parts-touching")
    half = halve(image)
    record.background = cloth(half, [part["box"] for part in record.parts])
    if entry.category == TURNING and parts:
        _, above, below = pins_up(half, record.parts[0]["box"])
        record.pins = [above, below]
    if entry.label == "anomaly":
        read_mask(root, record, labels, (height, width))
    boxes = [part["box"] for part in record.parts]
    record.second = cloth_apart(half, boxes)
    record.part_colour = part_colour(
        half, boxes, [defect["box"] for defect in record.defects]
    )
    return record


def read_mask(
    root: Path, record: Record, labels: NDArray[np.int32], shape: tuple[int, int]
) -> None:
    if record.entry.mask is None:
        record.flags.append("mask-missing")
        return
    data = (root / record.entry.mask).read_bytes()
    record.mask_sha256 = hashlib.sha256(data).hexdigest()
    mask = decode(data, cv2.IMREAD_UNCHANGED)
    if mask is None or mask.ndim != 2:
        record.flags.append("mask-unreadable")
        return
    if mask.shape != shape:
        record.flags.append("mask-size")
        return
    names = CLASS_NAMES[record.entry.category]
    present = sorted(int(value) for value in np.unique(mask) if value)
    if not present:
        record.flags.append("mask-empty")
    if any(value > len(names) for value in present):
        record.flags.append("mask-unknown-class")
    elif {names[value - 1] for value in present} != set(record.kinds):
        record.flags.append("mask-kind-disagrees")
    defects = find_defects(mask, labels)
    record.defects = [
        {
            "box": list(defect.box),
            "area": defect.area,
            "classes": defect.classes,
            "parts": defect.parts,
        }
        for defect in defects
    ]
    if any(not defect.parts for defect in defects):
        record.flags.append("defect-off-part")
    if any(len(defect.parts) > 1 for defect in defects):
        record.flags.append("defect-between-parts")


def centred_hashes(records: list[Record]) -> dict[str, tuple[int, int]]:
    hashes: dict[str, tuple[int, int]] = {}
    for category in sorted({record.entry.category for record in records}):
        mine = [
            record
            for record in records
            if record.entry.category == category and record.blocks is not None
        ]
        if not mine:
            continue
        mean = sum(record.blocks for record in mine) // len(mine)
        for record in mine:
            hashes[record.entry.id] = (
                dhash_of(record.blocks),
                dhash_of(record.blocks - mean),
            )
    return hashes


def duplicate_pairs(
    records: list[Record],
    cosine: list[dict[str, Any]],
    verdicts: dict[tuple[str, str], str],
    cosine_limit: float,
    detail: list[dict[str, Any]] | None = None,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    hashes = centred_hashes(records)
    ids = sorted(hashes)
    categories = [name.split("/", 1)[0] for name in ids]
    raw = dhash_pairs(ids, categories, [hashes[name][0] for name in ids], DHASH_LIMIT)
    near = dhash_pairs(ids, categories, [hashes[name][1] for name in ids], DHASH_WATCH)
    distance = {(first, second): value for first, second, value in near}
    similarity = {(pair["a"], pair["b"]): pair["cosine"] for pair in cosine}
    fine = {(pair["a"], pair["b"]): pair["detail"] for pair in detail or []}
    same_bytes: dict[str, list[str]] = {}
    for record in records:
        same_bytes.setdefault(record.sha256, []).append(record.entry.id)
    identical = {
        (members[0], other)
        for members in map(sorted, same_bytes.values())
        for other in members[1:]
    }
    flagged: list[dict[str, Any]] = [
        {
            "a": key[0],
            "b": key[1],
            "same_bytes": key in identical,
            "dhash": distance.get(key),
            "cosine": similarity.get(key),
            "detail": fine.get(key),
            "verdict": verdicts.get(key),
        }
        for key in sorted(
            identical
            | {key for key, value in distance.items() if value <= DHASH_LIMIT}
            | {key for key, value in similarity.items() if value >= cosine_limit}
            | {key for key, value in fine.items() if value >= DETAIL_FLOOR}
        )
    ]
    by_category = sorted(set(categories))
    watch = {
        "whole-picture dhash at or under the limit": {
            category: sum(first.startswith(f"{category}/") for first, _, _ in raw)
            for category in by_category
        },
        f"centred dhash {DHASH_LIMIT + 1} to {DHASH_WATCH}": sum(
            DHASH_LIMIT < value <= DHASH_WATCH for value in distance.values()
        ),
        f"centred cosine {COSINE_WATCH} to {cosine_limit}": sum(
            value < cosine_limit for value in similarity.values()
        ),
        "flagged by category": {
            category: sum(str(pair["a"]).startswith(f"{category}/") for pair in flagged)
            for category in by_category
        },
        "flagged without a verdict": sum(
            pair["verdict"] is None and not pair["same_bytes"] for pair in flagged
        ),
    }
    return flagged, watch


def assemble(
    records: list[Record],
    sources: dict[str, Any],
    cosine: list[dict[str, Any]],
    cosine_limit: float,
    verdicts: dict[tuple[str, str], str] | None = None,
    detail: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    verdicts = verdicts or {}
    flagged, watch = duplicate_pairs(records, cosine, verdicts, cosine_limit, detail)
    joined = [(pair["a"], pair["b"]) for pair in flagged if pair["same_bytes"]] + [
        key for key, verdict in sorted(verdicts.items()) if verdict == "same"
    ]
    items = [
        Item(
            r.entry.id,
            r.entry.category,
            r.entry.label,
            features(r),
            None if r.pins is None else r.pins[0] > r.pins[1],
        )
        for r in records
    ]
    placement = place(items, joined, partners=True)
    counts: Counter[tuple[str, str, str]] = Counter(
        (r.entry.category, r.entry.label, placement.split[r.entry.id]) for r in records
    )
    hashes = centred_hashes(records)
    images = []
    for record in sorted(records, key=lambda item: item.entry.id):
        name = record.entry.id
        images.append(
            {
                "id": name,
                "category": record.entry.category,
                "label": record.entry.label,
                "kinds": record.kinds,
                "image": record.entry.image,
                "sha256": record.sha256,
                "mask": record.entry.mask,
                "mask_sha256": record.mask_sha256,
                "width": record.width,
                "height": record.height,
                "official": record.official,
                "split": placement.split[name],
                "group": placement.groups.get(name),
                "dhash": f"{hashes[name][0]:016x}" if name in hashes else None,
                "dhash_centred": f"{hashes[name][1]:016x}" if name in hashes else None,
                "parts": record.parts,
                "defects": record.defects,
                "flags": record.flags,
                "background": record.background,
                "background_second": record.second,
                "part_colour": record.part_colour,
                "pins": record.pins,
                "turned": None
                if record.pins is None
                else record.pins[0] > record.pins[1],
                "partner": placement.partners.get(name),
            }
        )
    return {
        "format": 1,
        "archive": {key: sources["archive"][key] for key in ("url", "size", "sha256")},
        "official_split": {key: sources["split"][key] for key in ("url", "sha256")},
        "seed": SEED,
        "quota": QUOTA,
        "draw": "calibration and test take turns, each in the seed's order: each "
        "held-out anomalous picture takes the unused normal group whose cloth is "
        "most alike by the five numbers of background, turned the same way",
        "without_partner": placement.without_partner,
        "duplicates": {
            "dhash_limit": DHASH_LIMIT,
            "cosine_limit": cosine_limit,
            "flagged": flagged,
            "just_outside": watch,
            "groups": len(set(placement.groups.values())),
            "overflow": placement.overflow,
        },
        "counts": {
            f"{category} {label} {split}": number
            for (category, label, split), number in sorted(counts.items())
        },
        "images": images,
    }


def serialise(manifest: dict[str, Any]) -> str:
    head = {key: value for key, value in manifest.items() if key != "images"}
    lines = [json.dumps(image, sort_keys=True) for image in manifest["images"]]
    text = json.dumps(head, indent=1, sort_keys=True)
    return text[:-2] + ',\n "images": [\n' + ",\n".join(lines) + "\n ]\n}\n"
