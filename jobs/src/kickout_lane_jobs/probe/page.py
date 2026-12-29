from html import escape
from typing import Any

from kickout_lane_jobs.probe.decide import noise_of_phone
from kickout_lane_jobs.probe.places import KEPT, SLOTS
from kickout_lane_jobs.probe.rule import OURS

STYLE = """
body { font: 16px/1.5 system-ui, sans-serif; margin: 2rem auto; max-width: 75rem }
table { border-collapse: collapse; margin: 1rem 0 }
th, td { border: 1px solid #999; padding: .3rem .6rem; text-align: left }
figure { display: inline-block; margin: .25rem; width: 23% }
img { width: 100% }
"""
FACTS = {
    "size": "picture, turned upright",
    "turn": "turn written in the file",
    "frames": "pictures",
    "seconds": "seconds",
    "rate": "pictures a second, by their own times",
    "stated_rate": "pictures a second, as the file says",
    "longest_gap_ms": "longest gap, ms",
    "late": "share of gaps over 1.5 times the usual",
    "repeated": "the same picture again",
    "measured": "pictures measured, at most 30 a second",
    "brightness": "brightness, 160 x 120",
    "gate_sharpness": "Laplacian variance, 160 x 120",
    "sharpness": "Laplacian variance, 1,280 px",
    "difference": "frame difference, 160 x 120",
    "speed": "movement, px a thirtieth of a second",
    "noise": "noise",
    "shake": "shake, px",
}


def table(rows: list[list[str]]) -> str:
    head, *body = rows
    lines = ["<tr>" + "".join(f"<th>{escape(c)}</th>" for c in head) + "</tr>"]
    lines += [
        "<tr>" + "".join(f"<td>{escape(cell)}</td>" for cell in row) + "</tr>"
        for row in body
    ]
    return "<table>" + "\n".join(lines) + "</table>"


def shown(value: object) -> str:
    if value is None:
        return "not checked"
    return " x ".join(map(str, value)) if isinstance(value, list) else str(value)


def looked_at(name: str, clip: dict[str, Any]) -> str:
    out = [f"<h2>{escape(name)}</h2>"]
    for span, seen in clip["spans"].items():
        rows = [["place", f"seen in, of {SLOTS}", "width, px"]]
        rows += [
            [str(place["number"]), str(place["seen"]), str(place["width"])]
            for place in seen["places"]
        ]
        counts = ", ".join(str(len(frame["boxes"])) for frame in seen["frames"])
        levels = ", ".join(str(frame["threshold"]) for frame in seen["frames"])
        out += [
            f"<h3>{escape(span)}</h3>",
            f"<p>Boxes frame by frame: {counts}. A place counts from {KEPT}.</p>",
            f"<p>The locator's threshold, frame by frame: {levels}.</p>",
            table(rows),
            *(
                f'<figure><img src="{escape(frame["overlay"])}" '
                f'alt="{len(frame["boxes"])} boxes">'
                f"<figcaption>frame {frame['frame']}, {frame['seconds']} s"
                "</figcaption></figure>"
                for frame in seen["frames"]
            ),
        ]
    return "\n".join(out)


def page_of(clips: dict[str, Any], refusals: dict[str, tuple[str, str]]) -> str:
    read = {name: clip for name, clip in clips.items() if "refused" not in clip}
    phone = noise_of_phone(clips)
    levels = [["", "this phone", "our clean", "mild", "moderate", "severe"]]
    levels += [
        [kind, "no figure" if phone is None else f"{phone[kind]:.2f}", *ours]
        for kind, ours in OURS.items()
    ]
    facts = [["", *read]] + [
        [words, *(shown(clip[key]) for clip in read.values())]
        for key, words in FACTS.items()
    ]
    refused = "".join(
        f"<li><b>{escape(name)}</b>: {escape(refusals[clip['refused']][0])}"
        f'<br><span lang="vi">{escape(refusals[clip["refused"]][1])}</span></li>'
        for name, clip in clips.items()
        if "refused" in clip
    )
    return "\n".join(
        [
            "<!doctype html>",
            '<html lang="en"><meta charset="utf-8"><title>Clips</title>',
            f"<style>{STYLE}</style>",
            "<h1>What the clips hold</h1>",
            "<p>Private: this page and its pictures stay where the clips are.</p>",
            f"<h2>Refused</h2><ul>{refused}</ul>" if refused else "",
            "<h2>Beside our levels</h2>",
            table(levels),
            "<h2>Figures</h2>",
            table(facts),
            *(looked_at(name, clip) for name, clip in read.items()),
            "</html>",
        ]
    )
