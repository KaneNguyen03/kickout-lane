import type { Rgb } from "./image.ts";
import type { Box } from "./scene.ts";

export const CROP_SIDE = 224;

export type Region = {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};

const roundThe = ([x, y, w, h]: Box, across: number, down: number) => {
  const width = Math.round(across);
  const height = Math.round(down);
  return {
    left: Math.round(x + w / 2 - width / 2),
    top: Math.round(y + h / 2 - height / 2),
    width,
    height,
  };
};

export const squareOf = (box: Box, margin: number): Region => {
  const side = Math.max(box[2], box[3]) * (1 + 2 * margin);
  return roundThe(box, side, side);
};

export const stretchedOf = (box: Box, margin: number): Region =>
  roundThe(box, box[2] * (1 + 2 * margin), box[3] * (1 + 2 * margin));

const tapsOf = (size: number, side: number) => {
  const ratio = size / side;
  const support = Math.max(1, ratio);
  const most = Math.ceil(2 * support) + 3;
  const starts = new Int32Array(side);
  const counts = new Int32Array(side);
  const weights = new Float64Array(side * most);
  for (let o = 0; o < side; o += 1) {
    const centre = (o + 0.5) * ratio;
    const first = Math.max(0, Math.floor(centre - support));
    const last = Math.min(size - 1, Math.ceil(centre + support));
    let total = 0;
    for (let i = first; i <= last; i += 1) {
      const weight = Math.max(0, 1 - Math.abs((i + 0.5 - centre) / support));
      weights[o * most + i - first] = weight;
      total += weight;
    }
    for (let k = o * most; k < (o + 1) * most; k += 1) {
      weights[k] = (weights[k] ?? 0) / total;
    }
    starts[o] = first;
    counts[o] = last - first + 1;
  }
  return { most, starts, counts, weights };
};

const withinThe = (from: number, size: number, end: number) =>
  Int32Array.from({ length: size }, (_, i) =>
    Math.min(end - 1, Math.max(0, from + i)),
  );

export const cropOf = (
  { data, width, height }: Rgb,
  region: Region,
  side: number = CROP_SIDE,
): Rgb => {
  const across = tapsOf(region.width, side);
  const down = tapsOf(region.height, side);
  const columns = withinThe(region.left, region.width, width);
  const rows = withinThe(region.top, region.height, height);
  const middle = new Float32Array(side * region.height * 3);
  const out = new Uint8Array(side * side * 3);
  for (let y = 0; y < region.height; y += 1) {
    const row = (rows[y] ?? 0) * width;
    for (let o = 0; o < side; o += 1) {
      const first = across.starts[o] ?? 0;
      const count = across.counts[o] ?? 0;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < count; k += 1) {
        const weight = across.weights[o * across.most + k] ?? 0;
        const at = (row + (columns[first + k] ?? 0)) * 3;
        r += weight * (data[at] ?? 0);
        g += weight * (data[at + 1] ?? 0);
        b += weight * (data[at + 2] ?? 0);
      }
      const to = (y * side + o) * 3;
      middle[to] = r;
      middle[to + 1] = g;
      middle[to + 2] = b;
    }
  }
  const line = side * 3;
  const sums = new Float64Array(line);
  for (let o = 0; o < side; o += 1) {
    const first = down.starts[o] ?? 0;
    const count = down.counts[o] ?? 0;
    sums.fill(0);
    for (let k = 0; k < count; k += 1) {
      const weight = down.weights[o * down.most + k] ?? 0;
      const from = (first + k) * line;
      for (let x = 0; x < line; x += 1) {
        sums[x] = (sums[x] ?? 0) + weight * (middle[from + x] ?? 0);
      }
    }
    for (let x = 0; x < line; x += 1) {
      out[o * line + x] = Math.min(255, Math.max(0, Math.round(sums[x] ?? 0)));
    }
  }
  return { width: side, height: side, data: out };
};

export const turned = ({ width, height, data }: Rgb): Rgb => {
  const out = new Uint8Array(data.length);
  for (let from = 0; from < data.length; from += 3) {
    const to = data.length - 3 - from;
    out[to] = data[from] ?? 0;
    out[to + 1] = data[from + 1] ?? 0;
    out[to + 2] = data[from + 2] ?? 0;
  }
  return { width, height, data: out };
};
