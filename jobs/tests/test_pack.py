import hashlib
from pathlib import Path

from kickout_lane_jobs.dataset.images import decode, jpeg_header
from kickout_lane_jobs.dataset.pack import (
    SIDE,
    crop_box,
    moved,
    pack_image,
    target_size,
)
from scenes import FOUR, jpeg, mask_of, png, scene


def part(x: int, y: int, w: int, h: int) -> dict[str, object]:
    return {"box": [x, y, w, h], "cut": False, "touching": False}


def test_crops_round_the_parts_with_a_margin_inside_the_picture() -> None:
    assert crop_box([part(100, 100, 200, 100)], 600, 400) == [88, 88, 224, 124]
    assert crop_box([part(0, 0, 600, 400)], 600, 400) == [0, 0, 600, 400]
    assert crop_box([], 600, 400) == [0, 0, 600, 400]


def test_shrinks_only_what_is_larger_than_the_side() -> None:
    assert target_size(800, 600) == (800, 600)
    assert target_size(2048, 1000) == (SIDE, 500)


def test_moves_boxes_with_the_crop_and_the_scale() -> None:
    assert moved([100, 100, 50, 20], [50, 50, 200, 100], (100, 50)) == [25, 25, 25, 10]
    assert moved([0, 0, 500, 500], [50, 50, 200, 100], (200, 100)) == [0, 0, 200, 100]


def test_packs_a_picture_and_its_mask_the_same_way_twice(tmp_path: Path) -> None:
    source = tmp_path / "visa"
    (source / "capsules/m").mkdir(parents=True)
    (source / "capsules/a.JPG").write_bytes(jpeg(scene(FOUR)))
    (source / "capsules/m/a.png").write_bytes(png(mask_of([(60, 50, 10, 10)], 2)))
    image = {
        "id": "capsules/anomaly/a",
        "category": "capsules",
        "label": "anomaly",
        "kinds": ["discolor"],
        "image": "capsules/a.JPG",
        "mask": "capsules/m/a.png",
        "sha256": "0" * 64,
        "width": 600,
        "height": 400,
        "parts": [part(*box) for box in FOUR],
        "defects": [
            {"box": [60, 50, 10, 10], "area": 100, "classes": [2], "parts": [0]}
        ],
    }
    first = pack_image(source, image, tmp_path / "one")
    second = pack_image(source, image, tmp_path / "two")
    picture = (tmp_path / "one" / first["file"]).read_bytes()
    mask = decode((tmp_path / "one" / first["mask"]).read_bytes(), 0)

    assert first == second
    assert first["sha256"] == hashlib.sha256(picture).hexdigest()
    assert jpeg_header(picture)[:2] == tuple(first["size"])
    assert mask is not None and set(mask.flatten().tolist()) == {0, 255}
    assert first["defects"][0]["box"] == moved(
        [60, 50, 10, 10], first["crop"], (first["size"][0], first["size"][1])
    )
