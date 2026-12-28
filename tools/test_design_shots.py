import json
from pathlib import Path

from design_shots import ALLOWED, LOOP, SHOTS, SHOTS_LIST, shown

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
