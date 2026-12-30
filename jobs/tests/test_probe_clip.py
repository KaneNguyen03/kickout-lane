import re
import shutil
import sys
from collections.abc import Callable, Iterator
from pathlib import Path
from types import ModuleType
from typing import Any

import cv2
import numpy as np
import pytest
from clips import (
    CELL,
    CLOCK,
    code_of,
    coded,
    cut_short,
    lasting,
    patched,
    turned,
    wavering,
    with_colours,
    written,
)
from kickout_lane_jobs.dataset.boxes import Box
from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.probe import clip as clip_module
from kickout_lane_jobs.probe import intake as intake_module
from kickout_lane_jobs.probe.clip import (
    REFUSALS,
    Clip,
    Refused,
    check_file,
    check_times,
    evenly,
    open_clip,
)
from kickout_lane_jobs.probe.container import Facts, deeper_than_eight, read_facts
from kickout_lane_jobs.probe.intake import Misplaced, intake, spans_of
from kickout_lane_jobs.probe.places import Place, Shift, linked

FRAMES = 40
TICKS = CLOCK // 30
SLOW_EVERY_FOURTH = [TICKS * (3 if index % 4 == 3 else 1) for index in range(FRAMES)]


@pytest.fixture(scope="session")
def plain(tmp_path_factory: pytest.TempPathFactory) -> Path:
    return written(tmp_path_factory.mktemp("clips") / "plain.mp4", FRAMES)


@pytest.fixture
def copy(plain: Path, tmp_path: Path) -> Path:
    folder = tmp_path / "clips"
    folder.mkdir()
    return Path(shutil.copy(plain, folder / "one.mp4"))


def upside(image: Image) -> bool:
    height, width = image.shape[:2]
    red = image[CELL // 2, width * 3 // 4]
    blue = image[height * 3 // 4, CELL // 2]
    return bool(red[2] > 150 > red[0] and blue[0] > 150 > blue[2])


def read_all(clip: ModuleType, path: Path) -> list[Any]:
    opened = clip.open_clip(path)
    everything = set(range(len(opened.times)))
    return [image for _, _, image in clip.pictures(opened, everything)]


def stored_turned(path: Path, degrees: int) -> Path:
    back = {90: cv2.ROTATE_90_COUNTERCLOCKWISE, 180: cv2.ROTATE_180}
    back[270] = cv2.ROTATE_90_CLOCKWISE
    written(path, 3, lambda index: np.asarray(cv2.rotate(coded(index), back[degrees])))
    return turned(path, degrees)


def turn_is_kept(clip: ModuleType, _: ModuleType, path: Path) -> None:
    for degrees in (90, 180, 270):
        images = read_all(clip, stored_turned(path, degrees))
        assert [image.shape for image in images] == [(720, 1280, 3)] * 3
        assert all(upside(image) for image in images)


def every_picture_once(clip: ModuleType, _: ModuleType, path: Path) -> None:
    assert [code_of(image) for image in read_all(clip, path)] == list(range(FRAMES))


def rate_by_the_clock(clip: ModuleType, _: ModuleType, path: Path) -> None:
    opened = clip.open_clip(wavering(path, SLOW_EVERY_FOURTH))
    seconds = sum(SLOW_EVERY_FOURTH[:-1]) / CLOCK
    assert len(opened.times) == FRAMES
    assert opened.rate == pytest.approx((FRAMES - 1) / seconds, abs=0.01)
    assert opened.late == pytest.approx(9 / 39)


def an_early_end_is_refused(clip: ModuleType, _: ModuleType, path: Path) -> None:
    with pytest.raises(clip.Refused, match="ends early"):
        clip.open_clip(cut_short(path, 0.5))


def red_is_red(clip: ModuleType, _: ModuleType, path: Path) -> None:
    blue, _, red = read_all(clip, path)[0][CELL // 2, 900]
    assert red > 190
    assert blue < 60


def hdr_is_refused(clip: ModuleType, _: ModuleType, path: Path) -> None:
    for transfer in (16, 18):
        with pytest.raises(clip.Refused, match="hdr"):
            shutil.copy(path, path.with_name("hdr.mp4"))
            clip.open_clip(with_colours(path.with_name("hdr.mp4"), 9, transfer, 9))


def overlays_show_their_own_frame(
    _: ModuleType, intake: ModuleType, path: Path
) -> None:
    out = path.parent.parent / "page"
    seen = intake.intake(path.parent, out)["clip 1"]["spans"]["whole"]["frames"]
    codes = [
        code_of(np.asarray(cv2.imread(str(out / frame["overlay"])), np.uint8))
        for frame in seen
    ]
    assert codes == [frame["frame"] for frame in seen]
    assert len(set(codes)) == 12


def an_empty_clip_is_refused(clip: ModuleType, _: ModuleType, path: Path) -> None:
    with pytest.raises(clip.Refused, match="empty"):
        clip.open_clip(written(path, 1))


Check = Callable[[ModuleType, ModuleType, Path], None]
BROKEN: list[tuple[str, str, str, str, Check]] = [
    (
        "the turn ignored",
        "clip",
        "cv2.CAP_PROP_ORIENTATION_AUTO, 1",
        "cv2.CAP_PROP_ORIENTATION_AUTO, 0",
        turn_is_kept,
    ),
    (
        "frames read twice",
        "clip",
        "        yield index, seconds, np.asarray(image, dtype=np.uint8)\n",
        "        yield index, seconds, np.asarray(image, dtype=np.uint8)\n" * 2,
        every_picture_once,
    ),
    (
        "the rate taken from the header",
        "clip",
        "return (len(self.times) - 1) / (self.times[-1] - self.times[0])",
        "return self.stated_rate",
        rate_by_the_clock,
    ),
    (
        "a clip that ends early taken for whole",
        "clip",
        "< stated_seconds - MISSING",
        "< 0",
        an_early_end_is_refused,
    ),
    (
        "colours in the wrong order",
        "clip",
        "np.asarray(image, dtype=np.uint8)",
        "np.asarray(image, dtype=np.uint8)[..., ::-1]",
        red_is_red,
    ),
    (
        "HDR read as if it were not",
        "clip",
        "BRIGHT_RANGE = {16, 18}",
        "BRIGHT_RANGE = set()",
        hdr_is_refused,
    ),
    (
        "overlays of another frame",
        "intake",
        "drawn(picked[index], shown)",
        "drawn(picked[frames[slot - 1]], shown)",
        overlays_show_their_own_frame,
    ),
    (
        "an empty clip read",
        "clip",
        'raise Refused("empty")',
        "return",
        an_empty_clip_is_refused,
    ),
]


@pytest.fixture
def bend() -> Iterator[Callable[[str, str, str], dict[str, ModuleType]]]:
    modules = {"clip": clip_module, "intake": intake_module}

    def load(which: str, old: str, new: str) -> dict[str, ModuleType]:
        made = {}
        for name, module in modules.items():
            source = Path(str(module.__file__)).read_text(encoding="utf-8")
            if name == which:
                assert source.count(old) == 1
                source = source.replace(old, new)
            fresh = ModuleType(module.__name__)
            sys.modules[module.__name__] = fresh
            exec(compile(source, f"{name} bent", "exec"), fresh.__dict__)
            made[name] = fresh
        return made

    yield load
    for module in modules.values():
        sys.modules[module.__name__] = module


@pytest.mark.parametrize("check", [row[4] for row in BROKEN])
def test_the_intake_as_it_stands(check: Check, copy: Path) -> None:
    check(clip_module, intake_module, copy)


@pytest.mark.parametrize(
    ("which", "old", "new", "check"),
    [row[1:] for row in BROKEN],
    ids=[row[0] for row in BROKEN],
)
def test_a_broken_intake_is_caught(
    which: str,
    old: str,
    new: str,
    check: Check,
    copy: Path,
    bend: Callable[[str, str, str], dict[str, ModuleType]],
) -> None:
    made = bend(which, old, new)
    with pytest.raises((AssertionError, pytest.fail.Exception)):
        check(made["clip"], made["intake"], copy)


@pytest.mark.parametrize(
    ("facts", "reason"),
    [
        (Facts(0, 1, 16, False, False), "hdr"),
        (Facts(0, 1, None, True, False), "hdr"),
        (Facts(0, 1, None, False, True), "hdr"),
        (Facts(None, 1, 1, False, False), "mirrored"),
    ],
)
def test_what_the_file_says_can_refuse_it(facts: Facts, reason: str) -> None:
    with pytest.raises(Refused, match=reason):
        check_file(facts)


@pytest.mark.parametrize(
    ("times", "stated", "reason"),
    [
        ((), 0.0, "empty"),
        ((0.0,), 0.0, "empty"),
        ((0.0, 0.03, 0.03), 0.0, "clock"),
        ((0.0, 0.06, 0.03), 0.0, "clock"),
        (tuple(i / 30 for i in range(30)), 1.5, "ends early"),
        (tuple(i / 120 for i in range(120)), 1.0, "slow motion"),
        (tuple(i / 15 for i in range(15)), 1.0, "too few"),
    ],
)
def test_what_the_clock_says_can_refuse_it(
    times: tuple[float, ...], stated: float, reason: str
) -> None:
    with pytest.raises(Refused, match=reason):
        check_times(times, stated)


@pytest.mark.parametrize("rate", [24, 30, 60])
def test_the_usual_rates_pass(rate: int) -> None:
    check_times(tuple(i / rate for i in range(rate)), 1.4)


@pytest.mark.parametrize(
    ("profile", "depth", "deep"),
    [("01", "f8", False), ("02", "fa", True), ("02", "f8", True), ("01", "fa", True)],
)
def test_ten_bits_are_seen_though_the_phone_writes_eight(
    profile: str, depth: str, deep: bool
) -> None:
    record = bytes.fromhex(f"01{profile}20000000000000000000" + "99f000fcfc" + depth)
    assert len(record) == 18
    assert deeper_than_eight(record) is deep


def test_a_mirrored_file_is_not_read_as_a_turned_one(copy: Path) -> None:
    with pytest.raises(Refused, match="mirrored"):
        open_clip(turned(copy, 0, mirrored=True))


def test_a_file_that_is_no_video_is_refused(tmp_path: Path) -> None:
    path = tmp_path / "one.mp4"
    for data in (b"", b"not a video", b"\x00\x00\x00\x08moov" * 3):
        path.write_bytes(data)
        with pytest.raises(Refused, match="unreadable"):
            open_clip(path)


def test_a_file_that_may_not_be_opened_is_refused_without_its_name(
    tmp_path: Path, capfd: pytest.CaptureFixture[str]
) -> None:
    folder = tmp_path / "clips"
    folder.mkdir()
    path = folder / "IMG_20261230_101112.mp4"
    path.write_bytes(bytes(64))
    path.chmod(0)
    clips = intake(folder, tmp_path / "page")
    assert clips == {"clip 1": {"refused": "unreadable"}}
    assert "IMG_" not in "".join(capfd.readouterr())


def test_a_small_picture_is_refused(tmp_path: Path) -> None:
    path = written(tmp_path / "one.mp4", 3, lambda index: coded(index, 960, 540))
    with pytest.raises(Refused, match="small"):
        open_clip(path)


def test_sixty_a_second_are_read_at_thirty() -> None:
    times = tuple(index / 60 for index in range(60))
    assert evenly(times) == list(range(0, 60, 2))


def test_every_refusal_speaks_both_languages() -> None:
    assert all(len(words) == 2 and all(words) for words in REFUSALS.values())


def test_the_file_says_its_turn_and_its_length(copy: Path) -> None:
    lasting(turned(copy, 90), 2 * CLOCK)
    assert read_facts(copy) == Facts(90, 2.0, None, False, False)


def lasts(seconds: float) -> Clip:
    times = tuple(index / 30 for index in range(int(seconds * 30) + 1))
    return Clip(Path("none"), None, times, 30)


def test_the_spans_of_the_shots() -> None:
    assert spans_of("1", lasts(15)) == {"whole": (1, 14)}
    assert spans_of("5", lasts(16)) == {"empty": (1, 4), "laid": (11, 15)}
    for shot, seconds in (("1", 7), ("4", 5), ("5", 11)):
        with pytest.raises(Refused, match="short"):
            spans_of(shot, lasts(seconds))


SECRETS = ["+10.7769+106.7009", "Somebody's phone", "SERIAL12345", "2026-12-30T10:11"]


def test_nothing_private_leaves_the_file(
    copy: Path, tmp_path: Path, capfd: pytest.CaptureFixture[str]
) -> None:
    secret = "".join(SECRETS).encode()
    patched(copy, b"udta", lambda body: body + secret)
    if secret not in copy.read_bytes():
        copy.write_bytes(copy.read_bytes() + b"\x00\x00\x00\x51udta" + secret)
    assert secret in copy.read_bytes()
    named = copy.rename(copy.with_name("IMG_20261230_101112.mp4"))
    out = tmp_path / "page"
    intake(named.parent, out)
    said = "".join(capfd.readouterr()).encode()
    for path in [*out.rglob("*")]:
        said += path.name.encode() + (path.read_bytes() if path.is_file() else b"")
    for private in [*SECRETS, "IMG_", "20261230", str(tmp_path), "udta"]:
        assert private.encode() not in said


def test_nothing_is_written_into_a_repository(copy: Path, tmp_path: Path) -> None:
    here = Path(__file__).parent
    for clips, out in (
        (copy.parent, here / "page"),
        (copy.parent, here.parent / "data" / "unreviewed" / "page"),
        (here, tmp_path / "page"),
    ):
        with pytest.raises(Misplaced, match="outside one"):
            intake(clips, out)
        assert not out.exists()
    link = tmp_path / "link"
    link.symlink_to(here)
    with pytest.raises(Misplaced, match="outside one"):
        intake(copy.parent, link / "page")


def test_the_movement_of_the_phone_is_handed_on_to_the_places(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    folder = tmp_path / "clips"
    folder.mkdir()
    still = coded(0)
    written(folder / "one.mp4", FRAMES, lambda i: np.roll(still, 6 * i, axis=1))
    handed: list[list[Shift]] = []

    def linked_and_noted(found: list[list[Box]], at: list[Shift]) -> list[Place]:
        handed.append(at)
        return linked(found, at)

    monkeypatch.setattr(intake_module, "linked", linked_and_noted)
    clips = intake(folder, tmp_path / "page")
    frames = clips["clip 1"]["spans"]["whole"]["frames"]
    assert [across for across, _ in handed[0]] == pytest.approx(
        [6 * frame["frame"] for frame in frames], abs=6
    )
    assert max(abs(down) for _, down in handed[0]) < 6


def test_the_pictures_come_without_a_figure(
    copy: Path, tmp_path: Path, capfd: pytest.CaptureFixture[str]
) -> None:
    out, drawn_on = tmp_path / "pictures", tmp_path / "page"
    shutil.copy(copy, copy.with_name("1.mp4"))
    intake(copy.parent, out, only_pictures=True)
    names = sorted(path.name for path in out.iterdir())
    assert names == [f"clip-1-whole-{slot:02}.jpg" for slot in range(1, 13)]
    intake(copy.parent, drawn_on)
    plain, boxed = (
        np.asarray(cv2.imread(str(folder / names[0])), np.int16)
        for folder in (out, drawn_on)
    )
    assert np.abs(boxed - plain).max() > 100
    assert code_of(plain.astype(np.uint8)) == code_of(boxed.astype(np.uint8))
    said = "".join(capfd.readouterr())
    assert "The clip is shorter than its shot needs." in said
    assert "Video ngắn quá" in said


def test_a_used_folder_is_refused(copy: Path) -> None:
    with pytest.raises(Misplaced, match="not empty"):
        intake(copy.parent, copy.parent)


def test_one_shot_filmed_twice_is_refused(copy: Path, tmp_path: Path) -> None:
    shutil.copy(copy, copy.with_name("1.mp4"))
    shutil.copy(copy, copy.with_name("shot-1.mov"))
    with pytest.raises(Misplaced, match="one shot"):
        intake(copy.parent, tmp_path / "page")


def test_a_shot_that_no_phone_wrote_is_refused_and_another_clip_says_so(
    tmp_path: Path,
) -> None:
    folder = tmp_path / "clips"
    folder.mkdir()
    shutil.copy(written(folder / "1.mkv", 13), folder / "other.mkv")
    clips = intake(folder, tmp_path / "page")
    assert clips["shot 1"] == {"refused": "another kind"}
    assert clips["clip 1"]["checked"] is False
    assert "not checked" in (tmp_path / "page" / "page.html").read_text("utf-8")


def test_the_page_names_what_was_refused(copy: Path, tmp_path: Path) -> None:
    copy.rename(copy.with_name("1.mp4"))
    intake(copy.parent, tmp_path / "page")
    page = (tmp_path / "page" / "page.html").read_text(encoding="utf-8")
    assert re.search(r"<b>shot 1</b>: The clip is shorter", page)
    assert "Video ngắn quá" in page
