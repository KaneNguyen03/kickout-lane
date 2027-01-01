from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.verifier.crops import Mask

Numbers = NDArray[np.float64]
RIDGE = 0.01
FORMS = ("a", "b", "c")


@dataclass
class Sums:
    count: Numbers
    first: Numbers
    second: Numbers
    each: bool

    @classmethod
    def empty(cls, cells: int, features: int, each: bool) -> "Sums":
        square = (features, features)
        return cls(
            np.zeros(cells),
            np.zeros((cells, features)),
            np.zeros((cells, *square) if each else square),
            each,
        )

    def add(self, maps: NDArray[np.floating], counted: Mask) -> None:
        crops, cells, features = maps.shape
        weight = counted.reshape(crops, cells).astype(np.float64)
        values = maps.astype(np.float64) * weight[..., None]
        self.count += weight.sum(axis=0)
        self.first += values.sum(axis=0)
        if self.each:
            turned = values.transpose(1, 0, 2)
            self.second += turned.transpose(0, 2, 1) @ turned
        else:
            flat = values.reshape(-1, features)
            self.second += flat.T @ flat

    def weighing(self, total: float) -> "Sums":
        share = total / self.count.max()
        return Sums(
            self.count * share, self.first * share, self.second * share, self.each
        )

    def joined(self, other: "Sums") -> "Sums":
        if self.each != other.each:
            raise ValueError("sums for each cell and for all do not add up")
        return Sums(
            self.count + other.count,
            self.first + other.first,
            self.second + other.second,
            self.each,
        )


@dataclass(frozen=True)
class Good:
    form: str
    mean: Numbers
    whitening: Numbers

    def unlikeness(self, maps: NDArray[np.floating]) -> NDArray[np.float32]:
        away = maps.astype(np.float64) - self.mean
        if self.form == "c":
            white = np.einsum("ncf,cfg->ncg", away, self.whitening)
        else:
            white = away @ self.whitening
        return np.asarray(np.sqrt((white**2).sum(axis=2)), dtype=np.float32)


def whitening_of(covariance: Numbers) -> Numbers:
    features = covariance.shape[-1]
    spread = np.trace(covariance, axis1=-2, axis2=-1) / features
    steady = covariance + RIDGE * spread[..., None, None] * np.eye(features)
    return np.asarray(np.linalg.cholesky(np.linalg.inv(steady)), dtype=np.float64)


def learned(sums: Sums, form: str) -> Good:
    total = sums.count.sum()
    second = sums.second.sum(axis=0) if sums.each else sums.second
    whole = sums.first.sum(axis=0) / total
    if form == "a":
        covariance = second / total - np.outer(whole, whole)
        return Good(form, whole[None, :], whitening_of(covariance))
    if (sums.count < 2).any():
        raise ValueError("a cell was seen less than twice")
    mean = sums.first / sums.count[:, None]
    if form == "b":
        between = (mean * sums.count[:, None]).T @ mean
        return Good(form, mean, whitening_of((second - between) / total))
    if not sums.each:
        raise ValueError("a covariance for each cell needs sums for each cell")
    own = sums.second / sums.count[:, None, None] - mean[:, :, None] * mean[:, None, :]
    return Good(form, mean, whitening_of(own))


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
