import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import pytest
from kickout_lane_jobs.verifier.chosen import (
    IN_ORDER,
    chosen_pointers,
    pointer_in,
    strongest,
)
from kickout_lane_jobs.verifier.crops import Crop, cells_of, crops_in, inside
from kickout_lane_jobs.verifier.light import CELLS, light_map
from kickout_lane_jobs.verifier.old_form import Plain, by_the_recipe, plainest, spot
from kickout_lane_jobs.verifier.pointer import (
    light_looks,
    light_sums,
)
from kickout_lane_jobs.verifier.settings import (
    FEATURES,
    SETTINGS,
    empty_sums,
    learned_settings,
    outside,
    seen_by,
)
from kickout_lane_jobs.verifier.statistics import (
    FORMS,
    RIDGE,
    Sums,
    highest,
    learned,
    smoothed,
)
from kickout_lane_jobs.verifier.sums import read_sums, save_sums
from kickout_lane_jobs.verifier.walk import (
    WALK,
    read_walk,
    save_walk,
    sums_for,
    walk_looks,
    walk_sums,
)
from numpy.typing import NDArray

SIDE = 224


def about(**more: object) -> dict[str, Any]:
    return {
        "picture": "drawn",
        "category": "drawn",
        "condition": "clean",
        "frame": 0,
        "at": 0,
        "of": [0],
        "margin": 0.1,
        "region": [0, 0, SIDE, SIDE],
        "seenAt": SIDE,
        "turned": False,
        "heldOut": False,
        "fold": None,
        "size": [SIDE, SIDE],
        "box": [20.0, 20.0, 184.0, 184.0],
        "others": [],
    } | more


def part(random: np.random.Generator, spot: bool) -> NDArray[np.uint8]:
    picture = np.full((SIDE, SIDE, 3), 60, dtype=np.float64)
    picture[20:204, 20:204] = [180, 150, 90]
    picture[:, 100:124] += 30
    if spot:
        picture[150:166, 60:76] = [60, 40, 40]
    picture += random.normal(0, 4, picture.shape)
    return np.clip(picture, 0, 255).astype(np.uint8)


def write(prefix: Path, crops: list[tuple[dict[str, Any], NDArray[np.uint8]]]) -> Path:
    prefix.with_suffix(".jsonl").write_text(
        "".join(json.dumps(told) + "\n" for told, _ in crops), encoding="utf-8"
    )
    prefix.with_suffix(".bin").write_bytes(b"".join(p.tobytes() for _, p in crops))
    return prefix


def test_crops_come_back_as_they_were_written(tmp_path: Path) -> None:
    random = np.random.default_rng(1)
    first = random.integers(0, 256, (3, 5, 3), dtype=np.uint8)
    second = random.integers(0, 256, (4, 2, 3), dtype=np.uint8)
    prefix = write(
        tmp_path / "crops",
        [(about(size=[5, 3]), first), (about(size=[2, 4], frame=7), second)],
    )
    one, two = list(crops_in(prefix))
    assert np.array_equal(one.pixels, first)
    assert np.array_equal(two.pixels, second)
    assert two.about["frame"] == 7
    with prefix.with_suffix(".bin").open("ab") as sheaf:
        sheaf.write(b"x")
    with pytest.raises(ValueError, match="names"):
        list(crops_in(prefix))


def test_cells_of_a_neighbour_do_not_count_unless_they_are_the_parts_own() -> None:
    told = about(box=[0, 0, 120, 224], others=[[100, 0, 124, 224]])
    own, counted = cells_of(Crop(told, np.zeros((SIDE, SIDE, 3), np.uint8)), 28)
    assert own[0].sum() == 15
    assert counted[0].sum() == 15
    assert counted[:, 14].all()
    assert not counted[:, 15].any()
    assert inside([0, 0, 4.1, 4.1], (SIDE, SIDE), 28).sum() == 1


@pytest.mark.parametrize("form", FORMS)
def test_unlikeness_is_the_distance_from_the_mean_by_the_covariance(form: str) -> None:
    random = np.random.default_rng(2)
    shape = random.normal(size=(3, 3))
    maps = random.normal(size=(400, 2, 3)) @ shape + [[0, 0, 0], [5, 1, -2]]
    sums = Sums.empty(2, 3, each=True)
    sums.add(maps[:150], np.ones((150, 2), dtype=np.bool_))
    other = Sums.empty(2, 3, each=True)
    other.add(maps[150:], np.ones((250, 2), dtype=np.bool_))
    good = learned(sums.joined(other), form)
    flat = maps.reshape(-1, 3)
    inner = (maps - maps.mean(axis=0)).reshape(-1, 3)
    for cell in range(2):
        mean = flat.mean(axis=0) if form == "a" else maps[:, cell].mean(axis=0)
        covariance = {
            "a": np.cov(flat.T, bias=True),
            "b": inner.T @ inner / len(inner),
            "c": np.cov(maps[:, cell].T, bias=True),
        }[form]
        covariance = covariance + RIDGE * np.trace(covariance) / 3 * np.eye(3)
        away = maps[:5, cell] - mean
        asked = np.sqrt(np.einsum("nf,fg,ng->n", away, np.linalg.inv(covariance), away))
        assert np.allclose(good.unlikeness(maps[:5])[:, cell], asked, rtol=1e-4)


def test_what_does_not_count_is_not_learned() -> None:
    maps = np.ones((10, 2, 1))
    maps[:, 1] = 99
    counted = np.ones((10, 2), dtype=np.bool_)
    counted[:, 1] = False
    sums = Sums.empty(2, 1, each=False)
    sums.add(maps, counted)
    assert sums.first[1, 0] == 0
    assert sums.second[0, 0] == 10
    with pytest.raises(ValueError, match="less than twice"):
        learned(sums, "b")


def test_the_highest_cell_is_looked_for_among_those_that_count() -> None:
    heat = np.zeros((28, 28), dtype=np.float32)
    heat[3, 4] = 9
    heat[20, 21] = 5
    counted = np.ones((28, 28), dtype=np.bool_)
    assert highest(smoothed(heat, counted), counted)[0] == 3 * 28 + 4
    counted[:10] = False
    assert highest(smoothed(heat, counted), counted)[0] == 20 * 28 + 21
    assert highest(heat, np.zeros((28, 28), dtype=np.bool_))[0] == -1


def test_light_is_read_against_the_part_and_not_the_lamp() -> None:
    random = np.random.default_rng(3)
    picture = part(random, spot=False)
    own = inside([20, 20, 184, 184], (SIDE, SIDE), CELLS)
    brighter = np.clip(picture.astype(np.int16) + 20, 0, 255).astype(np.uint8)
    lit = light_map(picture, own)
    assert lit.shape == (CELLS, CELLS, 5)
    assert np.abs(np.median(lit[own], axis=0)[:3]).max() == 0
    assert np.abs(light_map(brighter, own) - lit)[own][:, 0].mean() < 1.5


def test_every_light_pointer_points_at_a_planted_spot(tmp_path: Path) -> None:
    random = np.random.default_rng(4)
    good = [
        (about(margin=margin, heldOut=i >= 40), part(random, spot=i >= 40))
        for i in range(44)
        for margin in (0.1, 0.2)
    ]
    learned_from = write(tmp_path / "fit", good)
    sums = light_sums([learned_from])
    assert {own.count.max() for own in sums.values()} == {40}
    save_sums(tmp_path / "half.npz", sums)
    joined = read_sums([tmp_path / "half.npz", tmp_path / "half.npz"])
    assert joined["drawn", 0.1, CELLS].count.max() == 80
    shown = write(
        tmp_path / "looks",
        [(about(margin=margin), part(random, spot=True)) for margin in (0.1, 0.2)],
    )
    looks = light_looks([shown], joined)
    found = {name: cell for look in looks for name, (cell, _) in look["found"].items()}
    assert sorted(found) == [
        f"light-{form}-{margin}" for form in FORMS for margin in (1, 2)
    ]
    for cell in found.values():
        assert 18 <= cell // CELLS <= 21
        assert 7 <= cell % CELLS <= 10


def test_the_old_forms_point_at_a_planted_spot_too() -> None:
    random = np.random.default_rng(5)
    maps = np.stack([light_map(part(random, spot=False)) for _ in range(20)])
    plain = Plain(maps.mean(axis=0), maps.std(axis=0))
    shown = part(random, spot=True)
    for reading in (by_the_recipe, plainest):
        cell = int(reading(plain, shown).argmax())
        assert 18 <= cell // CELLS <= 21
        assert 7 <= cell % CELLS <= 10


def test_a_spot_is_found_by_its_light_alone() -> None:
    shown = np.full((90, 60, 3), 100, dtype=np.uint8)
    shown[20:27, 40:47] = 200
    shown[60:67, 10:17] = 30
    cell, value = spot(shown, 1)
    assert divmod(cell, CELLS) == (22 * 28 // 90, 42 * 28 // 60)
    assert value == pytest.approx(200, abs=1)
    cell, value = spot(shown, -1)
    assert divmod(cell, CELLS) == (62 * 28 // 90, 12 * 28 // 60)
    assert value == pytest.approx(-30, abs=1)


def features(
    random: np.random.Generator, cells: int, spot: int | None
) -> NDArray[np.float32]:
    maps = random.normal(size=(cells**2, FEATURES)).astype(np.float32)
    maps += np.linspace(0, 3, cells**2, dtype=np.float32)[:, None]
    if spot is not None:
        maps[spot, ::2] += 3
        maps[spot, 1::2] -= 3
    return maps


def test_the_ten_settings_each_find_a_planted_cell_and_what_is_beside_it() -> None:
    assert [setting.name for setting in SETTINGS] == [
        f"{name}-{margin}"
        for name in ("a14", "a28", "b14", "b28", "c14")
        for margin in (1, 2)
    ]
    random = np.random.default_rng(7)
    sums = {}
    for cells in (14, 28):
        for margin in (0.1, 0.2):
            own = empty_sums(cells)
            for _ in range(6):
                maps = np.stack([features(random, cells, None) for _ in range(25)])
                own.add(maps, np.ones((25, cells**2), dtype=np.bool_))
            sums["drawn", margin, cells] = own
    good = learned_settings(sums)
    assert len(good) == 10
    for setting in SETTINGS:
        row, column = setting.cells // 2, setting.cells // 4
        maps = features(random, setting.cells, row * setting.cells + column)
        size = SIDE / setting.cells
        hole = [column * size, row * size, size, size]
        shown = np.zeros((SIDE, SIDE, 3), np.uint8)
        crop = Crop(about(holes=[hole], margin=setting.margin), shown)
        seen = seen_by(good["drawn", setting.name], maps, crop, setting.cells)
        assert divmod(seen.cell, setting.cells) == (row, column), setting.name
        assert seen.beside is not None
        assert seen.beside < seen.value
        assert seen.middle < seen.value
        alone = seen_by(
            good["drawn", setting.name], maps, Crop(about(), shown), setting.cells
        )
        assert alone.beside is None
        assert alone.value == seen.value


def test_a_hole_reaches_two_cells_of_the_fine_map_round_the_defect() -> None:
    crop = Crop(about(), np.zeros((SIDE, SIDE, 3), np.uint8))
    left = outside([[80.0, 80.0, 8.0, 8.0]], crop, 28)
    gone = np.argwhere(~left)
    assert gone.min(axis=0).tolist() == [8, 8]
    assert gone.max(axis=0).tolist() == [12, 12]


def test_the_walk_leaves_the_fold_of_the_picture_out_and_ends_at_the_spot(
    tmp_path: Path,
) -> None:
    random = np.random.default_rng(8)
    listed, folds, crops = [], {}, []
    for i in range(12):
        name = f"drawn/normal/{i}"
        folds[name] = i % 3
        picture = part(random, spot=False)
        cv2.imwrite(str(tmp_path / f"{i}.png"), picture[..., ::-1])
        box = {"box": [20, 20, 184, 184]}
        listed.append(
            {
                "id": name,
                "category": "drawn",
                "label": "normal",
                "file": f"{i}.png",
                "parts": [box],
            }
        )
    (tmp_path / "calibration.json").write_text(json.dumps(listed), encoding="utf-8")

    def both(fold: int | None, spot: bool) -> list[Any]:
        shown = part(random, spot)
        cutout = np.ascontiguousarray(shown[20:204, 20:204])
        small = {"region": [0, 0, 184, 184], "seenAt": 184, "size": [184, 184]}
        rows = [
            (about(fold=fold), shown),
            (about(fold=fold, seenAt=90), shown),
            (about(fold=fold, margin=0, box=[0, 0, 184, 184], **small), cutout),
        ]
        smaller = small | {"seenAt": 90}
        rows.append(
            (about(fold=fold, margin=0, box=[0, 0, 184, 184], **smaller), cutout)
        )
        return rows

    for fold in (None, 0, 1, 2):
        for _ in range(12):
            crops += both(fold, spot=False)
    save_walk(tmp_path / "walk.npz", walk_sums([write(tmp_path / "learn", crops)]))
    sums = read_walk([tmp_path / "walk.npz"])
    by_name = {step.name: step for step in WALK}
    counts = {
        name: sums_for(by_name[name], sums, "drawn", 1).count.max()
        for name in ("3 on the belt", "4 from the fit", "4b from both", "5 and smaller")
    }
    assert list(counts.values()) == [24, 12, 36, 24]
    alike = sums_for(by_name["alike, spread"], sums, "drawn", 1)
    assert alike.count.max() == pytest.approx(2000)
    apart = [
        sums_for(by_name[name], sums, "drawn", 1)
        for name in ("3 on the belt", "4 from the fit")
    ]
    middle = sum(own.first[400] / own.count[400] for own in apart) / 2
    assert np.allclose(alike.first[400] / alike.count[400], middle)
    shown = write(tmp_path / "looks", both(1, spot=True)[::2])
    found: dict[str, int] = {}
    for look in walk_looks([shown], sums, tmp_path, folds):
        for name, (cell, _) in look["found"].items():
            found[name] = cell
            x, y = (cell % CELLS + 0.5) / CELLS, (cell // CELLS + 0.5) / CELLS
            side, start = (184, 20) if look["margin"] == 0 else (224, 0)
            assert 56 <= start + x * side <= 80, name
            assert 146 <= start + y * side <= 170, name
    assert len(found) == len(WALK) + 2


def test_the_strongest_step_is_taken_and_comes_back_as_it_was_learned(
    tmp_path: Path,
) -> None:
    hits = {step.name: 3 for step in WALK}
    assert strongest(hits).name == IN_ORDER[0].name
    better = hits | {"normals, covariance": 4, "alike, spread": 4, "8 square crop": 9}
    assert strongest(better).name == "normals, covariance"
    random = np.random.default_rng(9)
    crops = []
    for fold in (0, 1):
        for _ in range(20):
            cutout = np.ascontiguousarray(part(random, spot=False)[20:204, 20:204])
            told = about(
                fold=fold,
                margin=0,
                box=[0, 0, 184, 184],
                region=[0, 0, 184, 184],
                seenAt=184,
                size=[184, 184],
            )
            crops.append((told, cutout))
    sums = walk_sums([write(tmp_path / "normals", crops)])
    walked = {
        "pictures": ["drawn/anomaly/1", "other/anomaly/1"],
        "every": {
            step.name: {"hits": "11" if step.name == "normals, covariance" else "01"}
            for step in WALK
        },
    }
    told = chosen_pointers(walked, sums)
    assert told["drawn"]["name"] == "normals, covariance"
    (tmp_path / "pointer.json").write_text(json.dumps(told), encoding="utf-8")
    again = pointer_in(tmp_path / "pointer.json", "drawn")
    shown = light_map(part(random, spot=True)[20:204, 20:204]).reshape(1, -1, 5)
    both_folds = sums_for(
        next(step for step in WALK if step.name == "normals, covariance"),
        sums,
        "drawn",
        -2,
    )
    assert both_folds.count.max() == 40
    own = learned(both_folds, "c")
    assert np.allclose(again.good.unlikeness(shown), own.unlikeness(shown), rtol=1e-3)
