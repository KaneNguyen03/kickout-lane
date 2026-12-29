from dataclasses import dataclass, field

import numpy as np

from kickout_lane_jobs.dataset.boxes import (
    Box,
    Settings,
    find_parts,
    foreground_score,
    otsu,
)
from kickout_lane_jobs.dataset.images import Image, halve

SLOTS = 12
SAME = 0.3
KEPT = 9
GHOST = 3
Shift = tuple[float, float]
LOCATOR = Settings(expected=None, smallest=0.002)


@dataclass
class Place:
    number: int
    boxes: dict[int, Box] = field(default_factory=dict)

    @property
    def last(self) -> Box:
        return self.boxes[max(self.boxes)]

    @property
    def width(self) -> float:
        return float(np.median([box[2] for box in self.boxes.values()]))


def chosen(times: tuple[float, ...], start: float, end: float) -> list[int]:
    clock = np.asarray(times)
    share = (end - start) / SLOTS
    return [
        int(np.abs(clock - (start + (slot + 0.5) * share)).argmin())
        for slot in range(SLOTS)
    ]


def boxes_on(image: Image) -> list[Box]:
    return [part.box for part in find_parts(image, LOCATOR)[0] if not part.cut]


def threshold_on(image: Image) -> int:
    return otsu(foreground_score(halve(image)))


def overlap(first: Box, second: Box) -> float:
    width = min(first[0] + first[2], second[0] + second[2]) - max(first[0], second[0])
    height = min(first[1] + first[3], second[1] + second[3]) - max(first[1], second[1])
    shared = max(0, width) * max(0, height)
    return shared / (first[2] * first[3] + second[2] * second[3] - shared)


def shifted(box: Box, shift: Shift) -> Box:
    return (box[0] + round(shift[0]), box[1] + round(shift[1]), box[2], box[3])


def linked(found: list[list[Box]], at: list[Shift]) -> list[Place]:
    places: list[Place] = []
    for slot, boxes in enumerate(found):

        def carried(place: Place, now: int = slot) -> Box:
            then = at[max(place.boxes)]
            return shifted(place.last, (at[now][0] - then[0], at[now][1] - then[1]))

        pairs = sorted(
            (
                (overlap(carried(place), box), place.number, index)
                for place in places
                for index, box in enumerate(boxes)
            ),
            reverse=True,
        )
        taken: set[int] = set()
        for share, number, index in pairs:
            place = places[number - 1]
            if share >= SAME and index not in taken and slot not in place.boxes:
                place.boxes[slot] = boxes[index]
                taken.add(index)
        for index, box in enumerate(boxes):
            if index not in taken:
                places.append(Place(len(places) + 1, {slot: box}))
    return places
