import json
import sys
from pathlib import Path

import cv2
import numpy as np
import timm
import torch
from kickout_lane_jobs.dataset.duplicates import (
    COSINE_WATCH,
    cosine_pairs,
    cosine_spread,
)
from kickout_lane_jobs.dataset.images import decode
from kickout_lane_jobs.dataset.inventory import list_images
from numpy.typing import NDArray
from safetensors.torch import load_file

MODEL = "mobilenetv3_small_100"
SIDE = 224
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
BATCH = 32


def prepared(path: Path) -> NDArray[np.float32]:
    image = decode(path.read_bytes())
    if image is None:
        raise ValueError(f"{path} cannot be decoded")
    small = cv2.resize(image, (SIDE, SIDE), interpolation=cv2.INTER_AREA)
    rgb = small[..., ::-1].astype(np.float32) / 255.0
    return np.asarray(((rgb - MEAN) / STD).transpose(2, 0, 1), dtype=np.float32)


def main(arguments: list[str]) -> int:
    root, weights, sources, output = (Path(argument) for argument in arguments)
    categories = tuple(json.loads(sources.read_text())["archive"]["categories"])
    model = timm.create_model(MODEL, pretrained=False, num_classes=0)
    state = {
        key: value
        for key, value in load_file(str(weights)).items()
        if not key.startswith("classifier.")
    }
    missing, unexpected = model.load_state_dict(state, strict=False)
    if missing or unexpected:
        raise ValueError(f"weights do not fit: {missing} {unexpected}")
    model.eval()
    entries = list_images(root, categories)
    rows = []
    with torch.inference_mode():
        for start in range(0, len(entries), BATCH):
            batch = np.stack(
                [
                    prepared(root / entry.image)
                    for entry in entries[start : start + BATCH]
                ]
            )
            features = model(torch.from_numpy(batch)).numpy().astype(np.float32)
            rows.append(features / np.linalg.norm(features, axis=1, keepdims=True))
    vectors = np.concatenate(rows)
    ids = [entry.id for entry in entries]
    names = [entry.category for entry in entries]
    pairs = cosine_pairs(ids, names, vectors, COSINE_WATCH)
    report = {
        "model": MODEL,
        "input": f"the whole picture resized to {SIDE} by {SIDE}, ImageNet mean, std",
        "features": int(vectors.shape[1]),
        "images": len(ids),
        "floor": COSINE_WATCH,
        "spread": cosine_spread(names, vectors),
        "pairs": [
            {"a": first, "b": second, "cosine": round(value, 4)}
            for first, second, value in pairs
        ],
    }
    output.write_text(json.dumps(report, indent=1) + "\n", encoding="utf-8")
    np.save(output.with_suffix(".npy"), vectors)
    output.with_suffix(".ids.json").write_text(json.dumps(ids) + "\n", encoding="utf-8")
    print(json.dumps({key: report[key] for key in ("images", "features", "spread")}))
    print(f"pairs at or above {COSINE_WATCH}: {len(pairs)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
