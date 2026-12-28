import hashlib
import json
import shutil
import tarfile
import urllib.request
from collections.abc import Callable, Iterator
from dataclasses import dataclass
from pathlib import Path, PurePosixPath
from typing import IO, Protocol, cast

CHUNK = 1024 * 1024
MEMBER_LIMIT = 64 * 1024 * 1024
USER_AGENT = "dataset-fetch/1"


class Readable(Protocol):
    def read(self, size: int = -1, /) -> bytes: ...


Opener = Callable[[str], Readable]


class RefusedError(Exception):
    pass


@dataclass(frozen=True)
class Pin:
    url: str
    size: int
    sha256: str | None
    categories: tuple[str, ...]


@dataclass(frozen=True)
class Fetched:
    size: int
    sha256: str
    files: int


def load_pin(path: Path) -> Pin:
    data = json.loads(path.read_text(encoding="utf-8"))["archive"]
    return Pin(
        url=data["url"],
        size=data["size"],
        sha256=data["sha256"],
        categories=tuple(data["categories"]),
    )


def open_url(url: str) -> Readable:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    response: Readable = urllib.request.urlopen(request, timeout=120)
    return response


class CountingReader:
    def __init__(self, stream: Readable, limit: int) -> None:
        self.stream = stream
        self.limit = limit
        self.count = 0
        self.digest = hashlib.sha256()

    def read(self, size: int = -1, /) -> bytes:
        data = self.stream.read(size)
        self.count += len(data)
        if self.count > self.limit:
            raise RefusedError(f"the archive runs past its pinned {self.limit} bytes")
        self.digest.update(data)
        return data

    def drain(self) -> None:
        while self.read(CHUNK):
            pass


def relative_member(member: tarfile.TarInfo, categories: tuple[str, ...]) -> str | None:
    path = PurePosixPath(member.name)
    if path.is_absolute() or ".." in path.parts or "\\" in member.name:
        raise RefusedError(f"member {member.name!r} has a path outside the archive")
    parts = [part for part in path.parts if part != "."]
    for start in (0, 1):
        if len(parts) > start and parts[start] in categories:
            if not (member.isfile() or member.isdir()):
                raise RefusedError(f"member {member.name!r} is a link or a device")
            return "/".join(parts[start:])
    return None


def copy_member(source: IO[bytes], target: Path, size: int) -> None:
    written = 0
    if target.exists():
        raise RefusedError(f"member {target.name!r} appears twice")
    with target.open("xb") as output:
        while chunk := source.read(CHUNK):
            written += len(chunk)
            output.write(chunk)
    if written != size:
        raise RefusedError(f"{target.name} holds {written} bytes, not {size}")


def unpack(reader: CountingReader, staging: Path, categories: tuple[str, ...]) -> int:
    files = 0
    try:
        with tarfile.open(fileobj=cast(IO[bytes], reader), mode="r|") as archive:
            for member in archive:
                relative = relative_member(member, categories)
                if relative is None or member.isdir():
                    continue
                if member.size > MEMBER_LIMIT:
                    raise RefusedError(
                        f"member {member.name!r} claims {member.size} bytes"
                    )
                source = archive.extractfile(member)
                if source is None:
                    raise RefusedError(f"member {member.name!r} cannot be read")
                target = staging / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                copy_member(source, target, member.size)
                files += 1
        reader.drain()
    except tarfile.TarError as error:
        raise RefusedError(f"the archive is not a whole tar: {error}") from error
    return files


def fetch(
    pin: Pin, destination: Path, opener: Opener = open_url, record: bool = False
) -> Fetched:
    staging = destination.with_name(destination.name + ".partial")
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    try:
        reader = CountingReader(opener(pin.url), pin.size)
        files = unpack(reader, staging, pin.categories)
        sha256 = reader.digest.hexdigest()
        if reader.count != pin.size:
            raise RefusedError(
                f"the archive holds {reader.count} bytes, not {pin.size}"
            )
        if pin.sha256 is None and not record:
            raise RefusedError(f"the pin has no SHA-256; this archive's is {sha256}")
        if pin.sha256 is not None and sha256 != pin.sha256:
            raise RefusedError(f"the archive's SHA-256 is {sha256}, not {pin.sha256}")
        fetched = Fetched(reader.count, sha256, files)
        (staging / "ARCHIVE.json").write_text(
            json.dumps({"url": pin.url, "size": fetched.size, "sha256": sha256}) + "\n",
            encoding="utf-8",
        )
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    promote(staging, destination)
    return fetched


def promote(staging: Path, destination: Path) -> None:
    old = destination.with_name(destination.name + ".old")
    if old.exists():
        shutil.rmtree(old)
    if destination.exists():
        destination.rename(old)
    try:
        staging.rename(destination)
    except BaseException:
        if old.exists():
            old.rename(destination)
        shutil.rmtree(staging, ignore_errors=True)
        raise
    try:
        shutil.rmtree(old)
    except OSError:
        pass


def verified(pin: Pin, destination: Path) -> bool:
    record = destination / "ARCHIVE.json"
    if pin.sha256 is None or not record.is_file():
        return False
    data = json.loads(record.read_text(encoding="utf-8"))
    return bool(data.get("sha256") == pin.sha256 and data.get("size") == pin.size)


def stream_pictures(
    pin: Pin, opener: Opener = open_url
) -> Iterator[tuple[str, str, str, bytes]]:
    reader = CountingReader(opener(pin.url), pin.size)
    try:
        with tarfile.open(fileobj=cast(IO[bytes], reader), mode="r|") as archive:
            for member in archive:
                parts = [
                    part for part in PurePosixPath(member.name).parts if part != "."
                ]
                if not member.isfile() or "Images" not in parts:
                    continue
                at = parts.index("Images")
                folder = parts[at + 1] if at + 2 < len(parts) else ""
                if at < 2 or folder not in ("Normal", "Anomaly"):
                    continue
                if member.size > MEMBER_LIMIT:
                    raise RefusedError(
                        f"member {member.name!r} claims {member.size} bytes"
                    )
                source = archive.extractfile(member)
                if source is None:
                    raise RefusedError(f"member {member.name!r} cannot be read")
                label = "normal" if folder == "Normal" else "anomaly"
                yield parts[at - 2], label, PurePosixPath(parts[-1]).stem, source.read()
        reader.drain()
    except tarfile.TarError as error:
        raise RefusedError(f"the archive is not a whole tar: {error}") from error
    if reader.count != pin.size or reader.digest.hexdigest() != pin.sha256:
        raise RefusedError("the streamed archive does not match its pin")
