import json
from pathlib import Path
from typing import Any

import pytest
from kickout_lane_jobs.dataset import boxes
from kickout_lane_jobs.dataset.boxes import Settings
from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.dataset.inventory import Entry
from kickout_lane_jobs.dataset.manifest import (
    Record,
    assemble,
    duplicate_pairs,
    read_record,
    serialise,
)
from scenes import FOUR, jpeg, mask_of, png, scene

SOURCES = {
    "archive": {"url": "https://example.org/a.tar", "size": 1, "sha256": "0" * 64},
    "split": {"url": "https://example.org/1cls.csv", "sha256": "1" * 64},
}


@pytest.fixture(autouse=True)
def capsule_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setitem(boxes.SETTINGS, "capsules", Settings(None, 0.003))


def plant(root: Path, name: str, data: bytes) -> str:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return name


def record(
    root: Path,
    stem: str,
    picture: bytes,
    mask: bytes | None = None,
    kind: str = "normal",
) -> Record:
    label = "normal" if mask is None else "anomaly"
    image = plant(root, f"capsules/{label}/{stem}.JPG", picture)
    mask_name = None if mask is None else plant(root, f"capsules/m/{stem}.png", mask)
    entry = Entry(f"capsules/{label}/{stem}", "capsules", label, image, mask_name)
    return read_record(root, entry, kind, "test")


def test_joins_one_picture_under_two_names(tmp_path: Path) -> None:
    data = jpeg(scene(FOUR))
    records = [record(tmp_path, "001", data), record(tmp_path, "002", data)]
    flagged, _ = duplicate_pairs(records, [], {}, 0.97)

    assert [(p["a"], p["b"], p["same_bytes"], p["dhash"]) for p in flagged] == [
        ("capsules/normal/001", "capsules/normal/002", True, 0)
    ]


def test_keeps_one_picture_under_two_names_in_one_split(tmp_path: Path) -> None:
    data = jpeg(scene(FOUR))
    records = [record(tmp_path, "000", data), record(tmp_path, "001", data)]
    records += [
        record(
            tmp_path, f"{n:03d}", jpeg(scene([(20 + n * 3, 30 + n % 7 * 9, 500, 300)]))
        )
        for n in range(2, 120)
    ]
    manifest = assemble(records, SOURCES, [], 0.97)
    split = {image["id"]: image["split"] for image in manifest["images"]}

    assert manifest["duplicates"]["groups"] == 1
    assert split["capsules/normal/000"] == split["capsules/normal/001"]


def test_flags_two_shots_of_one_moment_and_keeps_them_together_once_confirmed(
    tmp_path: Path,
) -> None:
    records = [
        record(tmp_path, f"{n:03d}", jpeg(scene(FOUR, seed=n % 2 * 9)))
        for n in range(2)
    ]
    records += [
        record(
            tmp_path, f"{n:03d}", jpeg(scene([(20 + n * 3, 30 + n % 7 * 9, 500, 300)]))
        )
        for n in range(2, 120)
    ]
    key = ("capsules/normal/000", "capsules/normal/001")
    flagged = assemble(records, SOURCES, [], 0.97)["duplicates"]["flagged"]
    manifest = assemble(records, SOURCES, [], 0.97, {key: "same"})
    split = {image["id"]: image["split"] for image in manifest["images"]}

    assert (flagged[0]["a"], flagged[0]["b"]) == key
    assert split["capsules/normal/000"] == split["capsules/normal/001"]


def test_moves_a_flagged_pair_only_on_a_reviewer_s_word(tmp_path: Path) -> None:
    records = [
        record(tmp_path, f"{n:03d}", jpeg(scene(FOUR, seed=n))) for n in range(2)
    ]
    cosine = [{"a": "capsules/normal/000", "b": "capsules/normal/001", "cosine": 0.99}]
    key = ("capsules/normal/000", "capsules/normal/001")
    unreviewed = assemble(records, SOURCES, cosine, 0.97)
    parted = assemble(records, SOURCES, cosine, 0.97, {key: "different"})
    joined = assemble(records, SOURCES, cosine, 0.97, {key: "same"})

    assert unreviewed["duplicates"]["flagged"][0]["cosine"] == 0.99
    assert unreviewed["duplicates"]["groups"] == 0
    assert parted["duplicates"]["groups"] == 0
    assert joined["duplicates"]["groups"] == 1


@pytest.mark.parametrize(
    ("mask", "kind", "flag"),
    [
        (mask_of([]), "bubble", "mask-empty"),
        (mask_of([(60, 50, 10, 10)])[:200], "bubble", "mask-size"),
        (mask_of([(200, 160, 20, 20)]), "bubble", "defect-off-part"),
        (mask_of([(150, 60, 160, 8)]), "bubble", "defect-between-parts"),
        (mask_of([(60, 50, 10, 10)], 3), "bubble", "mask-kind-disagrees"),
        (mask_of([(60, 50, 10, 10)], 9), "bubble", "mask-unknown-class"),
    ],
    ids=["empty", "size", "off part", "between", "kind", "unknown class"],
)
def test_flags_a_mask_that_does_not_fit_its_picture(
    tmp_path: Path, mask: Image, kind: str, flag: str
) -> None:
    found = record(tmp_path, "000", jpeg(scene(FOUR)), png(mask), kind)
    assert flag in found.flags


def test_keeps_a_mask_that_fits(tmp_path: Path) -> None:
    found = record(
        tmp_path, "000", jpeg(scene(FOUR)), png(mask_of([(60, 50, 10, 10)])), "bubble"
    )
    assert found.flags == []
    assert found.defects[0]["box"] == [60, 50, 10, 10]


def test_flags_a_picture_that_cannot_be_read(tmp_path: Path) -> None:
    data = jpeg(scene(FOUR))
    found = record(tmp_path, "000", data[:600] + bytes(64))
    assert "unreadable" in found.flags


def test_writes_the_same_bytes_twice_as_valid_json(tmp_path: Path) -> None:
    records = [
        record(tmp_path, f"{n:03d}", jpeg(scene(FOUR, seed=n))) for n in range(3)
    ]
    text = serialise(assemble(records, SOURCES, [], 0.97))

    assert text == serialise(assemble(records, SOURCES, [], 0.97))
    assert [image["id"] for image in json.loads(text)["images"]] == [
        "capsules/normal/000",
        "capsules/normal/001",
        "capsules/normal/002",
    ]


def split_apart(manifest: dict[str, Any], duplicates: dict[str, Any]) -> list[str]:
    split = {image["id"]: image["split"] for image in manifest["images"]}
    return [
        f"{entry['a']} in {split[entry['a']]}, {entry['b']} in {split[entry['b']]}"
        for entry in duplicates["verdicts"]
        if entry["verdict"] == "same" and split[entry["a"]] != split[entry["b"]]
    ]


def test_every_pair_read_as_one_scene_sits_in_one_split() -> None:
    root = Path(__file__).resolve().parents[2] / "data"
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    duplicates = json.loads((root / "duplicates.json").read_text(encoding="utf-8"))
    read = {(pair["a"], pair["b"]) for pair in duplicates["detail"]["pairs"]}
    judged = {(entry["a"], entry["b"]) for entry in duplicates["verdicts"]}

    assert sorted(read - judged) == []
    assert split_apart(manifest, duplicates) == []
