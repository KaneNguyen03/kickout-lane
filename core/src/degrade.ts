import { blank, type Rgb } from "./image.ts";
import {
  CB_B,
  CB_G,
  CR_G,
  CR_R,
  byte,
  fancyUpsample,
  forwardDct,
  inverseDct,
} from "./jpeg.ts";
import { NORMAL_TABLE, type Random } from "./random.ts";

export const KINDS = [
  "dim",
  "motion",
  "defocus",
  "noise",
  "jpeg",
  "glare",
  "drops",
  "shake",
] as const;
export type Kind = (typeof KINDS)[number];

export const LEVELS = ["mild", "moderate", "severe"] as const;
export type Level = (typeof LEVELS)[number];

export type Settings = {
  readonly light: number;
  readonly exposure: number;
  readonly defocus: number;
  readonly noise: number;
  readonly quality: number;
  readonly glare: number;
  readonly drops: number;
  readonly shake: number;
};

export const NONE: Settings = {
  light: 1,
  exposure: 0,
  defocus: 0,
  noise: 0,
  quality: 100,
  glare: 0,
  drops: 0,
  shake: 0,
};

const FIELD: Record<Kind, keyof Settings> = {
  dim: "light",
  motion: "exposure",
  defocus: "defocus",
  noise: "noise",
  jpeg: "quality",
  glare: "glare",
  drops: "drops",
  shake: "shake",
};

export const ANCHORS: Record<Kind, readonly [number, number, number, number]> =
  {
    dim: [1, 0.35, 0.12, 0.04],
    motion: [0, 0.3, 0.6, 1],
    defocus: [0, 2, 4, 8],
    noise: [0, 10, 18, 30],
    jpeg: [100, 15, 8, 4],
    glare: [0, 0.35, 0.6, 0.85],
    drops: [0, 0.05, 0.15, 0.35],
    shake: [0, 4, 10, 24],
  };

export const fieldOf = (kind: Kind) => FIELD[kind];

export const strengthValue = (kind: Kind, strength: number) => {
  const anchors = ANCHORS[kind];
  const clamped = Math.min(1, Math.max(0, strength)) * 3;
  const low = Math.min(2, Math.floor(clamped));
  const share = clamped - low;
  const from = anchors[low] ?? 0;
  const to = anchors[low + 1] ?? from;
  return from + (to - from) * share;
};

export const levelValue = (kind: Kind, level: Level) =>
  ANCHORS[kind][LEVELS.indexOf(level) + 1] ?? 0;

export const settingsFor = (kind: Kind, value: number): Settings => ({
  ...NONE,
  [FIELD[kind]]: value,
});

export type Swing = {
  readonly periods: readonly number[];
  readonly phases: readonly number[];
};

export const swingOf = (
  random: Random,
  count = 3,
  low = 60,
  high = 240,
): Swing => ({
  periods: Array.from({ length: count }, () => random.between(low, high)),
  phases: Array.from({ length: count }, () => random.between(0, 2 * Math.PI)),
});

export const swingAt = (swing: Swing, t: number) => {
  let total = 0;
  for (let i = 0; i < swing.periods.length; i += 1) {
    total += Math.sin(
      (2 * Math.PI * t) / (swing.periods[i] ?? 1) + (swing.phases[i] ?? 0),
    );
  }
  return (total * Math.SQRT2) / Math.sqrt(swing.periods.length);
};

const noisy = (
  image: Rgb,
  random: Random,
  mean: (value: number) => number,
  spread: (value: number) => number,
): Rgb => {
  const out = blank(image.width, image.height);
  const meanTable = new Float32Array(256);
  const spreadTable = new Float32Array(256);
  for (let v = 0; v < 256; v += 1) {
    meanTable[v] = mean(v);
    spreadTable[v] = spread(v);
  }
  const src = image.data;
  const dst = out.data;
  for (let i = 0; i < src.length; i += 1) {
    const v = src[i] ?? 0;
    const value =
      (meanTable[v] ?? 0) +
      (spreadTable[v] ?? 0) * (NORMAL_TABLE[random.next() >>> 16] ?? 0);
    dst[i] = value <= 0 ? 0 : value >= 255 ? 255 : Math.round(value);
  }
  return out;
};

export const dim = (image: Rgb, light: number, random: Random): Rgb => {
  if (light >= 1) {
    return image;
  }
  const gain = Math.pow(light, -0.3);
  const photonsPerLevel = 2;
  const read = 1.2;
  return noisy(
    image,
    random,
    (v) => v * light * gain,
    (v) => gain * Math.sqrt((v * light) / photonsPerLevel + read * read),
  );
};

export const sensorNoise = (image: Rgb, level: number, random: Random): Rgb => {
  if (level <= 0) {
    return image;
  }
  const shot = (level * level * 0.6) / 128;
  const read = level * 0.63;
  return noisy(
    image,
    random,
    (v) => v,
    (v) => Math.sqrt(shot * v + read * read),
  );
};

const boxRows = (
  source: Float32Array,
  out: Float32Array,
  width: number,
  height: number,
  length: number,
) => {
  const half = length / 2;
  const whole = Math.floor(half);
  const part = half - whole;
  const norm = 1 / (2 * half + 1);
  const pad = whole + 2;
  const line = new Float64Array(width + 2 * pad);
  const prefix = new Float64Array(width + 2 * pad + 1);
  for (let y = 0; y < height; y += 1) {
    const base = y * width;
    const first = source[base] ?? 0;
    const last = source[base + width - 1] ?? 0;
    for (let i = 0; i < pad; i += 1) {
      line[i] = first;
      line[pad + width + i] = last;
    }
    for (let x = 0; x < width; x += 1) {
      line[pad + x] = source[base + x] ?? 0;
    }
    for (let i = 0; i < line.length; i += 1) {
      prefix[i + 1] = (prefix[i] ?? 0) + (line[i] ?? 0);
    }
    for (let x = 0; x < width; x += 1) {
      const c = pad + x;
      const core = (prefix[c + whole + 1] ?? 0) - (prefix[c - whole] ?? 0);
      const edges =
        part > 0
          ? part * ((line[c - whole - 1] ?? 0) + (line[c + whole + 1] ?? 0))
          : 0;
      out[base + x] = (core + edges) * norm;
    }
  }
};

const transpose = (source: Float32Array, width: number, height: number) => {
  const out = new Float32Array(source.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      out[x * height + y] = source[y * width + x] ?? 0;
    }
  }
  return out;
};

const shearColumns = (
  source: Float32Array,
  width: number,
  height: number,
  slope: number,
): Float32Array => {
  if (slope === 0) {
    return source;
  }
  const out = new Float32Array(source.length);
  const whole = new Int32Array(width);
  const part = new Float32Array(width);
  for (let x = 0; x < width; x += 1) {
    const offset = slope * (x + 0.5 - width / 2);
    whole[x] = Math.floor(offset);
    part[x] = offset - Math.floor(offset);
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const w = whole[x] ?? 0;
      const f = part[x] ?? 0;
      const a = Math.min(height - 1, Math.max(0, y + w));
      const b = Math.min(height - 1, Math.max(0, y + w + 1));
      out[y * width + x] =
        (source[a * width + x] ?? 0) * (1 - f) +
        (source[b * width + x] ?? 0) * f;
    }
  }
  return out;
};

const lineBlurPlane = (
  plane: Float32Array,
  width: number,
  height: number,
  run: number,
  slope: number,
) => {
  const sheared = shearColumns(plane, width, height, slope);
  const blurred = new Float32Array(plane.length);
  boxRows(sheared, blurred, width, height, run);
  return shearColumns(blurred, width, height, -slope);
};

export const motionBlur = (image: Rgb, dx: number, dy: number): Rgb => {
  const length = Math.hypot(dx, dy);
  if (length < 0.5) {
    return image;
  }
  const { width, height } = image;
  const out = blank(width, height);
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  for (let channel = 0; channel < 3; channel += 1) {
    const plane = new Float32Array(width * height);
    for (let i = 0; i < plane.length; i += 1) {
      plane[i] = image.data[i * 3 + channel] ?? 0;
    }
    const result = horizontal
      ? lineBlurPlane(plane, width, height, Math.abs(dx), dy / dx)
      : transpose(
          lineBlurPlane(
            transpose(plane, width, height),
            height,
            width,
            Math.abs(dy),
            dx / dy,
          ),
          height,
          width,
        );
    for (let i = 0; i < result.length; i += 1) {
      const value = result[i] ?? 0;
      out.data[i * 3 + channel] =
        value <= 0 ? 0 : value >= 255 ? 255 : Math.round(value);
    }
  }
  return out;
};

export const discSpans = (radius: number) => {
  const reach = Math.ceil(radius);
  const spans: number[] = [];
  for (let dy = -reach; dy <= reach; dy += 1) {
    spans.push(
      Math.floor(Math.sqrt(Math.max(0, radius * radius - dy * dy)) + 0.5),
    );
  }
  return spans;
};

export const defocus = (image: Rgb, radius: number): Rgb => {
  if (radius < 0.5) {
    return image;
  }
  const { width, height } = image;
  const spans = discSpans(radius);
  const reach = (spans.length - 1) / 2;
  const area = spans.reduce((total, span) => total + 2 * span + 1, 0);
  const pad = reach + 1;
  const stride = width + 2 * pad + 1;
  const out = blank(width, height);
  const prefix = new Float64Array(stride * height);
  const acc = new Float64Array(width);
  for (let channel = 0; channel < 3; channel += 1) {
    for (let y = 0; y < height; y += 1) {
      const row = y * stride;
      const first = image.data[y * width * 3 + channel] ?? 0;
      const last = image.data[(y * width + width - 1) * 3 + channel] ?? 0;
      let total = 0;
      prefix[row] = 0;
      for (let i = 0; i < width + 2 * pad; i += 1) {
        const x = i - pad;
        total +=
          x < 0
            ? first
            : x >= width
              ? last
              : (image.data[(y * width + x) * 3 + channel] ?? 0);
        prefix[row + i + 1] = total;
      }
    }
    for (let y = 0; y < height; y += 1) {
      acc.fill(0);
      for (let k = 0; k < spans.length; k += 1) {
        const span = spans[k] ?? 0;
        const row = Math.min(height - 1, Math.max(0, y + k - reach)) * stride;
        for (let x = 0; x < width; x += 1) {
          const c = row + pad + x;
          acc[x] =
            (acc[x] ?? 0) +
            (prefix[c + span + 1] ?? 0) -
            (prefix[c - span] ?? 0);
        }
      }
      for (let x = 0; x < width; x += 1) {
        out.data[(y * width + x) * 3 + channel] = Math.round(
          (acc[x] ?? 0) / area,
        );
      }
    }
  }
  return out;
};

const LUMA_TABLE = [
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16,
  24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109,
  103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
];
const CHROMA_TABLE = [
  17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56,
  99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99,
];

export const quantTable = (base: readonly number[], quality: number) => {
  const q = Math.min(100, Math.max(1, Math.round(quality)));
  const scale = q < 50 ? Math.floor(5000 / q) : 200 - q * 2;
  return Int32Array.from(base, (value) =>
    Math.min(255, Math.max(1, Math.floor((value * scale + 50) / 100))),
  );
};

const fix = (value: number) => Math.floor(value * 65536 + 0.5);
const R_Y = Int32Array.from({ length: 256 }, (_, i) => fix(0.299) * i);
const G_Y = Int32Array.from({ length: 256 }, (_, i) => fix(0.587) * i);
const B_Y = Int32Array.from({ length: 256 }, (_, i) => fix(0.114) * i + 32768);
const R_CB = Int32Array.from({ length: 256 }, (_, i) => -fix(0.16874) * i);
const G_CB = Int32Array.from({ length: 256 }, (_, i) => -fix(0.33126) * i);
const B_CB = Int32Array.from(
  { length: 256 },
  (_, i) => fix(0.5) * i + (128 << 16) + 32767,
);
const G_CR = Int32Array.from({ length: 256 }, (_, i) => -fix(0.41869) * i);
const B_CR = Int32Array.from({ length: 256 }, (_, i) => -fix(0.08131) * i);

const roundTripPlane = (
  plane: Uint8Array,
  width: number,
  height: number,
  table: Int32Array,
): Uint8Array => {
  const blocksWide = Math.ceil(width / 8);
  const blocksHigh = Math.ceil(height / 8);
  const stride = blocksWide * 8;
  const out = new Uint8Array(stride * blocksHigh * 8);
  const block = new Int32Array(64);
  const coefficients = new Int32Array(64);
  for (let by = 0; by < blocksHigh; by += 1) {
    for (let bx = 0; bx < blocksWide; bx += 1) {
      for (let y = 0; y < 8; y += 1) {
        const row = Math.min(height - 1, by * 8 + y);
        for (let x = 0; x < 8; x += 1) {
          const col = Math.min(width - 1, bx * 8 + x);
          block[y * 8 + x] = (plane[row * width + col] ?? 0) - 128;
        }
      }
      forwardDct(block);
      for (let i = 0; i < 64; i += 1) {
        const divisor = (table[i] ?? 1) * 8;
        const value = block[i] ?? 0;
        const half = divisor >> 1;
        coefficients[i] =
          value < 0
            ? -Math.floor((half - value) / divisor)
            : Math.floor((value + half) / divisor);
      }
      inverseDct(coefficients, table, out, by * 8 * stride + bx * 8, stride);
    }
  }
  return out;
};

export const jpegRoundTrip = (image: Rgb, quality: number): Rgb => {
  if (quality >= 100) {
    return image;
  }
  const { width, height } = image;
  const y = new Uint8Array(width * height);
  const cb = new Uint8Array(width * height);
  const cr = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const r = image.data[i * 3] ?? 0;
    const g = image.data[i * 3 + 1] ?? 0;
    const b = image.data[i * 3 + 2] ?? 0;
    y[i] = ((R_Y[r] ?? 0) + (G_Y[g] ?? 0) + (B_Y[b] ?? 0)) >> 16;
    cb[i] = ((R_CB[r] ?? 0) + (G_CB[g] ?? 0) + (B_CB[b] ?? 0)) >> 16;
    cr[i] = ((B_CB[r] ?? 0) + (G_CR[g] ?? 0) + (B_CR[b] ?? 0)) >> 16;
  }
  const halfWidth = Math.ceil(width / 2);
  const halfHeight = Math.ceil(height / 2);
  const paddedWidth = Math.ceil(width / 16) * 16;
  const paddedHeight = Math.ceil(height / 16) * 16;
  const down = (plane: Uint8Array) => {
    const out = new Uint8Array((paddedWidth / 2) * (paddedHeight / 2));
    for (let oy = 0; oy < paddedHeight / 2; oy += 1) {
      let bias = 1;
      for (let ox = 0; ox < paddedWidth / 2; ox += 1) {
        const sample = (sy: number, sx: number) =>
          plane[Math.min(height - 1, sy) * width + Math.min(width - 1, sx)] ??
          0;
        const sum =
          sample(2 * oy, 2 * ox) +
          sample(2 * oy, 2 * ox + 1) +
          sample(2 * oy + 1, 2 * ox) +
          sample(2 * oy + 1, 2 * ox + 1);
        out[oy * (paddedWidth / 2) + ox] = (sum + bias) >> 2;
        bias ^= 3;
      }
    }
    return out;
  };
  const lumaTable = quantTable(LUMA_TABLE, quality);
  const chromaTable = quantTable(CHROMA_TABLE, quality);
  const lumaOut = roundTripPlane(y, width, height, lumaTable);
  const lumaStride = Math.ceil(width / 8) * 8;
  const chroma = (plane: Uint8Array) => {
    const small = down(plane);
    const trip = roundTripPlane(
      small,
      paddedWidth / 2,
      paddedHeight / 2,
      chromaTable,
    );
    return fancyUpsample(
      trip,
      Math.ceil(paddedWidth / 16) * 8,
      halfWidth,
      halfHeight,
      width,
      height,
    );
  };
  const blue = chroma(cb);
  const red = chroma(cr);
  const out = blank(width, height);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const i = row * width + col;
      const l = lumaOut[row * lumaStride + col] ?? 0;
      const b = blue[i] ?? 0;
      const r = red[i] ?? 0;
      out.data[i * 3] = byte(l + (CR_R[r] ?? 0));
      out.data[i * 3 + 1] = byte(l + (((CB_G[b] ?? 0) + (CR_G[r] ?? 0)) >> 16));
      out.data[i * 3 + 2] = byte(l + (CB_B[b] ?? 0));
    }
  }
  return out;
};

export type GlareSpot = {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
};

export const glareSpotOf = (
  random: Random,
  width: number,
  height: number,
): GlareSpot => ({
  x: random.between(0.2, 0.8) * width,
  y: random.between(0.2, 0.8) * height,
  radius: random.between(0.25, 0.4) * height,
});

export const glare = (image: Rgb, spot: GlareSpot, strength: number): Rgb => {
  if (strength <= 0) {
    return image;
  }
  const { width, height } = image;
  const out = blank(width, height);
  const veil = strength * 0.2;
  const twoSigma = 2 * spot.radius * spot.radius;
  const across = new Float32Array(width);
  for (let x = 0; x < width; x += 1) {
    across[x] = Math.exp(-((x + 0.5 - spot.x) ** 2) / twoSigma);
  }
  for (let y = 0; y < height; y += 1) {
    const down = Math.exp(-((y + 0.5 - spot.y) ** 2) / twoSigma);
    for (let x = 0; x < width; x += 1) {
      const lift = Math.min(1, veil + strength * (across[x] ?? 0) * down);
      for (let k = 0; k < 3; k += 1) {
        const i = (y * width + x) * 3 + k;
        const v = image.data[i] ?? 0;
        out.data[i] = Math.round(v + (255 - v) * lift);
      }
    }
  }
  return out;
};

export const dropScheduleOf = (
  random: Random,
  frames: number,
  rate: number,
): readonly boolean[] => {
  if (rate <= 0) {
    return Array.from({ length: frames }, () => false);
  }
  const burst = 1 + rate * 6;
  const stay = 1 - 1 / burst;
  const start = (rate * (1 - stay)) / (1 - rate);
  const dropped: boolean[] = [];
  let previous = random.uniform() < rate;
  for (let t = 0; t < frames; t += 1) {
    const now =
      t === 0 ? previous : random.uniform() < (previous ? stay : start);
    dropped.push(now);
    previous = now;
  }
  return dropped;
};

export type ShakeMotion = {
  readonly x: Swing;
  readonly y: Swing;
  readonly turn: Swing;
};

export const shakeMotionOf = (random: Random): ShakeMotion => ({
  x: swingOf(random, 4, 4, 30),
  y: swingOf(random, 4, 4, 30),
  turn: swingOf(random, 4, 4, 30),
});
