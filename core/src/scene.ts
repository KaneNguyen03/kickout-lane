import type { Rgb } from "./image.ts";
import type { Random } from "./random.ts";

export const FRAME = { width: 1280, height: 720, fps: 30 } as const;
export const BELT = [70, 72, 74] as const;
export const PHOTO_HEIGHT_SHARE = 0.85;

export type Size = { readonly width: number; readonly height: number };
export type Box = readonly [number, number, number, number];
export type Point = readonly [number, number];

export type Path = {
  readonly direction: 1 | -1;
  readonly speed: number;
  readonly wobble: number;
  readonly wobblePeriod: number;
  readonly wobblePhase: number;
  readonly entryY: number;
  readonly exitY: number;
  readonly sway: number;
  readonly swayPeriod: number;
  readonly swayPhase: number;
  readonly tilt: number;
  readonly drift: number;
  readonly scale: number;
  readonly frames: number;
};

export type Shake = {
  readonly dx: number;
  readonly dy: number;
  readonly angle: number;
};

export const STILL: Shake = { dx: 0, dy: 0, angle: 0 };

export type Pose = {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly beltX: number;
  readonly beltY: number;
};

const TURN = 2 * Math.PI;

export const photoScale = (photoHeight: number, path: Pick<Path, "scale">) =>
  ((PHOTO_HEIGHT_SHARE * FRAME.height) / photoHeight) * path.scale;

export const scaledSize = (photo: Size, path: Pick<Path, "scale">): Size => {
  const scale = photoScale(photo.height, path);
  return {
    width: Math.max(1, Math.round(photo.width * scale)),
    height: Math.max(1, Math.round(photo.height * scale)),
  };
};

export const pathOf = (random: Random, photo: Size): Path => {
  const direction = random.sign() > 0 ? 1 : -1;
  const speed = random.between(14, 26);
  const wobble = random.between(0, 0.06);
  const wobblePeriod = random.between(40, 120);
  const wobblePhase = random.between(0, TURN);
  const entryY = random.between(-10, 10);
  const exitY = random.between(-10, 10);
  const sway = random.between(0, 8);
  const swayPeriod = random.between(30, 90);
  const swayPhase = random.between(0, TURN);
  const tilt = random.between(-4, 4) * (Math.PI / 180);
  const drift = random.between(-1.5, 1.5) * (Math.PI / 180);
  const scale = random.between(0.93, 1.07);
  const s = photoScale(photo.height, { scale });
  const halfWidth =
    (Math.abs(Math.cos(tilt)) * photo.width * s +
      Math.abs(Math.sin(tilt)) * photo.height * s) /
      2 +
    24;
  const distance = FRAME.width + 2 * halfWidth;
  const frames = Math.ceil(distance / (speed * (1 - wobble))) + 1;
  return {
    direction,
    speed,
    wobble,
    wobblePeriod,
    wobblePhase,
    entryY,
    exitY,
    sway,
    swayPeriod,
    swayPhase,
    tilt,
    drift,
    scale,
    frames,
  };
};

export const travelAt = (path: Path, t: number) =>
  path.speed * t +
  ((path.speed * path.wobble * path.wobblePeriod) / TURN) *
    (Math.sin((TURN * t) / path.wobblePeriod + path.wobblePhase) -
      Math.sin(path.wobblePhase));

export const poseAt = (
  path: Path,
  photo: Size,
  t: number,
  shake: Shake = STILL,
): Pose => {
  const s = photoScale(photo.height, path);
  const halfWidth =
    (Math.abs(Math.cos(path.tilt)) * photo.width * s +
      Math.abs(Math.sin(path.tilt)) * photo.height * s) /
      2 +
    24;
  const start = path.direction > 0 ? -halfWidth : FRAME.width + halfWidth;
  const beltX = start + path.direction * travelAt(path, t);
  const progress = path.frames > 1 ? t / (path.frames - 1) : 0;
  const y =
    FRAME.height / 2 +
    path.entryY +
    (path.exitY - path.entryY) * progress +
    path.sway * Math.sin((TURN * t) / path.swayPeriod + path.swayPhase);
  return {
    x: beltX + shake.dx,
    y: y + shake.dy,
    angle: path.tilt + path.drift * (progress - 0.5) + shake.angle,
    beltX: beltX + shake.dx,
    beltY: shake.dy,
  };
};

export const resample = (image: Rgb, { width, height }: Size): Rgb => {
  const weights = (inSize: number, outSize: number) => {
    const ratio = inSize / outSize;
    const support = Math.max(1, ratio);
    const starts = new Int32Array(outSize);
    const counts = new Int32Array(outSize);
    const taps: number[][] = [];
    for (let o = 0; o < outSize; o += 1) {
      const centre = (o + 0.5) * ratio;
      const first = Math.max(0, Math.floor(centre - support));
      const last = Math.min(inSize - 1, Math.ceil(centre + support));
      const row: number[] = [];
      let total = 0;
      for (let i = first; i <= last; i += 1) {
        const w = Math.max(0, 1 - Math.abs((i + 0.5 - centre) / support));
        row.push(w);
        total += w;
      }
      starts[o] = first;
      counts[o] = row.length;
      taps.push(row.map((w) => w / total));
    }
    return { starts, counts, taps };
  };
  const across = weights(image.width, width);
  const down = weights(image.height, height);
  const middle = new Float32Array(width * image.height * 3);
  for (let y = 0; y < image.height; y += 1) {
    for (let o = 0; o < width; o += 1) {
      const first = across.starts[o] ?? 0;
      const row = across.taps[o] ?? [];
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < row.length; k += 1) {
        const w = row[k] ?? 0;
        const at = (y * image.width + first + k) * 3;
        r += w * (image.data[at] ?? 0);
        g += w * (image.data[at + 1] ?? 0);
        b += w * (image.data[at + 2] ?? 0);
      }
      const target = (y * width + o) * 3;
      middle[target] = r;
      middle[target + 1] = g;
      middle[target + 2] = b;
    }
  }
  const out = new Uint8Array(width * height * 3);
  for (let o = 0; o < height; o += 1) {
    const first = down.starts[o] ?? 0;
    const column = down.taps[o] ?? [];
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < column.length; k += 1) {
        const w = column[k] ?? 0;
        const at = ((first + k) * width + x) * 3;
        r += w * (middle[at] ?? 0);
        g += w * (middle[at + 1] ?? 0);
        b += w * (middle[at + 2] ?? 0);
      }
      const target = (o * width + x) * 3;
      out[target] = Math.min(255, Math.max(0, Math.round(r)));
      out[target + 1] = Math.min(255, Math.max(0, Math.round(g)));
      out[target + 2] = Math.min(255, Math.max(0, Math.round(b)));
    }
  }
  return { width, height, data: out };
};

export const beltAt = (x: number, y: number, channel: number) => {
  let h =
    Math.imul(x, 73856093) ^
    Math.imul(y, 19349663) ^
    Math.imul(channel + 1, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (BELT[channel] ?? 0) + (h & 7) - 3;
};

export const render = (scaled: Rgb, pose: Pose): Rgb => {
  const { width, height } = FRAME;
  const out = new Uint8Array(width * height * 3);
  const cos = Math.cos(pose.angle);
  const sin = Math.sin(pose.angle);
  const cx = scaled.width / 2;
  const cy = scaled.height / 2;
  const sw = scaled.width;
  const sh = scaled.height;
  const src = scaled.data;
  for (let y = 0; y < height; y += 1) {
    const py = y + 0.5 - pose.y;
    const by = Math.floor(y + 0.5 - pose.beltY);
    for (let x = 0; x < width; x += 1) {
      const px = x + 0.5 - pose.x;
      const qx = cos * px + sin * py + cx;
      const qy = -sin * px + cos * py + cy;
      const target = (y * width + x) * 3;
      const edge = Math.min(qx, sw - qx, qy, sh - qy) + 0.5;
      const bx = Math.floor(x + 0.5 - pose.beltX);
      if (edge <= 0) {
        out[target] = beltAt(bx, by, 0);
        out[target + 1] = beltAt(bx, by, 1);
        out[target + 2] = beltAt(bx, by, 2);
        continue;
      }
      const alpha = edge >= 1 ? 1 : edge;
      const sx = Math.min(sw - 1, Math.max(0, qx - 0.5));
      const sy = Math.min(sh - 1, Math.max(0, qy - 0.5));
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(sw - 1, x0 + 1);
      const y1 = Math.min(sh - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const a = (y0 * sw + x0) * 3;
      const b = (y0 * sw + x1) * 3;
      const c = (y1 * sw + x0) * 3;
      const d = (y1 * sw + x1) * 3;
      for (let k = 0; k < 3; k += 1) {
        const top =
          (src[a + k] ?? 0) + ((src[b + k] ?? 0) - (src[a + k] ?? 0)) * fx;
        const bottom =
          (src[c + k] ?? 0) + ((src[d + k] ?? 0) - (src[c + k] ?? 0)) * fx;
        const value = top + (bottom - top) * fy;
        const mixed =
          alpha === 1 ? value : value * alpha + beltAt(bx, by, k) * (1 - alpha);
        out[target + k] = Math.round(mixed);
      }
    }
  }
  return { width, height, data: out };
};

export type Placed = {
  readonly corners: readonly Point[];
  readonly box: Box;
  readonly visible: number;
};

const areaOf = (corners: readonly Point[]) =>
  Math.abs(
    corners.reduce((total, [x, y], i) => {
      const [u, v] = corners[(i + 1) % corners.length] ?? [x, y];
      return total + x * v - u * y;
    }, 0),
  ) / 2;

const keepSide = (
  corners: readonly Point[],
  axis: 0 | 1,
  limit: number,
  side: 1 | -1,
): Point[] =>
  corners.flatMap((from, i) => {
    const to = corners[(i + 1) % corners.length] ?? from;
    const a = side * (from[axis] - limit);
    const b = side * (to[axis] - limit);
    const share = a / (a - b);
    const cut: Point = [
      from[0] + (to[0] - from[0]) * share,
      from[1] + (to[1] - from[1]) * share,
    ];
    return a >= 0 ? (b >= 0 ? [to] : [cut]) : b >= 0 ? [cut, to] : [];
  });

const insideFrame = (corners: readonly Point[]) =>
  keepSide(
    keepSide(keepSide(keepSide(corners, 0, 0, 1), 0, FRAME.width, -1), 1, 0, 1),
    1,
    FRAME.height,
    -1,
  );

export const place = (
  box: Box,
  photo: Size,
  scaled: Size,
  pose: Pose,
): Placed => {
  const cos = Math.cos(pose.angle);
  const sin = Math.sin(pose.angle);
  const [x, y, w, h] = box;
  const corners: Point[] = (
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ] as const
  ).map(([u, v]) => {
    const qx = (u / photo.width - 0.5) * scaled.width;
    const qy = (v / photo.height - 0.5) * scaled.height;
    return [cos * qx - sin * qy + pose.x, sin * qx + cos * qy + pose.y];
  });
  const xs = corners.map((point) => point[0]);
  const ys = corners.map((point) => point[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const right = Math.max(...xs);
  const bottom = Math.max(...ys);
  const area = areaOf(corners);
  return {
    corners,
    box: [left, top, right - left, bottom - top],
    visible: area > 0 ? areaOf(insideFrame(corners)) / area : 0,
  };
};
