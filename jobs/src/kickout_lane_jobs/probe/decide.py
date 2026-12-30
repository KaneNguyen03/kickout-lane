from typing import Any

import numpy as np

from kickout_lane_jobs.probe.places import KEPT, SLOTS
from kickout_lane_jobs.probe.rule import (
    Answer,
    Subject,
    live_subject,
    locator,
    noise_ranges,
)

THINGS = {"shot 1": 6, "shot 4": 6, "shot 5": 3}
WORDS = ("whole", "defective", "nothing")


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
        "shake": steady["shake"],
    }


def a_floor_would_do(empty: dict[str, Any], laid: dict[str, Any]) -> bool:
    usual = np.median([frame["threshold"] for frame in empty["frames"]])
    lowest = min(frame["threshold"] for frame in laid["frames"])
    return bool(2 * usual <= lowest)


def two(reading: dict[str, Any], what: str) -> list[tuple[int, dict[str, Any]]]:
    readers = reading.get(what, [])
    if len(readers) != 2:
        raise SystemExit(f"{what}: two readers are needed, and {len(readers)} are here")
    return list(enumerate(readers, 1))


def word_for(reading: dict[str, Any], name: str, number: int) -> tuple[str, set[int]]:
    words: set[str] = set()
    off: set[int] = set()
    for which, reader in two(reading, "overlays"):
        said = reader.get(name, {}).get(str(number))
        listed: list[Any] = said if isinstance(said, list) else []
        word, frames = (listed or [""])[0], listed[1:]
        if word not in WORDS or any(f not in range(1, SLOTS + 1) for f in frames):
            raise SystemExit(
                f"{name}, place {number}: reader {which} of the overlays gives no "
                f"list of one word ({', '.join(WORDS)}) and frames from 1 to {SLOTS}"
            )
        words.add(word)
        off.update(frames)
    return (words.pop() if len(words) == 1 else "nothing"), off


def told_by_the_worse(
    name: str, crops: dict[str, Any], word: dict[int, str], reading: dict[str, Any]
) -> int:
    right = []
    for which, reader in two(reading, "crops"):
        for crop in crops:
            if reader.get(crop) not in WORDS:
                raise SystemExit(
                    f"{name}, crop {crop}: reader {which} of the crops gives none "
                    f"of the words {', '.join(WORDS)}"
                )
        right.append(
            sum(
                reader[crop] == word[number] != "nothing"
                for crop, (_, number) in crops.items()
            )
        )
    return min(right)


def subject_of(name: str, clip: dict[str, Any], reading: dict[str, Any]) -> Subject:
    span = clip["spans"]["laid" if name == "shot 5" else "whole"]
    word: dict[int, str] = {}
    widths: list[float] = []
    for place in span["places"]:
        number = place["number"]
        word[number], off = word_for(reading, name, number)
        boxes = [
            frame["boxes"][str(number)]
            for slot, frame in enumerate(span["frames"], 1)
            if str(number) in frame["boxes"] and slot not in off
        ]
        if word[number] != "nothing" and len(boxes) >= KEPT:
            widths.append(float(np.median([box[2] for box in boxes])))
    if len(widths) > THINGS[name]:
        raise SystemExit(f"{name}: more cashews are named than lie there")
    ghosts = list(word.values()).count("nothing")
    if name == "shot 5" and not a_floor_would_do(clip["spans"]["empty"], span):
        ghosts = max(ghosts, len(clip["spans"]["empty"]["places"]))
    return Subject(
        THINGS[name],
        len(widths),
        ghosts,
        float(np.median(widths)) if widths else 0.0,
        told_by_the_worse(name, clip["crops"], word, reading),
    )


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
