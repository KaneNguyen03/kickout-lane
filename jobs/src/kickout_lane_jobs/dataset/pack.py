import hashlib
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from kickout_lane_jobs.dataset.images import decode

SIDE = 1024
QUALITY = 75


def target_size(width: int, height: int) -> tuple[int, int]:
    longest = max(width, height)
    if longest <= SIDE:
        return width, height
    return (width * SIDE + longest // 2) // longest, (
        height * SIDE + longest // 2
    ) // longest


def scaled(box: list[int], source: tuple[int, int], size: tuple[int, int]) -> list[int]:
    x, y, w, h = box
    left, top = x * size[0] // source[0], y * size[1] // source[1]
    right = -(-(x + w) * size[0] // source[0])
    bottom = -(-(y + h) * size[1] // source[1])
    return [left, top, right - left, bottom - top]


def pack_image(root: Path, image: dict[str, Any], folder: Path) -> dict[str, Any]:
    picture = decode((root / image["image"]).read_bytes())
    if picture is None:
        raise ValueError(f"{image['id']} cannot be decoded")
    source = (image["width"], image["height"])
    size = target_size(*source)
    small = cv2.resize(picture, size, interpolation=cv2.INTER_LINEAR_EXACT)
    stem = f"{image['category']}/{image['label']}-{Path(image['image']).stem}"
    ok, encoded = cv2.imencode(
        ".jpg",
        small,
        [cv2.IMWRITE_JPEG_QUALITY, QUALITY, cv2.IMWRITE_JPEG_OPTIMIZE, 1],
    )
    if not ok:
        raise ValueError(f"{image['id']} cannot be encoded")
    data = encoded.tobytes()
    target = folder / f"{stem}.jpg"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    item: dict[str, Any] = {
        "id": image["id"],
        "category": image["category"],
        "label": image["label"],
        "kinds": image["kinds"],
        "source_sha256": image["sha256"],
        "size": list(size),
        "file": f"{stem}.jpg",
        "sha256": hashlib.sha256(data).hexdigest(),
        "parts": [
            {**part, "box": scaled(part["box"], source, size)}
            for part in image["parts"]
        ],
        "defects": [
            {**defect, "box": scaled(defect["box"], source, size)}
            for defect in image["defects"]
        ],
        "mask": None,
        "mask_sha256": None,
    }
    if image["mask"] is not None:
        mask = decode((root / image["mask"]).read_bytes(), cv2.IMREAD_UNCHANGED)
        if mask is None:
            raise ValueError(f"{image['id']} has an unreadable mask")
        binary = np.where(mask > 0, 255, 0).astype(np.uint8)
        small_mask = cv2.resize(binary, size, interpolation=cv2.INTER_NEAREST_EXACT)
        ok, encoded_mask = cv2.imencode(
            ".png", small_mask, [cv2.IMWRITE_PNG_COMPRESSION, 9]
        )
        if not ok:
            raise ValueError(f"{image['id']} mask cannot be encoded")
        mask_data = encoded_mask.tobytes()
        (folder / f"{stem}.png").write_bytes(mask_data)
        item["mask"] = f"{stem}.png"
        item["mask_sha256"] = hashlib.sha256(mask_data).hexdigest()
    return item


def remove_unlisted(folder: Path, listed: set[str]) -> list[str]:
    removed = []
    for path in sorted(folder.rglob("*")):
        name = path.relative_to(folder).as_posix()
        if path.suffix in {".jpg", ".png"} and path.is_file() and name not in listed:
            path.unlink()
            removed.append(name)
    return removed


def with_other_sources(
    previous: list[dict[str, Any]], visa: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    return visa + [entry for entry in previous if entry.get("source") != "VisA"]
