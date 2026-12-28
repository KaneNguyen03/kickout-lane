import hashlib
from pathlib import Path

from kickout_lane_jobs.dataset.inventory import against_manifest, list_images


def plant(root: Path, name: str, data: bytes) -> None:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def tree(root: Path) -> list[dict[str, object]]:
    plant(root, "candle/Data/Images/Normal/0000.JPG", b"normal")
    plant(root, "candle/Data/Images/Anomaly/000.JPG", b"anomaly")
    plant(root, "candle/Data/Masks/Anomaly/000.png", b"mask")
    return [
        {
            "id": "candle/anomaly/000",
            "image": "candle/Data/Images/Anomaly/000.JPG",
            "sha256": hashlib.sha256(b"anomaly").hexdigest(),
            "mask": "candle/Data/Masks/Anomaly/000.png",
            "mask_sha256": hashlib.sha256(b"mask").hexdigest(),
            "kinds": ["chunk of wax missing", "wax melded out of the candle"],
        },
        {
            "id": "candle/normal/0000",
            "image": "candle/Data/Images/Normal/0000.JPG",
            "sha256": hashlib.sha256(b"normal").hexdigest(),
            "mask": None,
            "mask_sha256": None,
            "kinds": [],
        },
    ]


KINDS = {
    "candle/anomaly/000": "chunk of wax missing,wax melded out of the candle",
    "candle/normal/0000": "normal",
    "candle/normal/0001": "normal",
}


def test_agrees_with_the_manifest_it_was_made_from(tmp_path: Path) -> None:
    committed = tree(tmp_path)
    assert (
        against_manifest(list_images(tmp_path, ("candle",)), tmp_path, committed, KINDS)
        == []
    )


def test_names_a_picture_changed_removed_or_added_and_a_changed_mask(
    tmp_path: Path,
) -> None:
    committed = tree(tmp_path)
    plant(tmp_path, "candle/Data/Images/Normal/0000.JPG", b"changed")
    plant(tmp_path, "candle/Data/Masks/Anomaly/000.png", b"other mask")
    plant(tmp_path, "candle/Data/Images/Normal/0001.JPG", b"new")
    (tmp_path / "candle/Data/Images/Anomaly/000.JPG").unlink()

    assert against_manifest(
        list_images(tmp_path, ("candle",)), tmp_path, committed, KINDS
    ) == [
        "candle/anomaly/000: in the manifest, not in the archive",
        "candle/normal/0000: its bytes differ from the manifest",
        "candle/normal/0001: in the archive, not in the manifest",
    ]


def test_names_a_mask_that_differs(tmp_path: Path) -> None:
    committed = tree(tmp_path)
    plant(tmp_path, "candle/Data/Masks/Anomaly/000.png", b"other mask")

    assert against_manifest(
        list_images(tmp_path, ("candle",)), tmp_path, committed, KINDS
    ) == ["candle/anomaly/000: its mask differs from the manifest"]


def test_names_a_defect_name_that_differs(tmp_path: Path) -> None:
    committed = tree(tmp_path)
    renamed = KINDS | {"candle/anomaly/000": "weird candle wick"}

    assert against_manifest(
        list_images(tmp_path, ("candle",)), tmp_path, committed, renamed
    ) == ["candle/anomaly/000: its defect names differ from the manifest"]
