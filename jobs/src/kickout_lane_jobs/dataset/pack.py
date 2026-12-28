import hashlib
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from kickout_lane_jobs.dataset.images import decode

SIDE = 1024
MARGIN = 0.06
QUALITY = 85


def crop_box(parts: list[dict[str, Any]], width: int, height: int) -> list[int]:
    if not parts:
        return [0, 0, width, height]
    left = min(part["box"][0] for part in parts)
    top = min(part["box"][1] for part in parts)
    right = max(part["box"][0] + part["box"][2] for part in parts)
    bottom = max(part["box"][1] + part["box"][3] for part in parts)
    margin = int(MARGIN * max(right - left, bottom - top))
    left, top = max(0, left - margin), max(0, top - margin)
    right, bottom = min(width, right + margin), min(height, bottom + margin)
    return [left, top, right - left, bottom - top]


def target_size(width: int, height: int) -> tuple[int, int]:
    longest = max(width, height)
    if longest <= SIDE:
        return width, height
    return (width * SIDE + longest // 2) // longest, (
        height * SIDE + longest // 2
    ) // longest


def moved(box: list[int], crop: list[int], size: tuple[int, int]) -> list[int]:
    x, y, w, h = box
    scale_x, scale_y = (size[0], crop[2]), (size[1], crop[3])
    left = max(0, x - crop[0]) * scale_x[0] // scale_x[1]
    top = max(0, y - crop[1]) * scale_y[0] // scale_y[1]
    right = min(crop[2], x + w - crop[0]) * scale_x[0] // scale_x[1]
    bottom = min(crop[3], y + h - crop[1]) * scale_y[0] // scale_y[1]
    return [left, top, max(0, right - left), max(0, bottom - top)]


def pack_image(root: Path, image: dict[str, Any], folder: Path) -> dict[str, Any]:
    picture = decode((root / image["image"]).read_bytes())
    if picture is None:
        raise ValueError(f"{image['id']} cannot be decoded")
    crop = crop_box(image["parts"], image["width"], image["height"])
    x, y, w, h = crop
    size = target_size(w, h)
    small = cv2.resize(
        picture[y : y + h, x : x + w], size, interpolation=cv2.INTER_LINEAR_EXACT
    )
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
        "crop": crop,
        "size": list(size),
        "file": f"{stem}.jpg",
        "sha256": hashlib.sha256(data).hexdigest(),
        "parts": [
            {**part, "box": moved(part["box"], crop, size)} for part in image["parts"]
        ],
        "defects": [
            {**defect, "box": moved(defect["box"], crop, size)}
            for defect in image["defects"]
        ],
        "mask": None,
        "mask_sha256": None,
    }
    if image["mask"] is not None:
        mask = decode((root / image["mask"]).read_bytes(), cv2.IMREAD_UNCHANGED)
        if mask is None:
            raise ValueError(f"{image['id']} has an unreadable mask")
        binary = np.where(mask[y : y + h, x : x + w] > 0, 255, 0).astype(np.uint8)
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
