import hashlib
import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

Image = NDArray[np.uint8]


def load(folder: Path, name: str, width: int, height: int) -> Image:
    data = np.frombuffer((folder / name).read_bytes(), dtype=np.uint8)
    return data.reshape(height, width, 3).copy()


def jpeg(clean: Image, quality: float) -> Image:
    bgr = np.ascontiguousarray(clean[:, :, ::-1])
    ok, encoded = cv2.imencode(".jpg", bgr, [cv2.IMWRITE_JPEG_QUALITY, int(quality)])
    if not ok:
        raise ValueError("OpenCV could not encode")
    decoded = cv2.imdecode(encoded, cv2.IMREAD_COLOR)
    if decoded is None:
        raise ValueError("OpenCV could not decode")
    return np.ascontiguousarray(np.asarray(decoded, dtype=np.uint8)[:, :, ::-1])


def noise(clean: Image, level: float, seed: int) -> Image:
    rng = np.random.default_rng(seed)
    noisy = clean.astype(np.float64) + rng.normal(0.0, level, clean.shape)
    return np.clip(np.round(noisy), 0, 255).astype(np.uint8)


def disc(clean: Image, radius: float) -> Image:
    size = 2 * int(np.ceil(radius)) + 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size)).astype(
        np.float64
    )
    kernel /= kernel.sum()
    out = cv2.filter2D(clean, -1, kernel, borderType=cv2.BORDER_REPLICATE)
    return np.asarray(out, dtype=np.uint8)


def line(clean: Image, length: float) -> Image:
    width = int(np.ceil(length)) + 1
    kernel = np.ones((1, width), dtype=np.float64) / width
    out = cv2.filter2D(clean, -1, kernel, borderType=cv2.BORDER_REPLICATE)
    return np.asarray(out, dtype=np.uint8)


def gradients(image: Image) -> tuple[float, float]:
    grey = image[:, :, 1].astype(np.float64)
    across = float((np.diff(grey, axis=1) ** 2).mean())
    down = float((np.diff(grey, axis=0) ** 2).mean())
    return across, down


def laplacian_variance(image: Image) -> float:
    grey = image[:, :, 1].astype(np.float64)
    return float(cv2.Laplacian(grey, cv2.CV_64F).var())


def describe(image: Image, clean: Image) -> dict[str, float]:
    across, down = gradients(image)
    clean_across, clean_down = gradients(clean)
    residual = image.astype(np.float64) - clean.astype(np.float64)
    return {
        "mean_shift": round(float(residual.mean()), 3),
        "residual_spread": round(float(residual.std()), 3),
        "clipped_share": round(float(((image == 0) | (image == 255)).mean()), 4),
        "gradient_kept_across": round(across / clean_across, 3),
        "gradient_kept_down": round(down / clean_down, 3),
        "laplacian_variance": round(laplacian_variance(image), 1),
    }


def compare(folder: Path) -> dict[str, Any]:
    """Each degradation of ours beside OpenCV's at a like strength."""
    index = json.loads((folder / "index.json").read_text(encoding="utf-8"))
    crops = {crop["name"]: crop for crop in index["crops"]}
    rows = []
    for output in index["outputs"]:
        crop = crops[output["crop"]]
        size = (crop["width"], crop["height"])
        clean = load(folder, f"{crop['name']}-clean.rgb", *size)
        ours = load(folder, output["file"], *size)
        value = float(output["value"])
        kind = output["kind"]
        if kind == "jpeg":
            theirs = jpeg(clean, value)
        elif kind == "noise":
            theirs = noise(clean, value, 6)
        elif kind == "defocus":
            theirs = disc(clean, value)
        else:
            theirs = line(clean, value)
        difference = np.abs(ours.astype(np.int64) - theirs.astype(np.int64))
        rows.append(
            {
                "crop": crop["name"],
                "kind": kind,
                "level": output["level"],
                "value": value,
                "same_bytes_share": round(float((difference == 0).mean()), 4),
                "largest_difference": int(difference.max()),
                "ours": describe(ours, clean),
                "opencv": describe(theirs, clean),
            }
        )
    return {"opencv": cv2.__version__, "rows": rows}


def decoded_sources(pack: Path) -> dict[str, Any]:
    """OpenCV's decoded pixels of every pack picture, by SHA-256, as RGB."""
    items = json.loads((pack / "pack.json").read_text(encoding="utf-8"))
    rows = []
    for item in items:
        data = np.frombuffer((pack / item["file"]).read_bytes(), dtype=np.uint8)
        bgr = cv2.imdecode(data, cv2.IMREAD_COLOR)
        if bgr is None:
            raise ValueError(f"{item['file']} cannot be decoded")
        rgb = np.ascontiguousarray(np.asarray(bgr, dtype=np.uint8)[:, :, ::-1])
        digest = hashlib.sha256(rgb.tobytes()).hexdigest()
        rows.append(
            {"id": item["id"], "file": item["file"], "decoded_rgb_sha256": digest}
        )
    decoder = f"OpenCV {cv2.__version__} (libjpeg-turbo), cv2.IMREAD_COLOR, as RGB"
    return {"decoder": decoder, "pictures": rows}
