from collections.abc import Sequence

import numpy as np
from numpy.typing import NDArray

from kickout_lane_jobs.dataset.images import hamming

DHASH_LIMIT = 6
COSINE_LIMIT = 0.97
DHASH_WATCH = 8
COSINE_WATCH = 0.95


def dhash_pairs(
    ids: Sequence[str], categories: Sequence[str], hashes: Sequence[int], limit: int
) -> list[tuple[str, str, int]]:
    pairs = []
    for first in range(len(ids)):
        for second in range(first + 1, len(ids)):
            if categories[first] != categories[second]:
                continue
            distance = hamming(hashes[first], hashes[second])
            if distance <= limit:
                pairs.append((ids[first], ids[second], distance))
    return pairs


def centred(
    categories: Sequence[str], vectors: NDArray[np.float32]
) -> NDArray[np.float32]:
    result = np.zeros_like(vectors, dtype=np.float64)
    for category in sorted(set(categories)):
        members = [index for index, name in enumerate(categories) if name == category]
        block = vectors[members].astype(np.float64)
        block = block - block.mean(axis=0)
        result[members] = block / np.linalg.norm(block, axis=1, keepdims=True)
    return result.astype(np.float32)


def cosine_pairs(
    ids: Sequence[str],
    categories: Sequence[str],
    vectors: NDArray[np.float32],
    floor: float,
) -> list[tuple[str, str, float]]:
    pairs = []
    for category in sorted(set(categories)):
        members = [index for index, name in enumerate(categories) if name == category]
        block = vectors[members].astype(np.float64)
        similarity = block @ block.T
        rows, columns = np.nonzero(np.triu(similarity >= floor, k=1))
        pairs += [
            (ids[members[row]], ids[members[column]], float(similarity[row, column]))
            for row, column in zip(rows.tolist(), columns.tolist(), strict=True)
        ]
    return sorted(pairs)


def cosine_spread(
    categories: Sequence[str], vectors: NDArray[np.float32]
) -> dict[str, dict[str, float]]:
    spread = {}
    for category in sorted(set(categories)):
        members = [index for index, name in enumerate(categories) if name == category]
        block = vectors[members].astype(np.float64)
        upper = (block @ block.T)[np.triu_indices(len(members), k=1)]
        spread[category] = {
            name: round(float(np.quantile(upper, quantile)), 4)
            for name, quantile in (
                ("min", 0.0),
                ("median", 0.5),
                ("p99", 0.99),
                ("p999", 0.999),
                ("max", 1.0),
            )
        }
    return spread
