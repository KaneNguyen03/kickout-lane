import { nearestRank } from "./pace.ts";

export type Pixels = {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array | Uint8ClampedArray;
};

export type Steps = readonly [three: number, eight: number];

export type Numbers = {
  readonly light: number;
  readonly dx: number | null;
  readonly dy: number | null;
  readonly jerk: number | null;
  readonly sure: number | null;
  readonly shaken: number | null;
  readonly lifted: number | null;
  readonly grain: number;
  readonly across: Steps;
  readonly down: Steps;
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
type Moment = {
  readonly at: number;
  readonly places: Plane;
  readonly shift: Speed;
  readonly jerk: number | null;
};

const HALF = 2;
const SMALL = 160;
const BLOCK = 16;
const EVERY = 4;
const LAGS = [3, 8] as const;
const QUIET = 0.1;
const FARTHEST = 1 / 8;
const ANOTHER_PLACE = 8;
const SUREST = 99;
const FRAME_MS = 1000 / 30;
const SHAKE_MS = 500;
const LAMP_MS = 1000;
const PLACE = 4;
const BRIGHTEST = 0.99;
const TRAVELLED = 1 / 5;
const WHITE = 255;
export const SURE = 1.2;
const GRAIN_OF_FINE = Math.sqrt(Math.PI / 2) / 6;

const lumaInto = (
  { data, width, height }: Pixels,
  out: Float32Array,
  left: number,
  top: number,
  columns: number,
  rows: number,
  step: number,
) => {
  const channels = data.length / (width * height);
  let to = 0;
  for (let y = 0; y < rows; y += 1) {
    let at = ((top + y * step) * width + left) * channels;
    for (let x = 0; x < columns; x += 1) {
      out[to] =
        0.299 * (data[at] ?? 0) +
        0.587 * (data[at + 1] ?? 0) +
        0.114 * (data[at + 2] ?? 0);
      to += 1;
      at += channels * step;
    }
  }
};

const shrunk = (half: Plane, cell: number): Plane => {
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

const coarseOf = ({ data, width, height }: Pixels) => {
  const channels = data.length / (width * height);
  const columns = Math.floor(width / HALF);
  const rows = Math.floor(height / HALF);
  const cell = Math.max(1, Math.round(Math.max(columns, rows) / SMALL));
  const small = {
    width: Math.floor(columns / cell),
    height: Math.floor(rows / cell),
  };
  const luma = new Float32Array(small.width * small.height);
  const along = new Float32Array(columns);
  const down = new Float32Array(rows);
  const step = HALF * channels;
  for (let y = 0; y < rows; y += 1) {
    const inCells = y < small.height * cell;
    let at = y * HALF * width * channels;
    let to = Math.floor(y / cell) * small.width;
    let left = cell;
    let total = 0;
    for (let x = 0; x < columns; x += 1) {
      const value = Math.fround(
        0.299 * (data[at] ?? 0) +
          0.587 * (data[at + 1] ?? 0) +
          0.114 * (data[at + 2] ?? 0),
      );
      at += step;
      along[x] = (along[x] ?? 0) + value / rows;
      total += value;
      if (inCells && x < small.width * cell) {
        luma[to] = (luma[to] ?? 0) + value;
        left -= 1;
        if (left === 0) {
          to += 1;
          left = cell;
        }
      }
    }
    down[y] = total / columns;
  }
  for (let i = 0; i < luma.length; i += 1) {
    luma[i] = (luma[i] ?? 0) / (cell * cell);
  }
  return { small: { ...small, luma }, profiles: { along, down } };
};

const meanOf = ({ luma }: Plane) =>
  luma.reduce((total, value) => total + value, 0) / luma.length;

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

const texturesOf = (image: Pixels) => {
  const block = new Float32Array(BLOCK * BLOCK);
  const grains: number[] = [];
  const across = [0, 0];
  const down = [0, 0];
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
          }
        }
        const pairs = BLOCK * (BLOCK - lag);
        across[k] = (across[k] ?? 0) + along / pairs;
        down[k] = (down[k] ?? 0) + below / pairs;
      }
    }
  }
  const steps = (sums: readonly number[]) =>
    sums.map((sum) => sum / grains.length) as unknown as Steps;
  return {
    grain: nearestRank(grains, QUIET),
    across: steps(across),
    down: steps(down),
  };
};

const shakenIn = (moments: readonly Moment[], now: number) => {
  const known = moments.flatMap(({ at, jerk }) =>
    now - at <= SHAKE_MS && jerk !== null ? [jerk] : [],
  );
  return known.length > 0 ? Math.max(...known) : null;
};

const liftedIn = (moments: readonly Moment[], width: number) => {
  const travelled = Math.hypot(
    ...[0, 1].map((axis) =>
      moments.slice(1).reduce((sum, { shift }) => sum + (shift[axis] ?? 0), 0),
    ),
  );
  const latest = moments.at(-1);
  if (!latest || travelled < width * TRAVELLED) {
    return null;
  }
  const darkest = Array.from(latest.places.luma, (_, i) =>
    moments.reduce(
      (least, { places }) => Math.min(least, places.luma[i] ?? WHITE),
      WHITE,
    ),
  );
  const middle = nearestRank(darkest, 0.5);
  return (
    (nearestRank(darkest, BRIGHTEST) - middle) / Math.max(1, WHITE - middle)
  );
};

const NOWHERE: Speed = [0, 0];
const NOT_MOVED = {
  dx: null,
  dy: null,
  jerk: null,
  sure: null,
};

export const meterOf = () => {
  let before: Before | null = null;
  let moments: readonly Moment[] = [];
  const movedSince = (last: Before | null, now: Omit<Before, "speed">) => {
    const lasted = last ? now.at - last.at : 0;
    if (
      !last ||
      lasted <= 0 ||
      last.profiles.along.length !== now.profiles.along.length ||
      last.profiles.down.length !== now.profiles.down.length
    ) {
      return { moved: NOT_MOVED, speed: null };
    }
    const across = shiftOf(last.profiles.along, now.profiles.along);
    const down = shiftOf(last.profiles.down, now.profiles.down);
    const sure = Math.min(across.sure, down.sure);
    const speed: Speed | null =
      sure >= SURE
        ? [(across.shift * FRAME_MS) / lasted, (down.shift * FRAME_MS) / lasted]
        : null;
    return {
      speed,
      moved: {
        dx: across.shift,
        dy: down.shift,
        jerk:
          speed && last.speed
            ? Math.hypot(speed[0] - last.speed[0], speed[1] - last.speed[1])
            : null,
        sure,
      },
    };
  };
  return (image: Pixels, at: number): Numbers => {
    const { small, profiles } = coarseOf(image);
    const now = { at, small, profiles };
    const { moved, speed } = movedSince(before, now);
    before = { ...now, speed };
    const moment: Moment = {
      at,
      places: shrunk(small, PLACE),
      shift: speed ? [moved.dx ?? 0, moved.dy ?? 0] : NOWHERE,
      jerk: moved.jerk,
    };
    moments = [
      ...(moved.dx === null
        ? []
        : moments.filter((past) => at - past.at <= LAMP_MS)),
      moment,
    ];
    return {
      light: meanOf(small),
      ...moved,
      shaken: shakenIn(moments, at),
      lifted: liftedIn(moments, image.width),
      ...texturesOf(image),
    };
  };
};
