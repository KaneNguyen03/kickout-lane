import type { Box, Rgb } from "@kickout-lane/core";

const SIDE = 224;
const BLOCK = 8;
const STEP = 4;
const C1 = (0.01 * 255) ** 2;
const C2 = (0.03 * 255) ** 2;
const LUMA = [0.299, 0.587, 0.114] as const;

export const cropOf = (
  { width, height, data }: Rgb,
  [x, y, w, h]: Box,
): Float32Array => {
  const lumaAt = (column: number, row: number) =>
    LUMA.reduce(
      (sum, share, k) =>
        sum + share * (data[(row * width + column) * 3 + k] ?? 0),
      0,
    );
  const crop = new Float32Array(SIDE * SIDE);
  for (let j = 0; j < SIDE; j += 1) {
    const v = Math.min(
      height - 2,
      Math.max(0, y + ((j + 0.5) * h) / SIDE - 0.5),
    );
    const row = Math.floor(v);
    for (let i = 0; i < SIDE; i += 1) {
      const u = Math.min(
        width - 2,
        Math.max(0, x + ((i + 0.5) * w) / SIDE - 0.5),
      );
      const column = Math.floor(u);
      const [across, down] = [u - column, v - row];
      crop[j * SIDE + i] =
        (lumaAt(column, row) * (1 - across) +
          lumaAt(column + 1, row) * across) *
          (1 - down) +
        (lumaAt(column, row + 1) * (1 - across) +
          lumaAt(column + 1, row + 1) * across) *
          down;
    }
  }
  return crop;
};

export const alikeness = (a: Float32Array, b: Float32Array): number => {
  const count = BLOCK * BLOCK;
  let total = 0;
  let blocks = 0;
  for (let top = 0; top + BLOCK <= SIDE; top += STEP) {
    for (let left = 0; left + BLOCK <= SIDE; left += STEP) {
      let [sumA, sumB, squareA, squareB, both] = [0, 0, 0, 0, 0];
      for (let j = top; j < top + BLOCK; j += 1) {
        for (let i = left; i < left + BLOCK; i += 1) {
          const p = a[j * SIDE + i] ?? 0;
          const q = b[j * SIDE + i] ?? 0;
          sumA += p;
          sumB += q;
          squareA += p * p;
          squareB += q * q;
          both += p * q;
        }
      }
      const [meanA, meanB] = [sumA / count, sumB / count];
      const spreadA = squareA / count - meanA * meanA;
      const spreadB = squareB / count - meanB * meanB;
      const shared = both / count - meanA * meanB;
      total +=
        ((2 * meanA * meanB + C1) * (2 * shared + C2)) /
        ((meanA * meanA + meanB * meanB + C1) * (spreadA + spreadB + C2));
      blocks += 1;
    }
  }
  return total / blocks;
};
