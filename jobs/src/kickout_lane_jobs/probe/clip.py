import os
import struct
from collections.abc import Iterator
from dataclasses import dataclass
from itertools import pairwise
from pathlib import Path

import cv2
import numpy as np

from kickout_lane_jobs.dataset.images import Image
from kickout_lane_jobs.probe.container import Facts, read_facts
from kickout_lane_jobs.probe.measures import LONG_SIDE, RATE

os.environ["OPENCV_FFMPEG_LOGLEVEL"] = "-8"

BRIGHT_RANGE = {16, 18}
FASTEST = 65
SLOWEST = 20
MISSING = 0.5
LATE = 1.5

REFUSALS = {
    "unreadable": (
        "The file cannot be opened: it is cut off, or it is not a video.",
        "Tệp không mở được. Hãy gửi lại tệp gốc bằng AirDrop, cáp hoặc Google "
        "Drive, đừng gửi qua Zalo hay Messenger.",
    ),
    "empty": (
        "There is no picture in the file.",
        "Trong tệp không có hình nào. Hãy quay lại cảnh này.",
    ),
    "ends early": (
        "The file says that it lasts longer than its pictures do: it was cut off "
        "on the way.",
        "Tệp bị đứt giữa chừng khi gửi. Hãy gửi lại đúng tệp đó, không cần quay lại.",
    ),
    "hdr": (
        "The clip is HDR. Read as an ordinary one its brightness and colours "
        "would be wrong.",
        "Video quay ở chế độ HDR. iPhone: Cài đặt > Camera > Quay video > tắt "
        "Video HDR. Android: trong cài đặt của ứng dụng Camera, tắt HDR hoặc "
        "HDR10+ của video. Rồi quay lại cảnh này.",
    ),
    "mirrored": (
        "The picture is mirrored or turned in a way that is not a quarter turn.",
        "Video bị lật gương. Hãy quay bằng camera sau, không dùng camera trước.",
    ),
    "small": (
        f"The longer side of the picture is under {LONG_SIDE} pixels.",
        "Hình quá nhỏ. Hãy chọn 1080p trong cài đặt Camera và gửi tệp gốc, đừng "
        "gửi qua ứng dụng chat vì nó nén nhỏ video.",
    ),
    "slow motion": (
        f"There are more than {FASTEST} pictures a second: slow motion.",
        "Đây là video quay chậm. Hãy chọn chế độ Video thường, 30 hình/giây, rồi "
        "quay lại cảnh này.",
    ),
    "too few": (
        f"There are fewer than {SLOWEST} pictures a second.",
        "Video có quá ít hình mỗi giây. Hãy chọn chế độ Video thường, 30 "
        "hình/giây (đừng dùng tua nhanh), rồi quay lại cảnh này.",
    ),
    "clock": (
        "The times of the pictures do not rise from one to the next.",
        "Tệp ghi sai thời gian của các hình. Hãy gửi lại tệp gốc, chưa cắt, chưa sửa.",
    ),
    "another kind": (
        "The file is neither MP4 nor MOV, so its turn and HDR cannot be checked.",
        "Đây không phải tệp gốc của điện thoại. Hãy gửi tệp gốc, chưa đổi định dạng.",
    ),
    "short": (
        "The clip is shorter than its shot needs.",
        "Video ngắn quá. Hãy quay lại cảnh này cho đủ số giây ghi trên tờ hướng dẫn.",
    ),
}


class Refused(Exception):
    def __init__(self, reason: str) -> None:
        super().__init__(reason)
        self.reason = reason
        self.english, self.vietnamese = REFUSALS[reason]


@dataclass(frozen=True)
class Clip:
    path: Path
    facts: Facts | None
    times: tuple[float, ...]
    stated_rate: float

    @property
    def rate(self) -> float:
        return (len(self.times) - 1) / (self.times[-1] - self.times[0])

    @property
    def gaps(self) -> list[float]:
        return [b - a for a, b in pairwise(self.times)]

    @property
    def late(self) -> float:
        usual = float(np.median(self.gaps))
        return sum(gap > LATE * usual for gap in self.gaps) / len(self.gaps)


def opened(path: Path) -> cv2.VideoCapture:
    capture = cv2.VideoCapture(str(path), cv2.CAP_FFMPEG)
    if not capture.isOpened():
        raise Refused("unreadable")
    capture.set(cv2.CAP_PROP_ORIENTATION_AUTO, 1)
    return capture


def clocked(capture: cv2.VideoCapture) -> Iterator[tuple[int, float]]:
    index = 0
    while capture.grab():
        yield index, capture.get(cv2.CAP_PROP_POS_MSEC) / 1000
        index += 1


def check_file(facts: Facts | None) -> None:
    if facts is None:
        return
    if facts.transfer in BRIGHT_RANGE or facts.dolby or facts.ten_bit:
        raise Refused("hdr")
    if facts.turn is None:
        raise Refused("mirrored")


def check_times(times: tuple[float, ...], stated_seconds: float) -> None:
    if len(times) < 2:
        raise Refused("empty")
    if any(b <= a for a, b in pairwise(times)):
        raise Refused("clock")
    if times[-1] - times[0] < stated_seconds - MISSING:
        raise Refused("ends early")
    rate = (len(times) - 1) / (times[-1] - times[0])
    if rate > FASTEST:
        raise Refused("slow motion")
    if rate < SLOWEST:
        raise Refused("too few")


def open_clip(path: Path) -> Clip:
    try:
        facts = read_facts(path)
    except (struct.error, IndexError, ZeroDivisionError) as broken:
        raise Refused("unreadable") from broken
    check_file(facts)
    capture = opened(path)
    width = capture.get(cv2.CAP_PROP_FRAME_WIDTH)
    height = capture.get(cv2.CAP_PROP_FRAME_HEIGHT)
    stated_rate = capture.get(cv2.CAP_PROP_FPS)
    count = capture.get(cv2.CAP_PROP_FRAME_COUNT)
    times = tuple(seconds for _, seconds in clocked(capture))
    capture.release()
    stated = facts.seconds if facts else count / stated_rate if stated_rate else 0.0
    check_times(times, stated)
    if max(width, height) < LONG_SIDE:
        raise Refused("small")
    return Clip(path, facts, times, stated_rate)


def evenly(times: tuple[float, ...]) -> list[int]:
    kept = [0]
    for index, seconds in enumerate(times):
        if seconds - times[kept[-1]] >= 0.75 / RATE:
            kept.append(index)
    return kept


def pictures(clip: Clip, wanted: set[int]) -> Iterator[tuple[int, float, Image]]:
    capture = opened(clip.path)
    for index, seconds in clocked(capture):
        if index not in wanted:
            continue
        ok, image = capture.retrieve()
        if not ok or seconds != clip.times[index]:
            raise Refused("unreadable")
        yield index, seconds, np.asarray(image, dtype=np.uint8)
    capture.release()
