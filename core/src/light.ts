import type { Rgb } from "./image.ts";
import { labOf } from "./lab.ts";
import type { Region } from "./crop.ts";
import { middleOf } from "./heat.ts";
import type { Box } from "./scene.ts";
import { shrunkTo } from "./shrink.ts";

export const LIGHT_CELLS = 28;
export const LIGHT_NUMBERS = 5;
const FINE = 112;
const STEP = FINE / LIGHT_CELLS;
const REACH = 2;
const ALL = LIGHT_CELLS ** 2;

export const plainRegion = (
  { width, height }: Rgb,
  [x, y, w, h]: Box,
): Region | null => {
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const region = {
    left,
    top,
    width: Math.min(width, Math.ceil(x + w)) - left,
    height: Math.min(height, Math.ceil(y + h)) - top,
  };
  return w > 0 && h > 0 && region.width > 0 && region.height > 0
    ? region
    : null;
};

export const plainCrop = (
  image: Rgb,
  { left, top, width, height }: Region,
): Rgb => {
  const data = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    const from = ((top + y) * image.width + left) * 3;
    data.set(image.data.subarray(from, from + width * 3), y * width * 3);
  }
  return { width, height, data };
};

const spreadIn = (fine: Float32Array, row: number, column: number) => {
  const total = (valueOf: (value: number) => number) => {
    let sum = 0;
    for (let y = 0; y < STEP; y += 1) {
      let few = 0;
      for (let x = 0; x < STEP; x += 1) {
        const at = (row * STEP + y) * FINE + column * STEP + x;
        few = Math.fround(few + valueOf(fine[at * 3] ?? 0));
      }
      sum = Math.fround(sum + few);
    }
    return sum;
  };
  const mean = Math.fround(total((value) => value) / STEP ** 2);
  const squares = total((value) => {
    const away = Math.fround(value - mean);
    return Math.fround(away * away);
  });
  return Math.fround(Math.sqrt(Math.fround(squares / STEP ** 2)));
};

const mirrored = (at: number) =>
  at < 0 ? -1 - at : at >= LIGHT_CELLS ? 2 * LIGHT_CELLS - 1 - at : at;

const around = (cells: Float32Array, row: number, column: number) => {
  let sum = 0;
  for (let y = row - REACH; y <= row + REACH; y += 1) {
    for (let x = column - REACH; x <= column + REACH; x += 1) {
      sum += cells[(mirrored(y) * LIGHT_CELLS + mirrored(x)) * 3] ?? 0;
    }
  }
  return Math.fround(sum / (2 * REACH + 1) ** 2);
};

export const lightOf = (crop: Rgb): Float32Array => {
  const lab = labOf(crop);
  const fine = shrunkTo(
    {
      width: lab.width,
      height: lab.height,
      channels: 3,
      data: Float32Array.from(lab.data),
    },
    FINE,
  );
  const { data: cells } = shrunkTo(fine, LIGHT_CELLS);
  const middles = [0, 1, 2].map((c) =>
    middleOf(
      Float32Array.from({ length: ALL }, (_, i) => cells[i * 3 + c] ?? 0),
    ),
  );
  const out = new Float32Array(ALL * LIGHT_NUMBERS);
  for (let cell = 0; cell < ALL; cell += 1) {
    const [row, column] = [Math.floor(cell / LIGHT_CELLS), cell % LIGHT_CELLS];
    const light = cells[cell * 3] ?? 0;
    out.set(
      [
        light - (middles[0] ?? 0),
        (cells[cell * 3 + 1] ?? 0) - (middles[1] ?? 0),
        (cells[cell * 3 + 2] ?? 0) - (middles[2] ?? 0),
        spreadIn(fine.data, row, column),
        light - around(cells, row, column),
      ],
      cell * LIGHT_NUMBERS,
    );
  }
  return out;
};
