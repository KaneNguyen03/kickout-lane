import type { Rgb } from "./image.ts";
import { nearestRank } from "./pace.ts";

export type Lags = readonly [one: number, three: number, eight: number];

export type Numbers = {
  readonly light: number;
  readonly dark: number;
  readonly middle: number;
  readonly bright: number;
  readonly washed: number;
  readonly burnt: number;
  readonly laplacian: number;
  readonly difference: number | null;
  readonly dx: number | null;
  readonly dy: number | null;
  readonly jerk: number | null;
  readonly sure: number | null;
  readonly grain: number;
  readonly flat: number;
  readonly block: number;
  readonly across: Lags;
  readonly down: Lags;
};

type Plane = {
  readonly width: number;
  readonly height: number;
  readonly luma: Float32Array;
};
type Profiles = { readonly along: Float32Array; readonly down: Float32Array };
type Speed = readonly [across: number, down: number];
type Before = {
  readonly at: number;
  readonly small: Plane;
  readonly profiles: Profiles;
  readonly speed: Speed | null;
};

const HALF = 2;
const SMALL = 160;
const BLOCK = 16;
const EVERY = 4;
const JPEG = 8;
const LAGS = [1, 3, 8] as const;
const QUIET = 0.1;
const FARTHEST = 1 / 8;
const ANOTHER_PLACE = 8;
const SUREST = 99;
const WASHED = 200;
const BURNT = 240;
const NO_DETAIL = 0.3;
const BINS = 1024;
const FRAME_MS = 1000 / 30;
const GRAIN_OF_FINE = Math.sqrt(Math.PI / 2) / 6;

const lumaInto = (
  { data, width }: Rgb,
  out: Float32Array,
  left: number,
  top: number,
  columns: number,
  rows: number,
  step: number,
) => {
  let to = 0;
  for (let y = 0; y < rows; y += 1) {
    let at = ((top + y * step) * width + left) * 3;
    for (let x = 0; x < columns; x += 1) {
      out[to] =
        0.299 * (data[at] ?? 0) +
        0.587 * (data[at + 1] ?? 0) +
        0.114 * (data[at + 2] ?? 0);
      to += 1;
      at += 3 * step;
    }
  }
};

const halfOf = (image: Rgb): Plane => {
  const width = Math.floor(image.width / HALF);
  const height = Math.floor(image.height / HALF);
  const luma = new Float32Array(width * height);
  lumaInto(image, luma, 0, 0, width, height, HALF);
  return { width, height, luma };
};

const smallOf = (half: Plane): Plane => {
  const cell = Math.max(
    1,
    Math.round(Math.max(half.width, half.height) / SMALL),
  );
  const width = Math.floor(half.width / cell);
  const height = Math.floor(half.height / cell);
  const luma = new Float32Array(width * height);
  for (let y = 0; y < height * cell; y += 1) {
    const row = Math.floor(y / cell) * width;
    const from = y * half.width;
    for (let x = 0; x < width * cell; x += 1) {
      const to = row + Math.floor(x / cell);
      luma[to] = (luma[to] ?? 0) + (half.luma[from + x] ?? 0);
    }
  }
  for (let i = 0; i < luma.length; i += 1) {
    luma[i] = (luma[i] ?? 0) / (cell * cell);
  }
  return { width, height, luma };
};

const profilesOf = ({ width, height, luma }: Plane): Profiles => {
  const along = new Float32Array(width);
  const down = new Float32Array(height);
  for (let y = 0; y < height; y += 1) {
    let total = 0;
    for (let x = 0; x < width; x += 1) {
      const value = luma[y * width + x] ?? 0;
      along[x] = (along[x] ?? 0) + value / height;
      total += value;
    }
    down[y] = total / width;
  }
  return { along, down };
};

const lightsOf = ({ luma }: Plane) => {
  const bins = new Uint32Array(BINS);
  let total = 0;
  for (let i = 0; i < luma.length; i += 1) {
    const value = luma[i] ?? 0;
    const bin = Math.min(BINS - 1, Math.floor((value * BINS) / 256));
    bins[bin] = (bins[bin] ?? 0) + 1;
    total += value;
  }
  const rank = (share: number) => {
    const wanted = Math.max(1, Math.ceil(share * luma.length));
    let seen = 0;
    const bin = bins.findIndex((count) => {
      seen += count;
      return seen >= wanted;
    });
    return ((bin + 0.5) * 256) / BINS;
  };
  const shareFrom = (least: number) =>
    bins
      .subarray(Math.floor((least * BINS) / 256))
      .reduce((sum, count) => sum + count, 0) / luma.length;
  return {
    light: total / luma.length,
    dark: rank(0.05),
    middle: rank(0.5),
    bright: rank(0.95),
    washed: shareFrom(WASHED),
    burnt: shareFrom(BURNT),
  };
};

const laplacianOf = ({ width, height, luma }: Plane) => {
  let total = 0;
  let squares = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let i = y * width + 1; i < (y + 1) * width - 1; i += 1) {
      const value =
        (luma[i - 1] ?? 0) +
        (luma[i + 1] ?? 0) +
        (luma[i - width] ?? 0) +
        (luma[i + width] ?? 0) -
        4 * (luma[i] ?? 0);
      total += value;
      squares += value * value;
      count += 1;
    }
  }
  return squares / count - (total / count) ** 2;
};

const slopesOf = (profile: Float32Array) =>
  profile.map((value, i) => value - (profile[i - 1] ?? value));

const shiftOf = (before: Float32Array, after: Float32Array) => {
  const a = slopesOf(before);
  const b = slopesOf(after);
  const farthest = Math.round(a.length * FARTHEST);
  const apart = new Float64Array(2 * farthest + 1);
  for (let i = 0; i < apart.length; i += 1) {
    const shift = i - farthest;
    const from = Math.max(0, -shift);
    const to = Math.min(a.length, a.length - shift);
    let total = 0;
    for (let x = from; x < to; x += 1) {
      total += Math.abs((a[x] ?? 0) - (b[x + shift] ?? 0));
    }
    apart[i] = total / (to - from);
  }
  const best = apart.indexOf(Math.min(...apart));
  const middle = apart[best] ?? 0;
  const left = apart[best - 1];
  const right = apart[best + 1];
  const bend =
    left === undefined || right === undefined ? 0 : left + right - 2 * middle;
  const part = bend > 0 ? ((left ?? 0) - (right ?? 0)) / (2 * bend) : 0;
  const elsewhere = apart.filter(
    (_, i) => HALF * Math.abs(i - best) >= ANOTHER_PLACE,
  );
  return {
    shift: HALF * (best - farthest + part),
    sure: Math.min(SUREST, Math.min(...elsewhere) / Math.max(middle, 1e-9)),
  };
};

const texturesOf = (image: Rgb) => {
  const block = new Float32Array(BLOCK * BLOCK);
  const grains: number[] = [];
  const across = [0, 0, 0];
  const down = [0, 0, 0];
  const phases = Array.from({ length: JPEG }, () => 0);
  const at = (i: number) => block[i] ?? 0;
  for (let top = 0; top + BLOCK <= image.height; top += BLOCK * EVERY) {
    for (let left = 0; left + BLOCK <= image.width; left += BLOCK * EVERY) {
      lumaInto(image, block, left, top, BLOCK, BLOCK, 1);
      let fine = 0;
      for (let y = 1; y < BLOCK - 1; y += 1) {
        for (let i = y * BLOCK + 1 + (y % 2); i < (y + 1) * BLOCK - 1; i += 2) {
          fine += Math.abs(
            at(i - BLOCK - 1) +
              at(i - BLOCK + 1) +
              at(i + BLOCK - 1) +
              at(i + BLOCK + 1) -
              2 * (at(i - BLOCK) + at(i - 1) + at(i + 1) + at(i + BLOCK)) +
              4 * at(i),
          );
        }
      }
      grains.push((GRAIN_OF_FINE * 2 * fine) / (BLOCK - 2) ** 2);
      for (let k = 0; k < LAGS.length; k += 1) {
        const lag = LAGS[k] ?? 1;
        let along = 0;
        let below = 0;
        for (let i = 0; i < BLOCK; i += 1) {
          for (let j = lag; j < BLOCK; j += 1) {
            const step = at(i * BLOCK + j) - at(i * BLOCK + j - lag);
            const drop = at(j * BLOCK + i) - at((j - lag) * BLOCK + i);
            along += step * step;
            below += drop * drop;
            if (lag === 1) {
              phases[j % JPEG] = (phases[j % JPEG] ?? 0) + Math.abs(step);
            }
          }
        }
        const pairs = BLOCK * (BLOCK - lag);
        across[k] = (across[k] ?? 0) + along / pairs;
        down[k] = (down[k] ?? 0) + below / pairs;
      }
    }
  }
  const lags = (sums: readonly number[]) =>
    sums.map((sum) => sum / grains.length) as unknown as Lags;
  const [onGrid = 0, ...offGrid] = phases;
  return {
    grain: nearestRank(grains, QUIET),
    flat: grains.filter((value) => value < NO_DETAIL).length / grains.length,
    block: onGrid / Math.max(1e-9, ...offGrid.map((value) => value / 2)),
    across: lags(across),
    down: lags(down),
  };
};

const differenceOf = (a: Plane, b: Plane) => {
  let total = 0;
  for (let i = 0; i < a.luma.length; i += 1) {
    total += Math.abs((a.luma[i] ?? 0) - (b.luma[i] ?? 0));
  }
  return total / a.luma.length;
};

const NOT_MOVED = {
  difference: null,
  dx: null,
  dy: null,
  jerk: null,
  sure: null,
};

export const meterOf = () => {
  let before: Before | null = null;
  const movedSince = (last: Before | null, now: Omit<Before, "speed">) => {
    const lasted = last ? now.at - last.at : 0;
    if (
      !last ||
      lasted <= 0 ||
      last.small.width !== now.small.width ||
      last.small.height !== now.small.height
    ) {
      return { moved: NOT_MOVED, speed: null };
    }
    const across = shiftOf(last.profiles.along, now.profiles.along);
    const down = shiftOf(last.profiles.down, now.profiles.down);
    const speed: Speed = [
      (across.shift * FRAME_MS) / lasted,
      (down.shift * FRAME_MS) / lasted,
    ];
    return {
      speed,
      moved: {
        difference: differenceOf(last.small, now.small),
        dx: across.shift,
        dy: down.shift,
        jerk: last.speed
          ? Math.hypot(speed[0] - last.speed[0], speed[1] - last.speed[1])
          : null,
        sure: Math.min(across.sure, down.sure),
      },
    };
  };
  return (image: Rgb, at: number): Numbers => {
    const half = halfOf(image);
    const small = smallOf(half);
    const now = { at, small, profiles: profilesOf(half) };
    const { moved, speed } = movedSince(before, now);
    before = { ...now, speed };
    return {
      ...lightsOf(small),
      laplacian: laplacianOf(small),
      ...moved,
      ...texturesOf(image),
    };
  };
};
