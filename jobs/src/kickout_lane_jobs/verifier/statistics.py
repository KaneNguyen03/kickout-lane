from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Mask

Numbers = NDArray[np.float64]
ADDED = 0.01
LEAST = 1e-9


@dataclass
class Sums:
    count: Numbers
    first: Numbers
    squares: Numbers
    second: Numbers

    @classmethod
    def empty(cls, cells: int, features: int, each: bool) -> "Sums":
        square = (features, features)
        return cls(
            np.zeros(cells),
            np.zeros((cells, features)),
            np.zeros((cells, features)),
            np.zeros((cells, *square) if each else square),
        )

    @property
    def each(self) -> bool:
        return self.second.ndim == 3

    def add(self, maps: NDArray[np.floating], counted: Mask) -> None:
        crops, cells, features = maps.shape
        weight = counted.reshape(crops, cells).astype(np.float64)
        values = maps.astype(np.float64) * weight[..., None]
        self.count += weight.sum(axis=0)
        self.first += values.sum(axis=0)
        self.squares += (values**2).sum(axis=0)
        if self.each:
            turned = values.transpose(1, 0, 2)
            self.second += turned.transpose(0, 2, 1) @ turned
        else:
            flat = values.reshape(-1, features)
            self.second += flat.T @ flat

    def joined(self, other: "Sums") -> "Sums":
        return Sums(
            self.count + other.count,
            self.first + other.first,
            self.squares + other.squares,
            self.second + other.second,
        )

    def weighing(self, total: float) -> "Sums":
        share = total / self.count.sum()
        return Sums(
            self.count * share,
            self.first * share,
            self.squares * share,
            self.second * share,
        )

    def of(self, features: int) -> "Sums":
        return Sums(
            self.count,
            self.first[:, :features],
            self.squares[:, :features],
            self.second[..., :features, :features],
        )


@dataclass(frozen=True)
class Good:
    mean: Numbers
    whitening: Numbers

    def unlikeness(self, maps: NDArray[np.floating]) -> NDArray[np.float32]:
        away = maps.astype(np.float64) - self.mean
        if self.whitening.shape == away.shape[1:]:
            white = away * self.whitening
        elif self.whitening.ndim == 3:
            white = np.einsum("ncf,cfg->ncg", away, self.whitening)
        else:
            white = away @ self.whitening
        return np.asarray(np.sqrt((white**2).sum(axis=2)), dtype=np.float32)


def whitening_of(covariance: Numbers) -> Numbers:
    own = np.maximum(np.diagonal(covariance, axis1=-2, axis2=-1), LEAST)
    steady = covariance + ADDED * own[..., None] * np.eye(own.shape[-1])
    return np.asarray(np.linalg.cholesky(np.linalg.inv(steady)), dtype=np.float64)


def learned(sums: Sums, form: str) -> Good:
    total = sums.count.sum()
    second = sums.second.sum(axis=0) if sums.each else sums.second
    if form == "a":
        whole = sums.first.sum(axis=0) / total
        covariance = second / total - np.outer(whole, whole)
        return Good(whole[None, :], whitening_of(covariance))
    seen = sums.count > 0
    count = np.where(seen, sums.count, 1.0)
    mean = np.where(
        seen[:, None], sums.first / count[:, None], sums.first.sum(axis=0) / total
    )
    if form == "p":
        spread = sums.squares / count[:, None] - mean**2
        everywhere = np.maximum((spread * sums.count[:, None]).sum(axis=0), LEAST)
        steady = np.maximum(spread, 0) + ADDED * everywhere / total
        return Good(mean, np.asarray(1 / np.sqrt(steady), dtype=np.float64))
    between = (mean * sums.count[:, None]).T @ mean
    within = (second - between) / total
    if form == "b":
        return Good(mean, whitening_of(within))
    own = sums.second / count[:, None, None] - mean[:, :, None] * mean[:, None, :]
    return Good(mean, whitening_of(np.where(seen[:, None, None], own, within)))


def smoothed(heat: NDArray[np.float32], counted: Mask) -> NDArray[np.float32]:
    def blur(values: NDArray[np.float32]) -> NDArray[np.float32]:
        return np.asarray(
            cv2.GaussianBlur(values, (0, 0), 1.0, borderType=cv2.BORDER_REFLECT),
            dtype=np.float32,
        )

    weight = counted.astype(np.float32)
    share = np.maximum(blur(weight), 1e-6)
    return np.asarray(blur(heat * weight) / share, dtype=np.float32)


def highest(heat: NDArray[np.float32], allowed: Mask) -> tuple[int, float]:
    if not allowed.any():
        return -1, float("nan")
    cell = int(np.where(allowed, heat, -np.inf).argmax())
    return cell, float(heat.reshape(-1)[cell])
