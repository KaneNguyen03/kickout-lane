import hashlib
import io
import json
import tarfile
from pathlib import Path

import pytest
from kickout_lane_jobs.dataset import archive
from kickout_lane_jobs.dataset.archive import Pin, RefusedError, fetch, verified

CATEGORIES = ("candle", "capsules")


def tar_of(*members: tarfile.TarInfo | tuple[str, bytes]) -> bytes:
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w", format=tarfile.GNU_FORMAT) as tar:
        for member in members:
            if isinstance(member, tarfile.TarInfo):
                tar.addfile(member)
                continue
            name, data = member
            info = tarfile.TarInfo(name)
            info.size = len(data)
            tar.addfile(info, io.BytesIO(data))
    return buffer.getvalue()


def pin_of(data: bytes) -> Pin:
    return Pin("https://example.org/a.tar", len(data), sha(data), CATEGORIES)


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def opener(data: bytes) -> archive.Opener:
    return lambda url: io.BytesIO(data)


good = tar_of(
    ("VisA/candle/Data/Images/Normal/0000.JPG", b"candle"),
    ("VisA/capsules/Data/Images/Anomaly/000.JPG", b"capsule"),
    ("VisA/fryum/Data/Images/Normal/000.JPG", b"fryum"),
    ("split_csv/1cls.csv", b"object,split\n"),
)


def files_under(folder: Path) -> list[str]:
    return sorted(
        p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()
    )


def test_unpacks_only_the_pinned_categories_and_records_the_archive(
    tmp_path: Path,
) -> None:
    destination = tmp_path / "visa"
    fetched = fetch(pin_of(good), destination, opener(good))

    assert fetched.files == 2
    assert files_under(destination) == [
        "ARCHIVE.json",
        "candle/Data/Images/Normal/0000.JPG",
        "capsules/Data/Images/Anomaly/000.JPG",
    ]
    assert json.loads((destination / "ARCHIVE.json").read_text())["sha256"] == sha(good)
    assert verified(pin_of(good), destination)


def refused_and_untouched(tmp_path: Path, data: bytes, pin: Pin, reason: str) -> None:
    destination = tmp_path / "visa"
    fetch(pin_of(good), destination, opener(good))
    before = files_under(destination)

    with pytest.raises(RefusedError, match=reason):
        fetch(pin, destination, opener(data))

    assert files_under(destination) == before
    assert not destination.with_name("visa.partial").exists()


def test_refuses_an_archive_cut_half_way_and_keeps_the_last_good_copy(
    tmp_path: Path,
) -> None:
    refused_and_untouched(tmp_path, good[: len(good) // 2], pin_of(good), "bytes|tar")


def test_fetches_again_after_a_cut(tmp_path: Path) -> None:
    destination = tmp_path / "visa"
    with pytest.raises(RefusedError):
        fetch(pin_of(good), destination, opener(good[:3000]))
    assert not destination.exists()

    assert fetch(pin_of(good), destination, opener(good)).files == 2


def test_refuses_another_version_of_the_archive(tmp_path: Path) -> None:
    other = tar_of(("VisA/candle/Data/Images/Normal/0000.JPG", b"CANDLE"))
    pin = Pin(pin_of(good).url, len(other), sha(good), CATEGORIES)
    refused_and_untouched(tmp_path, other, pin, "SHA-256")


def test_refuses_an_archive_longer_than_its_pin(tmp_path: Path) -> None:
    pin = Pin(pin_of(good).url, len(good) - 512, sha(good), CATEGORIES)
    refused_and_untouched(tmp_path, good, pin, "runs past")


def test_refuses_an_unpinned_archive_unless_asked_to_record_it(tmp_path: Path) -> None:
    pin = Pin(pin_of(good).url, len(good), None, CATEGORIES)
    refused_and_untouched(tmp_path, good, pin, "no SHA-256")

    assert fetch(pin, tmp_path / "recorded", opener(good), record=True).sha256 == sha(
        good
    )


def link(name: str, kind: bytes, target: str) -> tarfile.TarInfo:
    info = tarfile.TarInfo(name)
    info.type = kind
    info.linkname = target
    return info


@pytest.mark.parametrize(
    ("member", "reason"),
    [
        (("../candle/x.JPG", b"x"), "path outside"),
        (("/etc/candle/x.JPG", b"x"), "path outside"),
        (("VisA/candle/../../x.JPG", b"x"), "path outside"),
        (link("VisA/candle/x.JPG", tarfile.SYMTYPE, "/etc/passwd"), "link"),
        (link("VisA/candle/y.JPG", tarfile.LNKTYPE, "VisA/fryum/a.JPG"), "link"),
        (link("VisA/capsules/fifo", tarfile.FIFOTYPE, ""), "link or a device"),
    ],
    ids=["dot-dot", "absolute", "dot-dot inside", "symlink", "hard link", "fifo"],
)
def test_refuses_a_member_that_escapes_or_links(
    tmp_path: Path, member: tarfile.TarInfo | tuple[str, bytes], reason: str
) -> None:
    data = tar_of(("VisA/candle/Data/Images/Normal/0001.JPG", b"ok"), member)
    refused_and_untouched(tmp_path, data, pin_of(data), reason)


def test_refuses_a_member_whose_size_lies(tmp_path: Path) -> None:
    whole = tar_of(("VisA/candle/Data/Images/Normal/0002.JPG", b"z" * 4096))
    cut = whole[: 512 + 1000]
    refused_and_untouched(tmp_path, cut, pin_of(cut), "not a whole tar")


def test_refuses_a_member_larger_than_any_picture(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    destination = tmp_path / "visa"
    fetch(pin_of(good), destination, opener(good))
    monkeypatch.setattr(archive, "MEMBER_LIMIT", 4)

    with pytest.raises(RefusedError, match="claims"):
        fetch(pin_of(good), destination, opener(good))
    assert verified(pin_of(good), destination)
