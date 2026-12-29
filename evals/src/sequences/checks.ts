import {
  ANCHORS,
  BELT,
  FRAME,
  LEVELS,
  blank,
  levelValue,
  type Frame,
  type Kind,
  type Placed,
  type Rgb,
} from "@kickout-lane/core";

export type Verdict = { readonly ok: boolean; readonly why: string };

const verdict = (ok: boolean, why: string): Verdict => ({ ok, why });

export const mean = (values: readonly number[]) =>
  values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);

export const spread = (values: readonly number[]) => {
  const m = mean(values);
  return Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
};

export const lagOneCorrelation = (values: readonly number[]) => {
  const m = mean(values);
  let top = 0;
  let bottom = 0;
  for (let i = 0; i < values.length; i += 1) {
    const d = (values[i] ?? 0) - m;
    bottom += d * d;
    if (i > 0) {
      top += d * ((values[i - 1] ?? 0) - m);
    }
  }
  return bottom === 0 ? 1 : top / bottom;
};

export const persists = (perFrame: readonly number[]): Verdict => {
  const r = lagOneCorrelation(perFrame);
  return verdict(
    r > 0.9,
    `lag-one correlation ${r.toFixed(3)}, at least 0.9 asked`,
  );
};

export const gradientEnergy = (image: Rgb) => {
  let across = 0;
  let down = 0;
  const { width, height, data } = image;
  for (let y = 1; y < height; y += 1) {
    for (let x = 1; x < width; x += 1) {
      const at = (y * width + x) * 3 + 1;
      across += ((data[at] ?? 0) - (data[at - 3] ?? 0)) ** 2;
      down += ((data[at] ?? 0) - (data[at - width * 3] ?? 0)) ** 2;
    }
  }
  return { across, down };
};

export const blurFollows = (
  sharp: Rgb,
  blurred: Rgb,
  dx: number,
  dy: number,
): Verdict => {
  const before = gradientEnergy(sharp);
  const after = gradientEnergy(blurred);
  const keptAcross = after.across / before.across;
  const keptDown = after.down / before.down;
  const alongX = Math.abs(dx) >= Math.abs(dy);
  const ok = alongX ? keptAcross < keptDown * 0.8 : keptDown < keptAcross * 0.8;
  return verdict(
    ok,
    `gradient kept across ${keptAcross.toFixed(3)}, down ${keptDown.toFixed(3)}, motion ${dx.toFixed(1)}, ${dy.toFixed(1)}`,
  );
};

export const residual = (degraded: Rgb, clean: Rgb) =>
  Float64Array.from(degraded.data, (v, i) => v - (clean.data[i] ?? 0));

export const correlation = (a: Float64Array, b: Float64Array) => {
  const ma = mean([...a]);
  const mb = mean([...b]);
  let top = 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < a.length; i += 1) {
    const da = (a[i] ?? 0) - ma;
    const db = (b[i] ?? 0) - mb;
    top += da * db;
    sa += da * da;
    sb += db * db;
  }
  return sa === 0 || sb === 0 ? 1 : top / Math.sqrt(sa * sb);
};

export const noiseDiffers = (
  first: Float64Array,
  second: Float64Array,
): Verdict => {
  const r = correlation(first, second);
  return verdict(
    Math.abs(r) < 0.1,
    `noise correlation ${r.toFixed(3)}, under 0.1 asked`,
  );
};

export const strictlyRises = (damage: readonly number[]): Verdict => {
  const ok = damage.every(
    (value, i) => i === 0 || value > (damage[i - 1] ?? 0),
  );
  return verdict(
    ok,
    `damage by level ${damage.map((v) => v.toFixed(3)).join(", ")}`,
  );
};

export const keepsSomething = (image: Rgb, clean: Rgb): Verdict => {
  const r = correlation(
    Float64Array.from(image.data),
    Float64Array.from(clean.data),
  );
  return verdict(
    r > 0.3,
    `correlation with the clean picture ${r.toFixed(3)}, above 0.3 asked`,
  );
};

export const meanSquaredError = (a: Rgb, b: Rgb) => {
  let total = 0;
  for (let i = 0; i < a.data.length; i += 1) {
    total += ((a.data[i] ?? 0) - (b.data[i] ?? 0)) ** 2;
  }
  return total / a.data.length;
};

export const laplacianVariance = (image: Rgb) => {
  const { width, height, data } = image;
  const values: number[] = [];
  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const at = (y * width + x) * 3 + 1;
      values.push(
        4 * (data[at] ?? 0) -
          (data[at - 3] ?? 0) -
          (data[at + 3] ?? 0) -
          (data[at - width * 3] ?? 0) -
          (data[at + width * 3] ?? 0),
      );
    }
  }
  const s = spread(values);
  return s * s;
};

export const blockiness = (image: Rgb) => {
  const { width, height, data } = image;
  let edge = 0;
  let inside = 0;
  let edges = 0;
  let insides = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 1; x < width; x += 1) {
      const at = (y * width + x) * 3 + 1;
      const step = Math.abs((data[at] ?? 0) - (data[at - 3] ?? 0));
      if (x % 8 === 0) {
        edge += step;
        edges += 1;
      } else {
        inside += step;
        insides += 1;
      }
    }
  }
  return edge / edges - inside / insides;
};

export type Grouped = { readonly label: string; readonly value: number };

export const sameAcrossLabels = (
  values: readonly Grouped[],
  name: string,
): Verdict => {
  const normal = values.filter((v) => v.label === "normal").map((v) => v.value);
  const anomaly = values
    .filter((v) => v.label === "anomaly")
    .map((v) => v.value);
  const pooled = Math.sqrt(
    spread(normal) ** 2 / Math.max(1, normal.length) +
      spread(anomaly) ** 2 / Math.max(1, anomaly.length),
  );
  const z = pooled === 0 ? 0 : (mean(anomaly) - mean(normal)) / pooled;
  return verdict(
    Math.abs(z) < 4,
    `${name}: anomalous less normal is ${z.toFixed(2)} standard errors, under 4 asked`,
  );
};

export const dropsVary = (
  schedules: readonly (readonly boolean[])[],
): Verdict => {
  const counts = new Map<number, number>();
  let dropping = 0;
  for (const schedule of schedules) {
    if (!schedule.includes(true)) {
      continue;
    }
    dropping += 1;
    schedule.forEach((dropped, index) => {
      if (dropped) {
        counts.set(index, (counts.get(index) ?? 0) + 1);
      }
    });
  }
  const most = Math.max(0, ...counts.values());
  const share = dropping ? most / dropping : 0;
  return verdict(
    share < 0.6,
    `the most common dropped frame is dropped in ${(share * 100).toFixed(0)} % of the sequences that drop, under 60 % asked`,
  );
};

export const squarePhoto = (
  width: number,
  height: number,
  box: readonly [number, number, number, number],
): Rgb => {
  const image = blank(width, height);
  image.data.fill(40);
  const [x, y, w, h] = box;
  for (let row = y; row < y + h; row += 1) {
    for (let col = x; col < x + w; col += 1) {
      const at = (row * width + col) * 3;
      image.data[at] = 250;
      image.data[at + 1] = 250;
      image.data[at + 2] = 250;
    }
  }
  return image;
};

export const brightBox = (image: Rgb, threshold = 150) => {
  let left = image.width;
  let top = image.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      if ((image.data[(y * image.width + x) * 3 + 1] ?? 0) > threshold) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x + 1);
        bottom = Math.max(bottom, y + 1);
      }
    }
  }
  return right < 0 ? null : ([left, top, right - left, bottom - top] as const);
};

export const iou = (
  p: readonly [number, number, number, number] | readonly number[],
  q: readonly [number, number, number, number] | readonly number[],
) => {
  const [px = 0, py = 0, pw = 0, ph = 0] = p;
  const [qx = 0, qy = 0, qw = 0, qh = 0] = q;
  const x = Math.max(px, qx);
  const y = Math.max(py, qy);
  const w = Math.min(px + pw, qx + qw) - x;
  const h = Math.min(py + ph, qy + qh) - y;
  const inter = w > 0 && h > 0 ? w * h : 0;
  return inter / (pw * ph + qw * qh - inter);
};

export const truthMatches = (
  seen: readonly number[] | null,
  placed: Placed,
): Verdict => {
  if (!seen) {
    return verdict(false, "the square is not in the frame");
  }
  const overlap = iou(seen, placed.box);
  return verdict(
    overlap > 0.9,
    `truth box against the drawn square: IoU ${overlap.toFixed(3)}, above 0.9 asked`,
  );
};

export const beltIsBlind = (
  first: Rgb,
  second: Rgb,
  outside: (x: number, y: number) => boolean,
): Verdict => {
  let compared = 0;
  let differ = 0;
  for (let y = 0; y < first.height; y += 7) {
    for (let x = 0; x < first.width; x += 7) {
      if (!outside(x, y)) {
        continue;
      }
      compared += 1;
      const at = (y * first.width + x) * 3;
      if (
        first.data[at] !== second.data[at] ||
        first.data[at + 1] !== second.data[at + 1] ||
        first.data[at + 2] !== second.data[at + 2]
      ) {
        differ += 1;
      }
    }
  }
  return verdict(
    compared > 100 && differ === 0,
    `${differ} of ${compared} belt pixels differ between two photographs`,
  );
};

export const beltColourNear = (image: Rgb, x: number, y: number) => {
  const at = (y * image.width + x) * 3;
  return [0, 1, 2].every(
    (k) => Math.abs((image.data[at + k] ?? 0) - (BELT[k] ?? 0)) <= 4,
  );
};

export const setsApart = (
  test: readonly { seed: string; path: string; photo: string }[],
  calibration: readonly { seed: string; path: string; photo: string }[],
): Verdict => {
  const clash = (
    pick: (item: { seed: string; path: string; photo: string }) => string,
  ) => {
    const seen = new Set(test.map(pick));
    return calibration.filter((item) => seen.has(pick(item))).length;
  };
  const seeds = clash((item) => item.seed);
  const paths = clash((item) => item.path);
  const photos = clash((item) => item.photo);
  return verdict(
    seeds + paths + photos === 0,
    `shared between calibration and test: ${photos} photographs, ${paths} paths, ${seeds} seeds`,
  );
};

export const blurFitsMotion = (
  frames: readonly {
    blur: readonly [number, number];
    step: number;
    exposure: number;
  }[],
): Verdict => {
  const ratios = frames
    .filter((frame) => frame.step > 0.5)
    .map((frame) => Math.hypot(...frame.blur) / (frame.step * frame.exposure));
  const worst = Math.max(...ratios.map((ratio) => Math.abs(ratio - 1)));
  return verdict(
    worst < 0.15,
    `blur length over motion in the exposure: worst ${worst.toFixed(3)} from 1, under 0.15 asked`,
  );
};

export const timesHoldGaps = (
  delivered: readonly Pick<Frame, "index" | "micros">[],
  dropped: readonly boolean[],
): Verdict => {
  const expected = dropped.flatMap((gone, index) => (gone ? [] : [index]));
  const indices = delivered.map((frame) => frame.index);
  const wrongTime = delivered.filter(
    (frame) =>
      frame.micros !== Math.round((frame.index * 1_000_000) / FRAME.fps),
  ).length;
  const same =
    indices.length === expected.length &&
    indices.every((index, i) => index === expected[i]);
  return verdict(
    same && wrongTime === 0,
    `delivered frames ${same ? "match" : "do not match"} the drops, ${wrongTime} with a wrong time`,
  );
};

export const wholeInView = (visible: readonly number[][]): Verdict => {
  const least = Math.min(
    ...visible.map((series) => series.filter((value) => value >= 0.999).length),
  );
  return verdict(
    least >= 10,
    `the least-seen part is wholly in view in ${least} frames, at least 10 asked`,
  );
};

export const anchorsRise = (kind: Kind): Verdict => {
  const values = LEVELS.map((level) => levelValue(kind, level));
  const none = ANCHORS[kind][0];
  const rising = [none, ...values];
  const up = rising.every((v, i) => i === 0 || v > (rising[i - 1] ?? 0));
  const down = rising.every((v, i) => i === 0 || v < (rising[i - 1] ?? 0));
  return verdict(up || down, `${kind} anchors ${rising.join(", ")}`);
};
