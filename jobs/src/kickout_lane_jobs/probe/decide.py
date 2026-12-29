from typing import Any

import numpy as np

from kickout_lane_jobs.probe.places import GHOST, KEPT
from kickout_lane_jobs.probe.rule import (
    Answer,
    Subject,
    live_subject,
    locator,
    noise_ranges,
)

THINGS = {"shot 1": 6, "shot 4": 6, "shot 5": 3}
ROWS = {"whole", "defective"}


def noise_of_phone(clips: dict[str, Any]) -> dict[str, float] | None:
    shots = [clips.get(f"shot {number}", {"refused": ""}) for number in (1, 2, 3)]
    if any("refused" in shot for shot in shots):
        return None
    steady, dim, moving = shots

    def sharpness(shot: dict[str, Any]) -> float:
        return float(shot["gate_sharpness"] / shot["brightness"] ** 2)

    return {
        "dim": dim["brightness"] / steady["brightness"],
        "blur": sharpness(moving) / sharpness(steady),
        "noise": dim["noise"],
        "shake": moving["shake"],
    }


def a_floor_would_do(empty: dict[str, Any], laid: dict[str, Any]) -> bool:
    highest = max(frame["threshold"] for frame in empty["frames"])
    lowest = min(frame["threshold"] for frame in laid["frames"])
    return bool(2 * highest <= lowest)


def subject_of(name: str, clip: dict[str, Any], reading: dict[str, Any]) -> Subject:
    rows = reading["rows"].get(name, {})
    span = clip["spans"]["laid" if name == "shot 5" else "whole"]
    word = {place["number"]: rows.get(str(place["number"])) for place in span["places"]}
    kept = [
        place
        for place in span["places"]
        if word[place["number"]] in ROWS and place["seen"] >= KEPT
    ]
    if len(kept) > THINGS[name]:
        raise SystemExit(f"{name}: more cashews are named than lie there")
    ghosts = sum(
        place["seen"] >= GHOST and word[place["number"]] not in ROWS
        for place in span["places"]
    )
    if name == "shot 5" and not a_floor_would_do(clip["spans"]["empty"], span):
        ghosts = max(ghosts, len(clip["spans"]["empty"]["places"]))
    truth = {
        crop: word[number]
        for crop, (_, number) in clip["crops"].items()
        if word[number] in ROWS
    }
    told = min(
        sum(reader.get(crop) == said for crop, said in truth.items())
        for reader in reading["readers"]
    )
    width = float(np.median([place["width"] for place in kept])) if kept else 0.0
    return Subject(THINGS[name], len(kept), ghosts, width, told)


def decided(clips: dict[str, Any], reading: dict[str, Any]) -> dict[str, Answer]:
    missing = [
        name
        for name in THINGS
        if name not in clips or "refused" in clips.get(name, {"refused": ""})
    ]
    none = Answer("not shown", f"no figure from {', '.join(missing)}")
    subjects = {
        name: subject_of(name, clips[name], reading)
        for name in THINGS
        if name not in missing
    }
    desk, card, sheet = (subjects.get(name) for name in THINGS)
    phone = noise_of_phone(clips)
    return {
        "the classical locator": locator(desk, sheet) if desk and sheet else none,
        "live mode aims at": (
            live_subject(desk, sheet, card) if desk and sheet and card else none
        ),
        "our noise ranges": (
            noise_ranges(phone)
            if phone
            else Answer("not shown", "no figure from shots 1 to 3")
        ),
    }
