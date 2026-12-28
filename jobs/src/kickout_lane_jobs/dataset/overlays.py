import hashlib
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from kickout_lane_jobs.dataset.images import Image, decode

SEED = "kickout-lane-overlays-1"
REVIEW_SEED = "kickout-lane-review-1"
REVIEW_ALL = 50
REVIEW_SAMPLE = 20
ANOMALOUS = 12
NORMAL = 13
WIDTH = 1000
PART = (0, 200, 0)
TOUCHING = (0, 165, 255)
CUT = (255, 0, 255)
DEFECT = (0, 0, 255)


def key(seed: str, name: str) -> str:
    return hashlib.sha256(f"{seed}:{name}".encode()).hexdigest()


def choose(images: list[dict[str, Any]], seed: str = SEED) -> list[dict[str, Any]]:
    chosen = []
    for category in sorted({image["category"] for image in images}):
        for label, count in (("anomaly", ANOMALOUS), ("normal", NORMAL)):
            pool = [
                image
                for image in images
                if image["category"] == category and image["label"] == label
            ]
            pool.sort(key=lambda image: key(seed, image["id"]))
            chosen += pool[:count]
    return chosen


def draw(root: Path, image: dict[str, Any]) -> Image:
    picture = decode((root / image["image"]).read_bytes())
    if picture is None:
        raise ValueError(f"{image['id']} cannot be decoded")
    canvas = picture.copy()
    for number, part in enumerate(image["parts"]):
        x, y, w, h = part["box"]
        colour = TOUCHING if part["touching"] else CUT if part["cut"] else PART
        cv2.rectangle(canvas, (x, y), (x + w, y + h), colour, 5)
        cv2.putText(
            canvas,
            str(number),
            (x + 6, y + 34),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.1,
            colour,
            3,
        )
    for defect in image["defects"]:
        x, y, w, h = defect["box"]
        cv2.rectangle(canvas, (x - 3, y - 3), (x + w + 3, y + h + 3), DEFECT, 4)
    height = canvas.shape[0] * WIDTH // canvas.shape[1]
    return np.asarray(
        cv2.resize(canvas, (WIDTH, height), interpolation=cv2.INTER_AREA), np.uint8
    )


def write_overlays(
    images: list[dict[str, Any]], root: Path, folder: Path
) -> list[tuple[str, str]]:
    folder.mkdir(parents=True, exist_ok=True)
    written = []
    for number, image in enumerate(choose(images), start=1):
        name = f"{number:03d}-{image['id'].replace('/', '-')}.jpg"
        cv2.imwrite(
            str(folder / name), draw(root, image), [cv2.IMWRITE_JPEG_QUALITY, 85]
        )
        written.append((name, image["id"]))
    return written


def write_pairs(
    images: list[dict[str, Any]],
    pairs: list[dict[str, Any]],
    root: Path,
    folder: Path,
) -> list[str]:
    by_id = {image["id"]: image for image in images}
    folder.mkdir(parents=True, exist_ok=True)
    written = []
    for number, pair in enumerate(pairs, start=1):
        sides = []
        for name in (pair["a"], pair["b"]):
            picture = decode((root / by_id[name]["image"]).read_bytes())
            if picture is None:
                raise ValueError(f"{name} cannot be decoded")
            width = picture.shape[1] * 600 // picture.shape[0]
            side = cv2.resize(picture, (width, 600), interpolation=cv2.INTER_AREA)
            cv2.putText(
                side, name, (10, 34), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 2
            )
            sides.append(side)
        file = f"pair-{number:03d}.jpg"
        cv2.imwrite(
            str(folder / file), np.hstack(sides), [cv2.IMWRITE_JPEG_QUALITY, 85]
        )
        written.append(file)
    return written


def review_set(
    flagged: list[dict[str, Any]], cosine: list[dict[str, Any]], limit: float
) -> list[dict[str, Any]]:
    chosen = [
        {**pair, "reason": "flagged by the cosine"}
        for pair in flagged
        if pair["cosine"] is not None and pair["cosine"] >= limit
    ]
    chosen += [
        {"a": pair["a"], "b": pair["b"], "dhash": None, "cosine": pair["cosine"]}
        | {
            "same_bytes": False,
            "verdict": None,
            "reason": "just under the cosine limit",
        }
        for pair in cosine
        if pair["cosine"] < limit
    ]
    by_category: dict[str, list[dict[str, Any]]] = {}
    for pair in flagged:
        if pair["cosine"] is None or pair["cosine"] < limit:
            by_category.setdefault(str(pair["a"]).split("/", 1)[0], []).append(pair)
    for _, pairs in sorted(by_category.items()):
        if len(pairs) <= REVIEW_ALL:
            chosen += [{**pair, "reason": "flagged by the dHash"} for pair in pairs]
            continue
        pairs.sort(key=lambda pair: key(REVIEW_SEED, f"{pair['a']} {pair['b']}"))
        chosen += [
            {**pair, "reason": f"a seeded {REVIEW_SAMPLE} of {len(pairs)} dHash flags"}
            for pair in pairs[:REVIEW_SAMPLE]
        ]
    return chosen
