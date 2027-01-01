import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import pytest
from kickout_lane_jobs.verifier.__main__ import light_looks, light_pointers
from kickout_lane_jobs.verifier.crops import Crop, cells_of, crops_in, inside
from kickout_lane_jobs.verifier.light import CELLS, light_map, light_on
from kickout_lane_jobs.verifier.masks import hits_on_masks
from kickout_lane_jobs.verifier.pointer import (
    FORMS,
    light_sums,
    pointer_from,
    pointer_in,
)
from kickout_lane_jobs.verifier.settings import (
    AT_FIRST,
    DEEP,
    FEATURES,
    SETTINGS,
    Answers,
    Setting,
    empty_sums,
    good_for,
    key_of,
    outside,
    seen_by,
    taught_by,
)
from kickout_lane_jobs.verifier.statistics import (
    ADDED,
    Sums,
    highest,
    learned,
    smoothed,
)
from kickout_lane_jobs.verifier.sums import THE_FIT, Kept, Key, read_sums, save_sums
from numpy.typing import NDArray

SIDE = 224
POINTER = Path("data/light-pointer.json")


def about(**more: object) -> dict[str, Any]:
    return {
        "picture": "drawn",
        "category": "drawn",
        "condition": "clean",
        "frame": 0,
        "at": 0,
        "of": [0],
        "fold": None,
        "shape": "box",
        "region": [0, 0, SIDE, SIDE],
        "size": None,
        "turned": False,
        "turn": 0,
        "heldOut": False,
        "pixels": [SIDE, SIDE],
        "box": [20.0, 20.0, 184.0, 184.0],
        "shown": [0.0, 0.0, SIDE, SIDE],
        "others": [],
        "holes": [],
    } | more


def blank(**more: object) -> Crop:
    return Crop(about(**more), np.zeros((SIDE, SIDE, 3), np.uint8))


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
        [(about(pixels=[5, 3]), first), (about(pixels=[2, 4], frame=7), second)],
    )
    one, two = list(crops_in(prefix))
    assert np.array_equal(one.pixels, first)
    assert np.array_equal(two.pixels, second)
    assert two.about["frame"] == 7
    with prefix.with_suffix(".bin").open("ab") as sheaf:
        sheaf.write(b"x")
    with pytest.raises(ValueError, match="names"):
        list(crops_in(prefix))


def test_cells_count_on_the_part_and_one_coarse_cell_round_it() -> None:
    _, counted = cells_of(blank(box=[80.0, 96.0, 64.0, 32.0]), 28)
    gone = np.argwhere(counted)
    assert gone.min(axis=0).tolist() == [10, 8]
    assert gone.max(axis=0).tolist() == [17, 19]


def test_cells_beyond_the_frame_do_not_count() -> None:
    own, counted = cells_of(blank(shown=[40.0, 0.0, 184.0, 224.0]), 28)
    assert not counted[:, :5].any()
    assert counted[10, 5]
    assert not own[:, :5].any()


def test_cells_of_a_neighbour_do_not_count_unless_they_are_the_parts_own() -> None:
    crop = blank(box=[0, 0, 120, 224], others=[[100, 0, 124, 224]])
    own, counted = cells_of(crop, 28)
    assert own[0].sum() == 15
    assert counted[:, 14].all()
    assert not counted[:, 15].any()
    assert inside([0, 0, 4.1, 4.1], (SIDE, SIDE), 28).sum() == 1


@pytest.mark.parametrize("form", ["a", "b", "c", "p"])
def test_unlikeness_is_the_distance_from_the_mean_by_the_covariance(form: str) -> None:
    random = np.random.default_rng(2)
    mix = random.normal(size=(3, 3))
    maps = random.normal(size=(400, 2, 3)) @ mix + [[0, 0, 0], [5, 1, -2]]
    sums = Sums.empty(2, 3, each=True)
    sums.add(maps[:150], np.ones((150, 2), dtype=np.bool_))
    other = Sums.empty(2, 3, each=True)
    other.add(maps[150:], np.ones((250, 2), dtype=np.bool_))
    good = learned(sums.joined(other).weighing(3.0), form)
    inner = (maps - maps.mean(axis=0)).reshape(-1, 3)
    pooled = inner.T @ inner / len(inner)
    for cell in range(2):
        here = maps[:, cell]
        mean = maps.reshape(-1, 3).mean(axis=0) if form == "a" else here.mean(axis=0)
        covariance = {
            "a": np.cov(maps.reshape(-1, 3).T, bias=True),
            "b": pooled,
            "c": np.cov(here.T, bias=True),
            "p": np.diag(here.var(axis=0) + ADDED * np.diag(pooled)),
        }[form]
        if form != "p":
            covariance = covariance + ADDED * np.diag(np.diag(covariance))
        away = maps[:5, cell] - mean
        asked = np.sqrt(np.einsum("nf,fg,ng->n", away, np.linalg.inv(covariance), away))
        assert np.allclose(good.unlikeness(maps[:5])[:, cell], asked, rtol=1e-4)


def test_what_does_not_count_is_not_learned_and_takes_the_mean_of_all() -> None:
    random = np.random.default_rng(3)
    maps = random.normal(size=(50, 2, 2))
    maps[:, 1] = 99
    counted = np.ones((50, 2), dtype=np.bool_)
    counted[:, 1] = False
    sums = Sums.empty(2, 2, each=True)
    sums.add(maps, counted)
    for form in ("b", "c", "p"):
        good = learned(sums, form)
        assert np.allclose(good.mean[1], maps[:, 0].mean(axis=0))
        assert np.isfinite(good.unlikeness(maps)).all()


def test_the_highest_cell_is_looked_for_among_those_that_count() -> None:
    heat = np.zeros((28, 28), dtype=np.float32)
    heat[3, 4] = 9
    heat[20, 21] = 5
    counted = np.ones((28, 28), dtype=np.bool_)
    assert highest(smoothed(heat, counted), counted)[0] == 3 * 28 + 4
    counted[:10] = False
    assert highest(smoothed(heat, counted), counted)[0] == 20 * 28 + 21
    assert highest(heat, np.zeros((28, 28), dtype=np.bool_))[0] == -1


def drawn_part(random: np.random.Generator, spot: bool) -> NDArray[np.uint8]:
    picture = np.full((SIDE, SIDE, 3), 60, dtype=np.float64)
    picture[20:204, 20:204] = [180, 150, 90]
    picture[:, 100:124] += 30
    if spot:
        picture[150:166, 60:76] = [60, 40, 40]
    picture += random.normal(0, 4, picture.shape)
    return np.clip(picture, 0, 255).astype(np.uint8)


def test_light_is_read_against_the_part_and_not_the_lamp() -> None:
    random = np.random.default_rng(3)
    picture = drawn_part(random, spot=False)
    own = inside([20, 20, 184, 184], (SIDE, SIDE), CELLS)
    brighter = np.clip(picture.astype(np.int16) + 20, 0, 255).astype(np.uint8)
    lit = light_map(picture, own)
    assert np.abs(np.median(lit[own], axis=0)[:3]).max() == 0
    assert np.abs(light_map(brighter, own) - lit)[own][:, 0].mean() < 1.5
    coarse = light_on(14, lit)
    assert coarse.shape == (14 * 14, 5)
    assert coarse[15, 0] == pytest.approx(lit[2:4, 2:4, 0].mean(), rel=1e-5)
    assert np.array_equal(light_on(28, lit)[29], lit[1, 1])


def test_the_chosen_pointer_is_read_and_points_at_one_cell() -> None:
    random = np.random.default_rng(4)
    names = json.loads(POINTER.read_text(encoding="utf-8"))
    assert sorted(names) == ["candle", "capsules", "cashew", "pcb1"]
    for category, own in names.items():
        pointer = pointer_in(POINTER, category)
        assert pointer.smooth == own["smooth"]
        assert pointer.good.whitening.shape == (CELLS**2, 5, 5)
        cell, value = pointer.point(drawn_part(random, spot=True))
        assert 0 <= cell < CELLS**2
        assert value > 0


def light_kept(random: np.random.Generator) -> Kept:
    def seen(shade: int, **more: object) -> Crop:
        picture = drawn_part(random, spot=False).astype(np.int16)
        picture[20:60, 20:60] += shade
        pixels = np.clip(picture, 0, 255).astype(np.uint8)
        return Crop(about(shape="plain", **more), pixels)

    return light_sums(
        crop
        for category in FORMS
        for fold in (None, 0, 1)
        for _ in range(4)
        for crop in (
            seen(0, category=category, fold=fold),
            seen(0, category=category, fold=fold, size=80.0),
            seen(40, category=category, fold=fold, condition="dim-mild"),
            seen(90, category=category, fold=fold, heldOut=True),
            Crop(about(category=category, fold=fold), drawn_part(random, spot=True)),
        )
    )


def test_light_learns_from_plain_crops_of_its_own_source_and_no_held_out() -> None:
    kept = light_kept(np.random.default_rng(6))
    assert {key.shape for key in kept} == {"plain"}
    assert {key.fold for key in kept} == {THE_FIT, 0, 1}
    assert all(own.count.max() == 4 for own in kept.values())
    for category, form in FORMS.items():
        without = {
            key: own
            for key, own in kept.items()
            if key.category != category
            or (
                (key.fold == THE_FIT) == form.from_the_fit
                and (form.both_sizes or not key.small)
            )
        }
        for spoiled in (False, True):
            own = pointer_from(kept, category, spoiled, None).good
            same = pointer_from(without, category, spoiled, None).good
            assert np.array_equal(own.mean, same.mean)
            assert np.array_equal(own.whitening, same.whitening)
        clean, noisy = (
            pointer_from(kept, category, spoiled, None).good.mean
            for spoiled in (False, True)
        )
        assert abs(noisy - clean).max() > 1


@pytest.mark.parametrize("category", ["capsules", "cashew", "pcb1"])
def test_light_keeps_a_hundredth_of_the_mean_variance_of_its_five(
    category: str,
) -> None:
    sums = Sums.empty(CELLS**2, 5, each=True)
    random = np.random.default_rng(14)
    spread = np.array([40.0, 1.0, 1.0, 5.0, 0.1])
    maps = random.normal(0, 1, (400, CELLS**2, 5)) * spread
    sums.add(maps.astype(np.float32), np.ones((400, CELLS**2), dtype=np.bool_))
    fold = THE_FIT if FORMS[category].from_the_fit else 0
    kept = {Key(category, "plain", CELLS, fold, False, False): sums}
    whitening = pointer_from(kept, category, False, None).good.whitening
    steady = np.linalg.inv(whitening @ whitening.transpose(0, 2, 1))
    seen = maps.astype(np.float32).astype(np.float64)
    away = seen - seen.mean(axis=0)
    covariance = np.einsum("ncf,ncg->cfg", away, away) / 400
    added = steady - covariance
    middle = np.trace(covariance, axis1=1, axis2=2) / 5
    assert np.allclose(added, 0.01 * middle[:, None, None] * np.eye(5), atol=1e-6)


def test_light_learns_nothing_from_the_fold_that_is_left_out() -> None:
    kept = light_kept(np.random.default_rng(11))
    for category in ("candle", "cashew", "pcb1"):
        without = {key: own for key, own in kept.items() if key.fold != 1}
        for spoiled in (False, True):
            left_out = pointer_from(kept, category, spoiled, 1).good
            never_had = pointer_from(without, category, spoiled, None).good
            everything = pointer_from(kept, category, spoiled, None).good
            assert np.array_equal(left_out.mean, never_had.mean)
            assert np.array_equal(left_out.whitening, never_had.whitening)
            assert not np.array_equal(left_out.mean, everything.mean)


def test_light_is_read_by_both_arms_with_its_own_fold_left_out(tmp_path: Path) -> None:
    random = np.random.default_rng(7)
    kept = light_kept(random)
    drawn = [drawn_part(random, spot=True) for _ in range(2)]
    prefix = write(
        tmp_path / "crops",
        [
            (about(category="candle", fold=1), drawn[0]),
            (about(category="candle", fold=1, shape="plain", frame=3), drawn[1]),
        ],
    )
    [look] = light_looks([prefix], kept)
    assert (look["frame"], look["shape"]) == (3, "plain")
    for name, spoiled in (("light n", False), ("light y", True)):
        cell, value = pointer_from(kept, "candle", spoiled, 1).point(drawn[1])
        assert look["found"][name][:2] == [cell, round(value, 4)]


def test_a_part_of_the_fit_is_read_with_each_fold_left_out(tmp_path: Path) -> None:
    random = np.random.default_rng(10)
    kept = light_kept(random)
    pixels = drawn_part(random, spot=True)
    crops = [
        (about(category="cashew", shape="plain", fold=fold), pixels)
        for fold in (None, 1)
    ]
    prefix = write(tmp_path / "crops", crops)
    of_the_fit, own = light_looks([prefix], kept, each_fold=True)
    assert sorted(own["found"]) == ["light n", "light y"]
    assert len(of_the_fit["found"]) == 12
    assert of_the_fit["found"]["light y without 1"] == own["found"]["light y"]
    assert of_the_fit["found"]["light y"] != own["found"]["light y"]
    assert of_the_fit["found"]["light y without 4"] == of_the_fit["found"]["light y"]


def test_light_sees_past_the_hole_where_the_defect_was() -> None:
    random = np.random.default_rng(9)
    kept = light_kept(random)
    spot = [56.0, 146.0, 24.0, 24.0]
    for category in FORMS:
        pointer = pointer_from(kept, category, False, None)
        pixels = drawn_part(random, spot=True)
        whole = pointer.see(Crop(about(shape="plain"), pixels))
        holed = pointer.see(Crop(about(shape="plain", holes=[spot]), pixels))
        assert whole.beside is None
        assert holed.beside is not None
        assert (holed.cell, holed.value, holed.middle) == (
            whole.cell,
            whole.value,
            whole.middle,
        )
        row, column = divmod(whole.cell, CELLS)
        assert 146 <= (row + 0.5) * 8 < 170
        assert 56 <= (column + 0.5) * 8 < 80
        assert holed.beside < whole.value
        assert whole.middle < whole.value


def test_a_pointer_written_out_points_as_it_did(tmp_path: Path) -> None:
    random = np.random.default_rng(8)
    kept = light_kept(random)
    path = tmp_path / "pointers.json"
    path.write_text(json.dumps(light_pointers(kept)["light y"]), encoding="utf-8")
    for category in FORMS:
        own = pointer_from(kept, category, True, None)
        again = pointer_in(path, category)
        part = drawn_part(random, spot=True)
        assert again.smooth == own.smooth
        assert again.point(part)[0] == own.point(part)[0]
        assert again.point(part)[1] == pytest.approx(own.point(part)[1], rel=1e-3)


def test_a_point_is_held_to_the_mask_itself(tmp_path: Path) -> None:
    mask = np.zeros((100, 200), dtype=np.uint8)
    mask[40:60, 100:120] = 1
    cv2.imwrite(str(tmp_path / "mask.png"), mask)
    manifest = tmp_path / "manifest.json"
    image = {"id": "a", "mask": "mask.png", "parts": [{"box": [0, 0, 112, 90]}]}
    manifest.write_text(json.dumps({"images": [image]}), encoding="utf-8")

    def counted(x: float, y: float) -> dict[str, int]:
        one = {
            "picture": "a",
            "category": "drawn",
            "at": [x / 200, y / 100],
            "isOnTheBox": True,
        }
        return hits_on_masks([one], manifest, tmp_path)["drawn"]

    assert counted(110, 50) == {"pictures": 1, "box": 1, "grown": 1, "mask": 1}
    assert counted(121, 50) == {"pictures": 1, "box": 1, "grown": 1, "mask": 0}
    assert counted(125, 50) == {"pictures": 1, "box": 1, "grown": 0, "mask": 0}


def maps_like(
    random: np.random.Generator, cells: int, spot: int | None, light: bool = False
) -> NDArray[np.float32]:
    maps = random.normal(size=(cells**2, FEATURES)).astype(np.float32)
    maps += np.linspace(0, 3, cells**2, dtype=np.float32)[:, None]
    if spot is not None and light:
        maps[spot, DEEP:] += 12
    elif spot is not None:
        maps[spot, :DEEP:2] += 3
        maps[spot, 1:DEEP:2] -= 3
    return maps


def taught(random: np.random.Generator, cells: int, shape: str) -> Kept:
    kept: Kept = {}
    for fold in (THE_FIT, 0, 1):
        own = empty_sums(cells)
        for _ in range(3):
            maps = np.stack([maps_like(random, cells, None) for _ in range(40)])
            own.add(maps, np.ones((40, cells**2), dtype=np.bool_))
        kept[Key("drawn", shape, cells, fold, spoiled=False, small=False)] = own
    return kept


@pytest.mark.parametrize("setting", SETTINGS, ids=lambda setting: setting.name)
def test_every_setting_finds_a_planted_cell_and_what_is_beside_it(
    setting: Setting,
) -> None:
    random = np.random.default_rng(7)
    kept = taught(random, setting.cells, setting.shape)
    good = good_for(kept, "drawn", setting, AT_FIRST, 0)
    row, column = setting.cells // 2, setting.cells // 4
    maps = maps_like(random, setting.cells, row * setting.cells + column)
    side = SIDE / setting.cells
    hole = [column * side, row * side, side, side]
    seen = seen_by(good, maps, blank(holes=[hole]), setting)
    assert divmod(seen.cell, setting.cells) == (row, column)
    assert seen.beside is not None
    assert seen.middle < seen.beside < seen.value
    assert seen_by(good, maps, blank(), setting).beside is None


def test_light_is_seen_only_when_it_is_asked_for() -> None:
    random = np.random.default_rng(8)
    setting = SETTINGS[-1]
    kept = taught(random, 14, setting.shape)
    maps = maps_like(random, 14, 7 * 14 + 3, light=True)
    with_light = Answers(light=True)
    good = good_for(kept, "drawn", setting, with_light, None)
    assert seen_by(good, maps, blank(), setting).cell == 7 * 14 + 3
    blind = good_for(kept, "drawn", setting, AT_FIRST, None)
    assert blind.mean.shape[1] == DEEP
    plain = maps.copy()
    plain[7 * 14 + 3, DEEP:] -= 12
    assert np.array_equal(
        blind.unlikeness(maps[None, :, :DEEP]), blind.unlikeness(plain[None, :, :DEEP])
    )


def test_who_teaches_follows_the_fold_and_the_answers() -> None:
    setting = SETTINGS[0]
    kept: Kept = {}
    for fold in (THE_FIT, 0, 1):
        for spoiled in (False, True):
            for small in (False, True):
                own = empty_sums(14)
                value = 1 + 10 * (fold + 1) + (100 if spoiled else 0)
                value += 1000 if small else 0
                times = 9 if fold == THE_FIT else 1
                maps = np.full((times, 14**2, FEATURES), value, dtype=np.float32)
                own.add(maps, np.ones((times, 14**2), dtype=np.bool_))
                kept[Key("drawn", "box", 14, fold, spoiled, small)] = own

    def mean(answers: Answers, left_out: int | None) -> float:
        sums = taught_by(kept, "drawn", setting, answers, left_out)
        return float(sums.first[0, 0] / sums.count[0])

    own_size = Answers(both_sizes=False)
    assert mean(own_size, None) == pytest.approx((1 + (11 + 21) / 2) / 2)
    assert mean(own_size, 0) == pytest.approx((1 + 21) / 2)
    assert mean(AT_FIRST, 1) == pytest.approx((1 + 11) / 2 + 500)
    everything = Answers(spoiled=True, both_sizes=False)
    assert mean(everything, 1) == pytest.approx((1 + 11) / 2 + 50)
    assert [Answers.named(a.name) for a in (own_size, everything)] == [
        own_size,
        everything,
    ]


def test_sums_come_back_and_add_up(tmp_path: Path) -> None:
    random = np.random.default_rng(9)
    kept = taught(random, 14, "box")
    save_sums(tmp_path / "half.npz", kept)
    joined = read_sums([tmp_path / "half.npz", tmp_path / "half.npz"])
    assert joined.keys() == kept.keys()
    for key, own in joined.items():
        assert np.array_equal(own.second, 2 * kept[key].second)
        assert own.count.sum() == 2 * kept[key].count.sum()
    crop = blank(fold=3, size=115.0, condition="dim-mild", shape="square")
    assert key_of(crop, 28) == Key("drawn", "square", 28, 3, spoiled=True, small=True)


def test_a_hole_reaches_two_cells_of_the_fine_map_round_the_defect() -> None:
    gone = np.argwhere(~outside([[80.0, 80.0, 8.0, 8.0]], blank(), 28))
    assert gone.min(axis=0).tolist() == [8, 8]
    assert gone.max(axis=0).tolist() == [12, 12]


def test_a_cell_seen_seldom_far_from_nought_still_has_a_covariance(
    tmp_path: Path,
) -> None:
    random = np.random.default_rng(10)
    key = Key("drawn", "box", 14, THE_FIT, spoiled=False, small=False)
    own = empty_sums(14)
    for _ in range(4):
        maps = 40 + 1e-3 * random.normal(size=(5, 14**2, FEATURES))
        own.add(maps, np.ones((5, 14**2), dtype=np.bool_))
    save_sums(tmp_path / "few.npz", {key: own})
    good = learned(read_sums([tmp_path / "few.npz"])[key].weighing(1.0), "c")
    assert np.isfinite(good.whitening).all()
