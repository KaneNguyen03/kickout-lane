import hashlib
import json
import re
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from kickout_lane_jobs.dataset.boxes import Box
from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.probe.clip import (
    REFUSALS,
    Clip,
    Refused,
    evenly,
    open_clip,
    pictures,
)
from kickout_lane_jobs.probe.measures import Meter, path_of, summary, working_size
from kickout_lane_jobs.probe.page import page_of
from kickout_lane_jobs.probe.places import (
    GHOST,
    KEPT,
    Place,
    Shift,
    boxes_on,
    chosen,
    linked,
    threshold_on,
)

SHOT = re.compile(r"(?:shot[-_ ]?)?([1-5])", re.IGNORECASE)
TRIM = 1.0
LEAST_SECONDS = {"1": 8, "2": 8, "3": 8, "4": 6, "5": 12}
MARGIN = 0.15
CROP_SIDE = 640
INK = (255, 255, 255)
HALO = (0, 0, 0)

Picked = dict[int, Image]


class Misplaced(Exception):
    pass


def outside_a_repository(path: Path) -> Path:
    real = path.resolve()
    if any((folder / ".git").exists() for folder in (real, *real.parents)):
        raise Misplaced(
            "The clips and everything made from them stay out of every git "
            "repository. Name a folder outside one."
        )
    return real


def spans_of(shot: str | None, clip: Clip) -> dict[str, tuple[float, float]]:
    start, end = clip.times[0], clip.times[-1]
    if shot is None:
        trim = TRIM if end - start > 4 * TRIM else 0
        return {"whole": (start + trim, end - trim)}
    if end - start < LEAST_SECONDS[shot]:
        raise Refused("short")
    if shot == "5":
        return {
            "empty": (start + TRIM, start + 4 * TRIM),
            "laid": (end - 5 * TRIM, end - TRIM),
        }
    return {"whole": (start + TRIM, end - TRIM)}


def drawn(image: Image, boxes: list[tuple[str, Box]]) -> Image:
    canvas = image.copy()
    for colour, thick in ((HALO, 6), (INK, 2)):
        for _, (x, y, w, h) in boxes:
            cv2.rectangle(canvas, (x, y), (x + w, y + h), colour, thick)
    for label, (x, y, _, _) in boxes:
        top = max(0, y - 32)
        cv2.rectangle(canvas, (x, top), (x + 12 + 18 * len(label), top + 30), HALO, -1)
        at = (x + 6, top + 24)
        cv2.putText(canvas, label, at, cv2.FONT_HERSHEY_SIMPLEX, 0.9, INK, 2)
    return canvas


def save(path: Path, image: Image) -> None:
    ok, data = cv2.imencode(".jpg", image, [cv2.IMWRITE_JPEG_QUALITY, 88])
    if not ok:
        raise RuntimeError("a picture could not be encoded")
    path.write_bytes(data.tobytes())


def crop_of(image: Image, box: Box) -> Image:
    x, y, w, h = box
    across, down = round(w * MARGIN), round(h * MARGIN)
    part = image[max(0, y - down) : y + h + down, max(0, x - across) : x + w + across]
    scale = CROP_SIDE / max(part.shape[:2])
    size = (round(part.shape[1] * scale), max(1, round(part.shape[0] * scale)))
    return cv2.resize(part, size, interpolation=cv2.INTER_CUBIC).astype(image.dtype)


def crops(
    name: str, places: list[Place], frames: list[int], picked: Picked, out: Path
) -> dict[str, list[Any]]:
    key = {}
    for place in places:
        if len(place.boxes) >= KEPT:
            slot = min(place.boxes, key=lambda number: abs(number - len(frames) // 2))
            crop = crop_of(picked[frames[slot]], place.boxes[slot])
            word = hashlib.sha256(crop.tobytes()).hexdigest()[:8]
            save(out / f"{word}.jpg", crop)
            key[word] = [name, place.number]
    return key


def file_of(name: str, span: str, slot: int) -> str:
    return f"{name}-{span}-{slot:02}.jpg".replace(" ", "-")


def look(
    name: str,
    span: str,
    frames: list[int],
    clip: Clip,
    picked: Picked,
    at: dict[int, Shift],
    out: Path,
) -> tuple[dict[str, Any], list[Place]]:
    found = [boxes_on(picked[index]) for index in frames]
    places = linked(found, [at[index] for index in frames])
    rows = []
    for slot, index in enumerate(frames):
        shown = [(str(p.number), p.boxes[slot]) for p in places if slot in p.boxes]
        file = file_of(name, span, slot + 1)
        save(out / file, drawn(picked[index], shown))
        rows.append(
            {
                "frame": index,
                "seconds": round(clip.times[index] - clip.times[0], 3),
                "threshold": threshold_on(picked[index]),
                "boxes": {number: list(box) for number, box in shown},
                "overlay": file,
            }
        )
    seen = [
        {"number": p.number, "seen": len(p.boxes), "width": p.width}
        for p in places
        if len(p.boxes) >= GHOST
    ]
    return {"frames": rows, "places": seen}, places


def opened_at(shot: str | None, path: Path) -> tuple[Clip, dict[str, list[int]]]:
    clip = open_clip(path)
    if shot and clip.facts is None:
        raise Refused("another kind")
    spans = spans_of(shot, clip)
    return clip, {span: chosen(clip.times, *ends) for span, ends in spans.items()}


def hand_over(name: str, shot: str | None, path: Path, out: Path) -> dict[str, Any]:
    clip, spans = opened_at(shot, path)
    looked = {index for frames in spans.values() for index in frames}
    picked = {i: working_size(image) for i, _, image in pictures(clip, looked)}
    for span, frames in spans.items():
        for slot, index in enumerate(frames, 1):
            save(out / file_of(name, span, slot), picked[index])
    return {}


def read_clip(name: str, shot: str | None, path: Path, out: Path) -> dict[str, Any]:
    clip, spans = opened_at(shot, path)
    steady = evenly(clip.times)
    looked = {index for frames in spans.values() for index in frames}
    meter, readings, picked = Meter(), [], {}
    size, measured = (0, 0), set(steady)
    for index, seconds, image in pictures(clip, measured | looked):
        size = (image.shape[1], image.shape[0])
        small = working_size(image)
        if index in measured:
            readings.append(meter.read(small, seconds))
        if index in looked:
            picked[index] = small
    result: dict[str, Any] = {
        "size": list(size),
        "turn": clip.facts.turn if clip.facts else None,
        "checked": clip.facts is not None,
        "frames": len(clip.times),
        "seconds": round(clip.times[-1] - clip.times[0], 2),
        "rate": round(clip.rate, 2),
        "stated_rate": round(clip.stated_rate, 2),
        "longest_gap_ms": round(max(clip.gaps) * 1000),
        "late": round(clip.late, 3),
        "repeated": sum(reading.difference == 0 for reading in readings),
        "measured": len(readings),
        **{key: round(value, 3) for key, value in summary(readings).items()},
        "spans": {},
        "crops": {},
    }
    route = path_of(readings)
    near = {index: int(np.abs(np.array(steady) - index).argmin()) for index in looked}
    at = {index: (route[i][0], route[i][1]) for index, i in near.items()}
    for span, frames in spans.items():
        seen, places = look(name, span, frames, clip, picked, at, out)
        result["spans"][span] = seen
        if shot in ("1", "4") or span == "laid":
            result["crops"] |= crops(name, places, frames, picked, out / "crops")
    return result


def named(folder: Path) -> list[tuple[str, str | None, Path]]:
    files = sorted(
        path
        for path in folder.iterdir()
        if path.is_file() and not path.name.startswith(".")
    )
    shots = {path: SHOT.fullmatch(path.stem) for path in files}
    known = [(f"shot {m[1]}", m[1], path) for path, m in shots.items() if m]
    if len({name for name, _, _ in known}) < len(known):
        raise Misplaced("Two files carry the number of one shot.")
    others = [path for path, match in shots.items() if not match]
    return known + [
        (f"clip {number}", None, path) for number, path in enumerate(others, 1)
    ]


def intake(folder: Path, out: Path, only_pictures: bool = False) -> dict[str, Any]:
    folder, out = outside_a_repository(folder), outside_a_repository(out)
    if out.exists() and any(out.iterdir()):
        raise Misplaced("The folder for the page is not empty. Name a new one.")
    (out if only_pictures else out / "crops").mkdir(parents=True, exist_ok=True)
    read = hand_over if only_pictures else read_clip
    clips: dict[str, Any] = {}
    for name, shot, path in named(folder):
        try:
            clips[name] = read(name, shot, path, out)
            print(f"{name}: read", flush=True)
        except Refused as refused:
            clips[name] = {"refused": refused.reason}
            print(f"{name}: {refused.english} {refused.vietnamese}", flush=True)
    if only_pictures:
        return clips
    figures = json.dumps(clips, indent=1) + "\n"
    (out / "figures.json").write_text(figures, encoding="utf-8")
    (out / "page.html").write_text(page_of(clips, REFUSALS), encoding="utf-8")
    return clips
