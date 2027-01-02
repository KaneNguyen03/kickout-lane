import json
from pathlib import Path

import numpy as np
import pytest
from kickout_lane_jobs.export.bits import CATEGORIES, unpacked
from kickout_lane_jobs.export.drawn import PICTURES, pixels_of
from kickout_lane_jobs.export.reference import read_crops, read_drawn
from kickout_lane_jobs.verifier.frozen import LIGHT, frozen_light_looks
from kickout_lane_jobs.verifier.light import light_map
from kickout_lane_jobs.verifier.pointer import pointer_in

KEPT = Path("evals/results/export")
CELLS = 784
LAST_BITS = 2e-4
DECIDES = 1e-3


def test_what_is_kept_of_the_drawn_pictures_is_the_frozen_readings(
    tmp_path: Path,
) -> None:
    read_drawn(tmp_path / "drawn.json")
    here = json.loads((tmp_path / "drawn.json").read_text(encoding="utf-8"))
    kept = json.loads((KEPT / "drawn.json").read_text(encoding="utf-8"))
    assert "AMD" in kept["processor"] or "Intel" in kept["processor"]
    assert len(kept["pictures"]) == len(PICTURES)
    for own, other in zip(here["pictures"], kept["pictures"], strict=True):
        assert own["name"] == other["name"]
        assert (own["cells"] is None) == (other["cells"] is None)
        if own["cells"] is not None:
            cells = [unpacked(one["cells"]) for one in (own, other)]
            assert np.abs(cells[0] - cells[1]).max() <= LAST_BITS
        for name in CATEGORIES:
            assert own["exact"][name] == pytest.approx(
                other["exact"][name], abs=DECIDES
            )


def test_what_is_kept_of_real_parts_is_read_by_the_frozen_pointer() -> None:
    for name in CATEGORIES:
        pointer = pointer_in(LIGHT, name)
        few = json.loads((KEPT / f"few-{name}.json").read_text(encoding="utf-8"))
        for one in few:
            cells = unpacked(one["cells"]).reshape(1, CELLS, -1)
            heat = pointer.good.unlikeness(cells)
            assert int(heat.argmax()) == one["told"][0]
            assert float(heat.max()) == pytest.approx(one["exact"][0], abs=1e-5)
            assert float(np.median(heat)) == pytest.approx(one["exact"][1], abs=1e-5)


def test_crops_are_read_by_the_frozen_command_and_the_numbers_lie_in_turn(
    tmp_path: Path,
) -> None:
    about = {
        "picture": "drawn",
        "category": "cashew",
        "condition": "clean",
        "frame": 0,
        "at": 0,
        "of": [0],
        "fold": None,
        "shape": "plain",
        "region": [0, 0, 1, 1],
        "size": None,
        "turned": False,
        "turn": 0,
        "holes": [],
    }
    pictures = [pixels_of(drawn) for drawn in PICTURES[24:28]]
    prefix = tmp_path / "crops"
    prefix.with_suffix(".jsonl").write_text(
        "".join(
            json.dumps(about | {"frame": i, "pixels": [one.shape[1], one.shape[0]]})
            + "\n"
            for i, one in enumerate(pictures)
        ),
        encoding="utf-8",
    )
    prefix.with_suffix(".bin").write_bytes(b"".join(one.tobytes() for one in pictures))
    read_crops(prefix)
    looks = json.loads((tmp_path / "crops-python.json").read_text(encoding="utf-8"))
    assert looks == json.loads(json.dumps(frozen_light_looks([prefix], LIGHT)))
    numbers = np.fromfile(tmp_path / "crops.f32", dtype="<f4").reshape(4, -1)
    pointer = pointer_in(LIGHT, "cashew")
    for one, own in zip(pictures, numbers, strict=True):
        assert np.array_equal(own[:-CELLS], light_map(one).reshape(-1))
        assert np.array_equal(own[-CELLS:], pointer.heat(one).reshape(-1))
