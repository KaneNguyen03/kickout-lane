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


def picture(n: int, label: str, split: str, tone: int) -> dict[str, object]:
    return {
        "id": f"cashew/{label}/{n:03d}",
        "category": "cashew",
        "label": label,
        "split": split,
        "official": "test" if n % 2 else "train",
        "group": None,
        "partner": f"cashew/normal/{n:03d}" if label == "anomaly" else None,
        "turned": None,
        "background": {"median": [tone, 30, 30], "spread": 9, "sharpness": 40},
        "background_second": {
            "percentiles": [tone - 5, tone - 2, tone + 2, tone + 5],
            "sides": [tone, tone, tone, tone],
            "corners": tone,
            "gradients": [10 + n % 3, 11],
            "noise": 7 + n % 5,
            "lab": [tone, 128, 128 + n % 2],
        },
        "part_colour": None if n == 7 and label == "anomaly" else [150, 130, tone],
    }


def test_the_probe_reads_each_set_and_split_and_names_what_it_leaves_out(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    images = [
        picture(n, label, ("test", "calibration", "fit")[n % 3], 30 + n % 11)
        for n in range(150)
        for label in ("normal", "anomaly")
        if label == "normal" or n % 3 < 2
    ]
    manifest = tmp_path / "manifest.json"
    manifest.write_text(json.dumps({"images": images}), encoding="utf-8")
    report = tmp_path / "background.json"
    monkeypatch.setattr(dataset, "MANIFEST", manifest)
    monkeypatch.setattr(dataset, "BACKGROUND", report)

    assert dataset.background() == 0
    rows = json.loads(report.read_text(encoding="utf-8"))["rows"]
    colour = [row for row in rows if row["set"] == "the part's own colour"]
    held = next(row for row in colour if row["subset"] == "the turns, calibration")

    assert {row["set"] for row in rows} == set(dataset.SETS)
    assert len(rows) == 4 * 11
    assert all(isinstance(row["auroc"], float) for row in rows)
    assert held["left_out"] == ["cashew/anomaly/007"]
    assert held["anomalous"] == 49
    for row in rows:
        shuffled = row["subset"].endswith("shuffled 50 times")
        assert ("range" in row) == shuffled
        if shuffled:
            assert row["shuffles"] == 50
            assert row["range"][0] <= row["auroc"] <= row["range"][1]
