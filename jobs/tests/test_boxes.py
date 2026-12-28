import numpy as np
from kickout_lane_jobs.dataset.boxes import (
    Settings,
    find_defects,
    find_parts,
    otsu,
)
from kickout_lane_jobs.dataset.images import (
    decode,
    dhash,
    halve,
    hamming,
    jpeg_header,
)
from numpy.typing import NDArray
from scenes import FOUR, HEIGHT, WIDTH, jpeg, mask_of, scene

ANY = Settings(expected=None, smallest=0.003)


def test_finds_each_part_on_a_uniform_background() -> None:
    parts, _ = find_parts(scene(FOUR), ANY)

    assert len(parts) == 4
    assert not any(part.cut or part.touching for part in parts)
    assert sorted(part.box for part in parts)[0] == (40, 40, 120, 60)


def test_flags_parts_that_touch_their_neighbour() -> None:
    boxes = [*FOUR[:3], (300, 250, 120, 60), (420, 250, 120, 60)]
    parts, _ = find_parts(scene(boxes), ANY)

    assert len(parts) == 4
    assert [part.touching for part in parts].count(True) == 1


def test_flags_a_part_cut_by_the_edge() -> None:
    parts, _ = find_parts(scene([*FOUR[:3], (520, 250, 80, 60)]), ANY)

    assert [part.cut for part in parts].count(True) == 1


def test_places_each_defect_on_its_part() -> None:
    parts, labels = find_parts(scene(FOUR), ANY)
    first = next(i for i, part in enumerate(parts) if part.box[:2] == (40, 40))
    inside = find_defects(mask_of([(60, 50, 10, 10)], 3), labels)
    between = find_defects(mask_of([(150, 60, 160, 8)]), labels)
    outside = find_defects(mask_of([(200, 160, 20, 20)]), labels)

    assert [(d.box, d.classes, d.parts) for d in inside] == [
        ((60, 50, 10, 10), [3], [first])
    ]
    assert len(between) == 1 and len(between[0].parts) == 2
    assert outside[0].parts == []
    assert find_defects(np.zeros((HEIGHT, WIDTH), np.uint8), labels) == []


def test_merges_specks_of_one_defect_and_keeps_distant_ones_apart() -> None:
    _, labels = find_parts(scene(FOUR), ANY)
    specks = find_defects(
        mask_of([(60, 50, 4, 4), (80, 52, 4, 4), (140, 80, 4, 4)]), labels
    )
    apart = find_defects(mask_of([(50, 50, 4, 4), (400, 50, 4, 4)]), labels)

    assert [(d.box, d.area) for d in specks] == [
        ((60, 50, 24, 6), 32),
        ((140, 80, 4, 4), 16),
    ]
    assert len(apart) == 2


def between_class(values: NDArray[np.uint8], level: int) -> float:
    low, high = values[values <= level], values[values > level]
    if len(low) == 0 or len(high) == 0:
        return 0.0
    return float(len(low) * len(high) * (low.mean() - high.mean()) ** 2)


def test_finds_the_threshold_between_two_levels() -> None:
    values = np.array([10] * 50 + [200] * 50, dtype=np.uint8)
    assert 10 <= otsu(values) < 200


def test_otsu_picks_the_level_that_best_parts_two_classes() -> None:
    rng = np.random.default_rng(5)
    values = (
        np.concatenate([rng.normal(60, 12, 4000), rng.normal(150, 20, 2500)])
        .clip(0, 255)
        .astype(np.uint8)
    )
    levels = range(int(values.min()), int(values.max()))
    best = max(levels, key=lambda level: between_class(values, level))

    assert otsu(values) == best


def test_reads_size_and_orientation_from_the_header() -> None:
    data = jpeg(scene(FOUR))
    exif = (
        b"Exif\x00\x00II*\x00\x08\x00\x00\x00\x01\x00"
        + b"\x12\x01\x03\x00\x01\x00\x00\x00\x06\x00\x00\x00\x00\x00\x00\x00"
    )
    app1 = b"\xff\xe1" + (len(exif) + 2).to_bytes(2, "big") + exif

    assert jpeg_header(data) == (WIDTH, HEIGHT, None)
    assert jpeg_header(data[:2] + app1 + data[2:]) == (WIDTH, HEIGHT, 6)


def test_halves_by_exact_averages() -> None:
    image = np.array([[[1], [2]], [[3], [5]]], dtype=np.uint8).repeat(3, axis=2)
    assert halve(image)[0, 0].tolist() == [3, 3, 3]


def test_hashes_alike_pictures_close_and_others_far() -> None:
    first = decode(jpeg(scene(FOUR, seed=1)))
    again = decode(jpeg(scene(FOUR, seed=2)))
    other = decode(jpeg(scene([(200, 100, 300, 250)], seed=1)))
    assert first is not None and again is not None and other is not None

    assert hamming(dhash(first), dhash(again)) <= 6
    assert hamming(dhash(first), dhash(other)) > 6
