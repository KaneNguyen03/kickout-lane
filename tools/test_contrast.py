from pathlib import Path

from contrast import (
    REPORT,
    TOKENS,
    blocks,
    failures,
    measure,
    schemes,
    token_rows,
)

repository = Path(__file__).resolve().parents[1]


def test_every_pair_meets_its_floor_in_both_schemes_and_on_the_photographs() -> None:
    _, found = measure(repository)

    assert found == []


def test_the_contrast_page_is_what_the_script_measures() -> None:
    text, _ = measure(repository)

    assert (repository / REPORT).read_text(encoding="utf-8") == text


def test_the_two_dark_blocks_agree() -> None:
    _, media, forced = blocks((repository / TOKENS).read_text(encoding="utf-8"))

    assert media == forced


def test_names_a_pair_that_falls_below_its_floor() -> None:
    text = (repository / TOKENS).read_text(encoding="utf-8")
    faded = text.replace("--text-muted: #4b5359;", "--text-muted: #9aa0a5;", 1)

    found = failures(token_rows(schemes(faded)), [])

    assert "text-muted on canvas: 2.30:1 in light" in found
