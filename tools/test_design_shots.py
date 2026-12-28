import json
import re
from pathlib import Path

from design_shots import ALLOWED, LOOP, SHOTS, SHOTS_LIST, own_entries, shown

repository = Path(__file__).resolve().parents[1]


def test_each_picture_of_ours_names_what_its_page_shows() -> None:
    entries = json.loads((repository / ALLOWED).read_text(encoding="utf-8"))
    listed = {e["path"]: e["shows"] for e in entries if e["source"] == "this project"}
    pages = {
        (SHOTS / f"{name}-{width}-{scheme}.jpg").as_posix(): page
        for name, page, width, _, scheme in SHOTS_LIST
    }
    pages[LOOP.as_posix()] = "loop.html"

    assert {path: listed.get(path) for path in pages} == {
        path: shown(repository, page) for path, page in pages.items()
    }


def test_the_mockups_take_every_length_from_the_tokens() -> None:
    css = (repository / "docs/design/mockups/mockups.css").read_text(encoding="utf-8")
    lines = [line for line in css.splitlines() if not line.startswith("@media")]
    raw = re.compile(r"(?<![\w-])-?\d*\.?\d+(px|rem|em|ch)\b")

    assert [line.strip() for line in lines if raw.search(line)] == []


def test_the_pictures_of_ours_on_the_list_are_exactly_those_allow_writes() -> None:
    entries = json.loads((repository / ALLOWED).read_text(encoding="utf-8"))
    listed = [e for e in entries if e["source"] == "this project"]

    assert listed == own_entries(repository)
