import json
from pathlib import Path

import pytest
from kickout_lane_jobs.dataset import __main__ as dataset
from kickout_lane_jobs.dataset.archive import Pin
from kickout_lane_jobs.dataset.inventory import Entry
from test_inventory import plant, tree


def never_read(*_: object) -> None:
    raise AssertionError("the build read a picture")


def stage(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    root = tmp_path / "visa"
    committed = tree(root)
    for image in committed:
        image["kinds"] = [] if "normal" in str(image["id"]) else ["wax"]
    manifest = tmp_path / "manifest.json"
    manifest.write_text(json.dumps({"images": committed}), encoding="utf-8")
    sources = tmp_path / "sources.json"
    sources.write_text(json.dumps({"split": {}}), encoding="utf-8")
    pin = Pin("https://example.org/visa.tar", 1, "0" * 64, ("candle",))

    def kinds_of(entries: list[Entry], _: Path) -> tuple[dict[str, str], list[str]]:
        return {e.id: "normal" if e.label == "normal" else "wax" for e in entries}, []

    def splits_of(entries: list[Entry], _: str) -> tuple[dict[str, str], list[str]]:
        return {entry.id: "test" for entry in entries}, []

    monkeypatch.setattr(dataset, "SOURCES", sources)
    monkeypatch.setattr(dataset, "EXTRACTED", root)
    monkeypatch.setattr(dataset, "MANIFEST", manifest)
    monkeypatch.setattr(dataset, "load_pin", lambda _: pin)
    monkeypatch.setattr(dataset, "verified", lambda *_: True)
    monkeypatch.setattr(dataset, "annotations", kinds_of)
    monkeypatch.setattr(dataset, "split_text", lambda _: "")
    monkeypatch.setattr(dataset, "official_split", splits_of)
    monkeypatch.setattr(dataset, "read_record", never_read)
    return manifest


def test_a_build_that_disagrees_stops_and_leaves_the_manifest_as_it_was(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    manifest = stage(tmp_path, monkeypatch)
    before = manifest.read_bytes()
    plant(tmp_path / "visa", "candle/Data/Images/Normal/0000.JPG", b"changed")

    assert dataset.build() == 1
    assert manifest.read_bytes() == before
    assert capsys.readouterr().out.splitlines() == [
        "disagreement: candle/normal/0000: its bytes differ from the manifest"
    ]


def test_a_build_that_agrees_goes_on_to_read_the_pictures(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    stage(tmp_path, monkeypatch)

    with pytest.raises(AssertionError, match="read a picture"):
        dataset.build()
