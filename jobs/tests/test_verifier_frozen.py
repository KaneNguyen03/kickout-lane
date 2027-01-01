import json
from pathlib import Path
from typing import Any

import numpy as np
import pytest
from kickout_lane_jobs.verifier.crops import Crop
from kickout_lane_jobs.verifier.frozen import LIGHT, frozen_light_looks
from kickout_lane_jobs.verifier.network import (
    EXACT,
    apart,
    network_from,
    network_in,
    network_told,
)
from kickout_lane_jobs.verifier.pointer import pointer_in
from kickout_lane_jobs.verifier.settings import (
    BY_NAME,
    DEEP,
    FEATURES,
    empty_sums,
    seen_by,
)
from kickout_lane_jobs.verifier.sums import THE_FIT, Kept, Key

SIDE = 224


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
        "heldOut": False,
        "pixels": [SIDE, SIDE],
        "box": [20.0, 20.0, 184.0, 184.0],
        "shown": [0.0, 0.0, SIDE, SIDE],
        "others": [],
        "holes": [],
        "turn": 0,
    } | more


@pytest.mark.parametrize("told", ["c14-box ynn", "p28-square nyn"])
def test_a_network_written_out_sees_as_it_did(tmp_path: Path, told: str) -> None:
    random = np.random.default_rng(1)
    setting = BY_NAME[told.split(" ")[0]]
    places = setting.cells**2
    mixing = np.eye(FEATURES) + random.normal(0, 0.1, (FEATURES, FEATURES))

    def drawn(crops: int) -> Any:
        return 3 + random.normal(0, 1, (crops, places, FEATURES)) @ mixing

    kept: Kept = {}
    for fold in (THE_FIT, 0):
        key = Key("drawn", setting.shape, setting.cells, fold, False, False)
        kept[key] = empty_sums(setting.cells)
        for _ in range(4):
            kept[key].add(drawn(60), np.ones((60, places), dtype=np.bool_))
    path = tmp_path / "network.json"
    path.write_text(json.dumps(network_told(kept, "drawn", told, 16)), "utf-8")
    stored, exact = network_in(path), network_from(kept, "drawn", told)
    assert (stored.category, stored.told) == ("drawn", told)
    assert stored.name == f"network {setting.name}"
    assert stored.good.mean.shape == (places, DEEP)
    pixels = np.zeros((SIDE, SIDE, 3), dtype=np.uint8)
    crop = Crop(about(shape=setting.shape), pixels)
    looks: list[dict[str, Any]] = []
    for _ in range(5):
        [maps] = drawn(1)
        maps[random.integers(places)] += 4
        found = {
            name: seen_by(network.good, maps, crop, setting).told()
            for name, network in ((EXACT, exact), (stored.name, stored))
        }
        looks.append({"found": found})
    between = apart(looks)
    assert (between["looks"], between["moved"]) == (5, 0)
    assert between["most"] < 0.005
    assert between["most in the middle"] < 0.005
    looks[0]["found"][stored.name] = [-1, 1.0, 1.0, None]
    assert apart(looks)["moved"] == 1


def test_light_as_it_is_frozen_reads_from_its_file_alone(tmp_path: Path) -> None:
    random = np.random.default_rng(2)
    pixels = random.integers(0, 256, (SIDE, SIDE, 3), dtype=np.uint8)
    prefix = tmp_path / "crops"
    shapes = ("box", "plain")
    lines = [json.dumps(about(category="cashew", shape=shape)) for shape in shapes]
    prefix.with_suffix(".jsonl").write_text("\n".join(lines) + "\n", "utf-8")
    prefix.with_suffix(".bin").write_bytes(pixels.tobytes() * 2)
    [look] = frozen_light_looks([prefix], LIGHT)
    cell, value = pointer_in(LIGHT, "cashew").point(pixels)
    assert look["found"]["light"][:2] == [cell, round(value, 4)]
    assert look["shape"] == "plain"
