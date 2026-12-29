import hashlib
import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from kickout_lane_jobs.dataset.images import decode, jpeg_header
from kickout_lane_jobs.dataset.pack import (
    SIDE,
    pack_image,
    remove_unlisted,
    scaled,
    target_size,
    with_other_sources,
)
from numpy.typing import NDArray
from scenes import jpeg, png

repository = Path(__file__).resolve().parents[2]
WIDTH, HEIGHT = 1500, 1000


def big_scene() -> tuple[bytes, bytes]:
    picture = np.full((HEIGHT, WIDTH, 3), 100, dtype=np.uint8)
    cv2.rectangle(picture, (100, 100), (500, 400), (40, 200, 40), -1)
    mask = np.zeros((HEIGHT, WIDTH), dtype=np.uint8)
    mask[150:173, 120:141] = 2
    mask[900:980, 1400:1490] = 3
    return jpeg(picture), png(mask)


def test_shrinks_only_what_is_larger_than_the_side() -> None:
    assert target_size(800, 600) == (800, 600)
    assert target_size(2048, 1000) == (SIDE, 500)


def test_scales_a_box_outward_so_it_still_holds_its_pixels() -> None:
    assert scaled([100, 100, 50, 20], (1000, 500), (500, 250)) == [50, 50, 25, 10]
    assert scaled([101, 101, 3, 3], (1000, 500), (500, 250)) == [50, 50, 2, 2]


def pack_big(tmp_path: Path, folder: str) -> dict[str, Any]:
    source = tmp_path / "visa"
    (source / "capsules/m").mkdir(parents=True, exist_ok=True)
    picture, mask = big_scene()
    (source / "capsules/a.JPG").write_bytes(picture)
    (source / "capsules/m/a.png").write_bytes(mask)
    image = {
        "id": "capsules/anomaly/a",
        "category": "capsules",
        "label": "anomaly",
        "kinds": ["discolor"],
        "image": "capsules/a.JPG",
        "mask": "capsules/m/a.png",
        "sha256": "0" * 64,
        "width": WIDTH,
        "height": HEIGHT,
        "parts": [{"box": [100, 100, 401, 301], "cut": False, "touching": False}],
        "defects": [
            {"box": [120, 150, 21, 23], "area": 483, "classes": [2], "parts": [0]},
            {"box": [1400, 900, 90, 80], "area": 7200, "classes": [3], "parts": []},
        ],
    }
    return pack_image(source, image, tmp_path / folder)


def test_packs_the_whole_picture_and_its_mask_the_same_way_twice(
    tmp_path: Path,
) -> None:
    first = pack_big(tmp_path, "one")
    second = pack_big(tmp_path, "two")
    picture = (tmp_path / "one" / first["file"]).read_bytes()

    assert first == second
    assert first["sha256"] == hashlib.sha256(picture).hexdigest()
    assert jpeg_header(picture)[:2] == (SIDE, 683) == tuple(first["size"])
    assert "crop" not in first


def test_keeps_the_shrunk_mask_to_0_and_255(tmp_path: Path) -> None:
    item = pack_big(tmp_path, "one")
    mask = decode((tmp_path / "one" / item["mask"]).read_bytes(), 0)

    assert mask is not None and set(np.unique(mask).tolist()) == {0, 255}


def whole_regions(
    folder: Path, item: dict[str, Any], source: tuple[int, int]
) -> list[str]:
    found = []
    mask = decode((folder / item["mask"]).read_bytes(), 0)
    assert mask is not None
    width, height = item["size"]
    scale = width * height / (source[0] * source[1])
    for defect in item["defects"]:
        x, y, w, h = defect["box"]
        kept = int((mask[max(0, y) : y + h, max(0, x) : x + w] > 0).sum())
        if x < 0 or y < 0 or x + w > width or y + h > height:
            found.append(f"{item['id']}: region {defect['box']} leaves the picture")
        elif kept < 0.85 * defect["area"] * scale - 4:
            found.append(
                f"{item['id']}: region {defect['box']} keeps {kept} of "
                f"{defect['area'] * scale:.0f} pixels"
            )
    return found


def test_every_defect_region_of_a_packed_picture_is_whole(tmp_path: Path) -> None:
    item = pack_big(tmp_path, "one")
    assert whole_regions(tmp_path / "one", item, (WIDTH, HEIGHT)) == []


def test_every_defect_region_of_every_pack_picture_is_whole() -> None:
    folder = repository / "data/pack"
    items = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
    manifest = json.loads((repository / "data/manifest.json").read_text("utf-8"))
    sizes = {i["id"]: (i["width"], i["height"]) for i in manifest["images"]}
    found = [
        line
        for item in items
        if item["mask"] is not None
        for line in whole_regions(folder, item, sizes[item["id"]])
    ]

    assert sum(item["mask"] is not None for item in items) == 200
    assert found == []


def outside_every_box(mask: NDArray[np.uint8], boxes: list[list[int]]) -> int:
    left = mask > 0
    for x, y, w, h in boxes:
        left[y : y + h, x : x + w] = False
    return int(left.sum())


def test_every_defect_box_of_the_pack_holds_its_masks_pixels() -> None:
    folder = repository / "data/pack"
    items = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
    kept, moved = 0, 0
    for item in items:
        if item["mask"] is None:
            continue
        mask = decode((folder / item["mask"]).read_bytes(), 0)
        assert mask is not None
        boxes = [defect["box"] for defect in item["defects"]]
        kept += outside_every_box(mask, boxes)
        moved += outside_every_box(mask, [[x + 6, y, w, h] for x, y, w, h in boxes])

    assert kept == 0
    assert moved > 0


def test_the_pack_folder_holds_only_what_pack_json_lists() -> None:
    folder = repository / "data/pack"
    items = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
    listed = {item["file"] for item in items} | {
        item["mask"] for item in items if item["mask"] is not None
    }
    on_disk = {
        path.relative_to(folder).as_posix()
        for path in folder.rglob("*")
        if path.is_file() and path.name not in {"pack.json", "NOTICE.md"}
    }

    assert sorted(on_disk - listed) == []
    assert sorted(listed - on_disk) == []


def test_packing_again_removes_the_pictures_it_no_longer_lists(tmp_path: Path) -> None:
    folder = tmp_path / "pack"
    (folder / "capsules").mkdir(parents=True)
    (folder / "capsules/normal-old.jpg").write_bytes(b"old")
    (folder / "capsules/anomaly-old.png").write_bytes(b"old")
    (folder / "capsules/normal-kept.jpg").write_bytes(b"kept")
    (folder / "NOTICE.md").write_text("notice", encoding="utf-8")

    removed = remove_unlisted(folder, {"capsules/normal-kept.jpg"})

    assert removed == ["capsules/anomaly-old.png", "capsules/normal-old.jpg"]
    assert sorted(p.relative_to(folder).as_posix() for p in folder.rglob("*")) == [
        "NOTICE.md",
        "capsules",
        "capsules/normal-kept.jpg",
    ]


BUDGET = 60_000_000


def quantisation_tables(data: bytes) -> list[bytes]:
    tables = []
    start = 2
    while start + 4 <= len(data) and data[start] == 0xFF:
        marker = data[start + 1]
        length = int.from_bytes(data[start + 2 : start + 4], "big")
        if marker == 0xDB:
            tables.append(data[start + 4 : start + 2 + length])
        if marker == 0xDA:
            break
        start += 2 + length
    return tables


def tables_at_quality_75() -> list[bytes]:
    ok, encoded = cv2.imencode(
        ".jpg", np.zeros((8, 8, 3), np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 75]
    )
    assert ok
    return quantisation_tables(encoded.tobytes())


def test_stores_a_packed_picture_at_quality_75(tmp_path: Path) -> None:
    item = pack_big(tmp_path, "one")
    data = (tmp_path / "one" / item["file"]).read_bytes()

    assert quantisation_tables(data) == tables_at_quality_75()


def test_every_pack_picture_is_at_quality_75_and_the_pack_keeps_its_budget() -> None:
    folder = repository / "data/pack"
    items = json.loads((folder / "pack.json").read_text(encoding="utf-8"))
    expected = tables_at_quality_75()
    files = [item["file"] for item in items] + [
        item["mask"] for item in items if item["mask"] is not None
    ]
    other = [
        item["file"]
        for item in items
        if quantisation_tables((folder / item["file"]).read_bytes()) != expected
    ]

    assert other == []
    assert sum((folder / name).stat().st_size for name in files) <= BUDGET


def test_packing_again_keeps_this_project_s_own_pictures_on_the_allow_list() -> None:
    old_visa = {"path": "data/pack/a.jpg", "sha256": "1", "source": "VisA"}
    own = {"path": "docs/design/loop.png", "sha256": "2", "source": "this project"}
    new_visa = {"path": "data/pack/b.jpg", "sha256": "3", "source": "VisA"}

    assert with_other_sources([old_visa, own], [new_visa]) == [new_visa, own]
