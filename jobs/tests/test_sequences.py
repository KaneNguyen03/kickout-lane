import json
from pathlib import Path
from typing import Any

import numpy as np
from kickout_lane_jobs.sequences.another_hand import decoded_sources, describe
from kickout_lane_jobs.sequences.reader import figure

ROOT = Path(__file__).resolve().parents[2]


def test_the_decoded_pixels_on_record_are_opencvs(tmp_path: Path) -> None:
    pack = ROOT / "data" / "pack"
    items = json.loads((pack / "pack.json").read_text(encoding="utf-8"))
    chosen = [items[0], items[120], items[240], items[399]]
    (tmp_path / "pack.json").write_text(json.dumps(chosen), encoding="utf-8")
    for item in chosen:
        target = tmp_path / item["file"]
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes((pack / item["file"]).read_bytes())
    made = decoded_sources(tmp_path)["pictures"]
    recorded = {
        row["id"]: row["decoded_rgb_sha256"]
        for row in json.loads(
            (ROOT / "data" / "sequence-sources.json").read_text(encoding="utf-8")
        )["pictures"]
    }
    assert [row["decoded_rgb_sha256"] for row in made] == [
        recorded[item["id"]] for item in chosen
    ]


def records(tied: bool) -> list[dict[str, Any]]:
    rng = np.random.default_rng(3)
    out = []
    for index in range(120):
        label = "anomaly" if index % 2 else "normal"
        value = float(rng.normal()) + (2.0 if tied and label == "anomaly" else 0.0)
        out.append(
            {
                "photo": f"photo-{index}",
                "label": label,
                "features": {"speed": value, "noise": float(rng.normal())},
            }
        )
    return out


def test_the_reader_finds_a_feature_tied_to_the_label() -> None:
    found = figure(
        records(True), lambda record: record["label"] == "anomaly", ["speed"], 20
    )
    assert found["auroc"] > 0.85
    assert found["auroc"] > found["shuffled_95th"]


def test_the_reader_finds_nothing_in_a_feature_blind_to_the_label() -> None:
    found = figure(
        records(False), lambda record: record["label"] == "anomaly", ["speed"], 20
    )
    assert abs(found["auroc"] - 0.5) < 0.15


def test_the_description_measures_a_shift() -> None:
    rows = np.arange(48, dtype=np.int64)[:, None]
    columns = np.arange(64, dtype=np.int64)[None, :]
    grey = (rows * 2 + columns * 3) % 190
    clean = grey.astype(np.uint8)[:, :, None].repeat(3, axis=2)
    brighter = (clean.astype(np.int64) + 10).astype(np.uint8)
    found = describe(brighter, clean)
    assert found["mean_shift"] == 10.0
    assert found["gradient_kept_across"] == 1.0
    assert found["gradient_kept_down"] == 1.0
