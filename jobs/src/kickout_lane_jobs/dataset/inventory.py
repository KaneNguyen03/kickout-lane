import csv
import io
from dataclasses import dataclass
from pathlib import Path

LABELS = {"Normal": "normal", "Anomaly": "anomaly"}


@dataclass(frozen=True)
class Entry:
    id: str
    category: str
    label: str
    image: str
    mask: str | None


def image_id(category: str, label: str, image: str) -> str:
    return f"{category}/{label}/{Path(image).stem}"


def list_images(root: Path, categories: tuple[str, ...]) -> list[Entry]:
    entries = []
    for category in categories:
        for folder, label in LABELS.items():
            for path in sorted(
                (root / category / "Data" / "Images" / folder).iterdir()
            ):
                image = path.relative_to(root).as_posix()
                mask_path = (
                    root / category / "Data" / "Masks" / folder / f"{path.stem}.png"
                )
                mask = (
                    mask_path.relative_to(root).as_posix()
                    if mask_path.is_file()
                    else None
                )
                entries.append(
                    Entry(
                        image_id(category, label, image), category, label, image, mask
                    )
                )
    return sorted(entries, key=lambda entry: entry.id)


def read_rows(text: str) -> list[dict[str, str]]:
    return list(csv.DictReader(io.StringIO(text)))


def annotations(entries: list[Entry], root: Path) -> tuple[dict[str, str], list[str]]:
    by_image = {entry.image: entry for entry in entries}
    found = []
    kinds: dict[str, str] = {}
    listed = set()
    for category in sorted({entry.category for entry in entries}):
        rows = read_rows(
            (root / category / "image_anno.csv").read_text(encoding="utf-8")
        )
        for row in rows:
            listed.add(row["image"])
            entry = by_image.get(row["image"])
            if entry is None:
                found.append(
                    f"{row['image']}: listed in image_anno.csv, not in the archive"
                )
                continue
            kinds[entry.id] = row["label"]
            if (row["label"] == "normal") != (entry.label == "normal"):
                found.append(f"{entry.id}: image_anno.csv says {row['label']}")
            if (row["mask"] or None) != entry.mask:
                found.append(f"{entry.id}: image_anno.csv names mask {row['mask']!r}")
    found += [
        f"{entry.id}: missing from image_anno.csv"
        for entry in entries
        if entry.image not in listed
    ]
    return kinds, found


def official_split(entries: list[Entry], text: str) -> tuple[dict[str, str], list[str]]:
    categories = {entry.category for entry in entries}
    by_image = {entry.image: entry for entry in entries}
    splits: dict[str, str] = {}
    found = []
    for row in read_rows(text):
        if row["object"] not in categories:
            continue
        entry = by_image.get(row["image"])
        if entry is None:
            found.append(f"{row['image']}: listed in 1cls.csv, not in the archive")
            continue
        if row["label"] != entry.label:
            found.append(f"{entry.id}: 1cls.csv says {row['label']}")
        splits[entry.id] = row["split"]
    found += [
        f"{entry.id}: missing from 1cls.csv"
        for entry in entries
        if entry.id not in splits
    ]
    return splits, found
