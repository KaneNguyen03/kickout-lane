import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
from numpy.typing import NDArray

TOKENS = Path("site/src/tokens.css")
PACK = Path("data/pack")
REPORT = Path("docs/design/contrast.md")
TEXT = 4.5
SHAPE = 3.0
FRAME = 0.06
SHARE = (5, 50, 95)

declaration = re.compile(r"--([a-z0-9-]+):\s*(#[0-9a-f]{6});")


@dataclass(frozen=True)
class Pair:
    foreground: str
    background: str
    least: float
    use: str


@dataclass(frozen=True)
class Region:
    name: str
    picture: str
    inside: bool


PAIRS = [
    Pair("text", "canvas", TEXT, "body text and headings on the page"),
    Pair("text", "surface", TEXT, "text on panels"),
    Pair("text", "raised", TEXT, "text on cards and controls"),
    Pair("text", "sunken", TEXT, "text in wells and table heads"),
    Pair("text-muted", "canvas", TEXT, "secondary text on the page"),
    Pair("text-muted", "surface", TEXT, "secondary text on panels"),
    Pair("text-muted", "raised", TEXT, "secondary text on cards"),
    Pair("text-muted", "sunken", TEXT, "secondary text in wells"),
    Pair("on-inverse", "inverse", TEXT, "primary buttons, the mode banner"),
    Pair("pass", "surface", TEXT, "the word PASS and its tick on panels"),
    Pair("pass", "canvas", TEXT, "the word PASS on the page"),
    Pair("text", "pass-tint", TEXT, "text in the Passed exit"),
    Pair("pass", "pass-tint", TEXT, "the Passed exit's label"),
    Pair("on-pass", "pass-fill", TEXT, "a PASS chip"),
    Pair("fail", "surface", TEXT, "the words FAIL and kicked out on panels"),
    Pair("fail", "canvas", TEXT, "the word FAIL on the page"),
    Pair("text", "fail-tint", TEXT, "text in the Kicked-out exit"),
    Pair("fail", "fail-tint", TEXT, "the Kicked-out exit's label"),
    Pair("on-fail", "fail-fill", TEXT, "a FAIL chip"),
    Pair("hold", "surface", TEXT, "the words HOLD and set aside on panels"),
    Pair("hold", "canvas", TEXT, "the word HOLD on the page"),
    Pair("text", "hold-tint", TEXT, "text in the Set-aside exit"),
    Pair("hold", "hold-tint", TEXT, "the Set-aside exit's label"),
    Pair("on-hold", "hold-fill", TEXT, "a HOLD chip"),
    Pair("example", "surface", TEXT, "the word Example on panels"),
    Pair("example", "example-tint", TEXT, "an example value's tag"),
    Pair("text", "example-tint", TEXT, "an example value"),
    Pair("on-stage", "stage", TEXT, "text on the stage"),
    Pair("on-stage-muted", "stage", TEXT, "secondary text on the stage"),
    Pair("on-stage", "belt", TEXT, "text on the belt"),
    Pair("on-stage-muted", "belt", TEXT, "secondary text on the belt"),
    Pair("on-stage-example", "stage", TEXT, "the word Example on the stage"),
    Pair("on-stage-example", "mark-halo", TEXT, "the stage's example label"),
    Pair("on-tag-seen", "tag-seen", TEXT, "a track's tag while it is collecting"),
    Pair("on-tag-pass", "tag-pass", TEXT, "a PASS tag on the stage"),
    Pair("on-tag-fail", "tag-fail", TEXT, "a FAIL tag on the stage"),
    Pair("on-tag-hold", "tag-hold", TEXT, "a HOLD tag on the stage"),
    Pair("line-strong", "canvas", SHAPE, "control borders, slider tracks on the page"),
    Pair("line-strong", "surface", SHAPE, "control borders on panels"),
    Pair("line-strong", "raised", SHAPE, "control borders on cards"),
    Pair("focus", "canvas", SHAPE, "the focus ring on the page"),
    Pair("focus", "surface", SHAPE, "the focus ring on panels"),
    Pair("hold", "surface", SHAPE, "the 1 px border that edges a HOLD chip"),
    Pair("pass-fill", "surface", SHAPE, "a PASS chip's edge on panels"),
    Pair("fail-fill", "surface", SHAPE, "a FAIL chip's edge on panels"),
    Pair("mark-seen", "mark-halo", SHAPE, "a box's two tones, collecting"),
    Pair("mark-pass", "mark-halo", SHAPE, "a box's two tones, PASS"),
    Pair("mark-fail", "mark-halo", SHAPE, "a box's two tones, FAIL"),
    Pair("mark-hold", "mark-halo", SHAPE, "a box's two tones, HOLD"),
    Pair("mark-pass", "stage", SHAPE, "a PASS box on the empty belt"),
    Pair("mark-fail", "stage", SHAPE, "a FAIL box on the empty belt"),
    Pair("mark-hold", "stage", SHAPE, "a HOLD box on the empty belt"),
]

REGIONS = [
    Region("candle wax", "candle/anomaly-097.jpg", True),
    Region("black cloth under candles", "candle/anomaly-097.jpg", False),
    Region("green capsules", "capsules/anomaly-059.jpg", True),
    Region("grey cloth under capsules", "capsules/anomaly-059.jpg", False),
    Region("cashew", "cashew/anomaly-032.jpg", True),
    Region("black grain under cashews", "cashew/anomaly-032.jpg", False),
    Region("blue board", "pcb1/anomaly-013.jpg", True),
    Region("grey cloth under boards", "pcb1/anomaly-013.jpg", False),
]

MARKS = ["mark-seen", "mark-pass", "mark-fail", "mark-hold"]
TAGS = ["tag-seen", "tag-pass", "tag-fail", "tag-hold"]


def blocks(text: str) -> tuple[dict[str, str], dict[str, str], dict[str, str]]:
    light_start = text.index(":root {")
    media_start = text.index("@media (prefers-color-scheme: dark)")
    forced_start = text.index(':root[data-scheme="dark"] {')
    light = dict(declaration.findall(text[light_start:media_start]))
    media = dict(declaration.findall(text[media_start:forced_start]))
    forced = dict(declaration.findall(text[forced_start:]))
    return light, media, forced


def schemes(text: str) -> dict[str, dict[str, str]]:
    light, _, forced = blocks(text)
    return {"light": light, "dark": light | forced}


def channel(value: float) -> float:
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def luminance(colour: str) -> float:
    red, green, blue = (int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5))
    return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)


def ratio(first: float, second: float) -> float:
    high, low = max(first, second), min(first, second)
    return (high + 0.05) / (low + 0.05)


def rounded_down(value: float) -> str:
    return f"{int(value * 100) / 100:.2f}:1"


def pixel_luminance(picture: NDArray[np.uint8]) -> NDArray[np.float64]:
    values = picture.astype(np.float64) / 255
    linear = np.where(
        values <= 0.04045, values / 12.92, ((values + 0.055) / 1.055) ** 2.4
    )
    weights = np.array([0.0722, 0.7152, 0.2126])
    return np.asarray(linear @ weights, dtype=np.float64)


def region_mask(region: Region, height: int, width: int) -> NDArray[np.bool_]:
    items = json.loads((PACK / "pack.json").read_text(encoding="utf-8"))
    item = next(entry for entry in items if entry["file"] == region.picture)
    parts = np.zeros((height, width), dtype=np.bool_)
    for part in item["parts"]:
        x, y, w, h = part["box"]
        parts[y + h // 4 : y + h - h // 4, x + w // 4 : x + w - w // 4] = True
    if region.inside:
        return parts
    edge = int(min(height, width) * FRAME)
    frame = np.zeros((height, width), dtype=np.bool_)
    frame[:edge] = frame[-edge:] = True
    frame[:, :edge] = frame[:, -edge:] = True
    return frame


def region_levels(region: Region) -> list[float]:
    read = cv2.imread(str(PACK / region.picture), cv2.IMREAD_COLOR)
    if read is None:
        raise FileNotFoundError(PACK / region.picture)
    picture = np.asarray(read, dtype=np.uint8)
    height, width = picture.shape[:2]
    values = pixel_luminance(picture)[region_mask(region, height, width)]
    return [float(np.percentile(values, share)) for share in SHARE]


def token_rows(tokens: dict[str, dict[str, str]]) -> list[tuple[Pair, float, float]]:
    return [
        (
            pair,
            ratio(
                luminance(tokens["light"][pair.foreground]),
                luminance(tokens["light"][pair.background]),
            ),
            ratio(
                luminance(tokens["dark"][pair.foreground]),
                luminance(tokens["dark"][pair.background]),
            ),
        )
        for pair in PAIRS
    ]


def photo_rows(
    tokens: dict[str, str], levels: dict[str, list[float]]
) -> list[tuple[str, str, float]]:
    halo = luminance(tokens["mark-halo"])
    rows = []
    for name, found in levels.items():
        for mark in MARKS + TAGS:
            own = luminance(tokens[mark])
            worst = min(max(ratio(own, level), ratio(halo, level)) for level in found)
            rows.append((name, mark, worst))
    return rows


def failures(
    rows: list[tuple[Pair, float, float]], photos: list[tuple[str, str, float]]
) -> list[str]:
    found = [
        f"{pair.foreground} on {pair.background}: {rounded_down(value)} in {scheme}"
        for pair, light, dark in rows
        for scheme, value in (("light", light), ("dark", dark))
        if value < pair.least
    ]
    found += [
        f"{mark} on {name}: {rounded_down(value)}"
        for name, mark, value in photos
        if value < SHAPE
    ]
    return found


def report(
    rows: list[tuple[Pair, float, float]],
    photos: list[tuple[str, str, float]],
    levels: dict[str, list[float]],
) -> str:
    lines = [
        "# Contrast of the design tokens",
        "",
        "Written by `uv run python tools/contrast.py --write` from "
        "[`site/src/tokens.css`](../../site/src/tokens.css) and the test pack's "
        "pictures; `tools/test_contrast.py` fails when this page and the script "
        "disagree or when a pair falls below its floor. Ratios use the WCAG 2.2 "
        "relative-luminance formula and are rounded down. Text needs 4.5:1; "
        "boxes, chip edges, control borders and the focus ring need 3:1 "
        "(WCAG 2.2, 1.4.3 and 1.4.11).",
        "",
        "## Tokens, in both schemes",
        "",
        "| Foreground on background | Used for | Floor | Light | Dark |",
        "| --- | --- | --- | --- | --- |",
    ]
    lines += [
        f"| `{pair.foreground}` on `{pair.background}` | {pair.use} | "
        f"{pair.least:g}:1 | {rounded_down(light)} | {rounded_down(dark)} |"
        for pair, light, dark in rows
    ]
    worst_light = min(rows, key=lambda row: row[1] / row[0].least)
    worst_dark = min(rows, key=lambda row: row[2] / row[0].least)
    lines += [
        "",
        f"Closest to its floor in the light scheme: `{worst_light[0].foreground}` on "
        f"`{worst_light[0].background}`, {rounded_down(worst_light[1])}. In the dark "
        f"scheme: `{worst_dark[0].foreground}` on `{worst_dark[0].background}`, "
        f"{rounded_down(worst_dark[2])}.",
        "",
        "## Boxes and tags on the photographs",
        "",
        "The stage keeps its own colours in both schemes. A box is drawn in two "
        "tones, its colour over a dark halo (`mark-halo`), and a tag is a solid chip "
        "with the same halo round it, so one of the two tones always stands out "
        "from the picture. Each region below is read from a test-pack picture: the "
        "middle half of every part box, or a frame 6 % of the shorter side round "
        "the picture's edge. Its 5th, 50th and 95th percentiles of luminance stand "
        "for its shadows, its body and its highlights; the table gives, for each "
        "mark, the weakest of the three, taking the better of its two tones.",
        "",
        "| Region | Picture | Luminance at 5 %, 50 %, 95 % | "
        + " | ".join(f"`{mark}`" for mark in MARKS + TAGS)
        + " |",
        "| --- | --- | --- | " + " | ".join("---" for _ in MARKS + TAGS) + " |",
    ]
    pictures = {region.name: region.picture for region in REGIONS}
    for name, found in levels.items():
        values = [value for region, _, value in photos if region == name]
        shares = ", ".join(f"{level:.3f}" for level in found)
        lines.append(
            f"| {name} | `data/pack/{pictures[name]}` | {shares} | "
            + " | ".join(rounded_down(value) for value in values)
            + " |"
        )
    worst_photo = min(photos, key=lambda row: row[2])
    lines += [
        "",
        f"Weakest on a photograph: `{worst_photo[1]}` on {worst_photo[0]}, "
        f"{rounded_down(worst_photo[2])}.",
        "",
    ]
    return "\n".join(lines)


def measure(root: Path) -> tuple[str, list[str]]:
    text = (root / TOKENS).read_text(encoding="utf-8")
    _, media, forced = blocks(text)
    tokens = schemes(text)
    rows = token_rows(tokens)
    levels = {region.name: region_levels(region) for region in REGIONS}
    photos = photo_rows(tokens["light"], levels)
    found = failures(rows, photos)
    if media != forced:
        found.append("the two dark blocks of the tokens differ")
    return report(rows, photos, levels), found


def main(arguments: list[str]) -> int:
    text, found = measure(Path.cwd())
    if "--write" in arguments:
        (Path.cwd() / REPORT).write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)
    for line in found:
        sys.stderr.write(f"below its floor: {line}\n")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
