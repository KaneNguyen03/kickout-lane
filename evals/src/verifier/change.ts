import {
  blank,
  clampByte,
  copyOf,
  type Box,
  type Random,
  type Rgb,
} from "@kickout-lane/core";

export const quartered = ({ width, height, data }: Rgb): Rgb => {
  const out = blank(height, width);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const from = (y * width + x) * 3;
      const to = (x * height + height - 1 - y) * 3;
      out.data.set(data.subarray(from, from + 3), to);
    }
  }
  return out;
};

export const quarteredBox = ([x, y, w, h]: Box, height: number): Box => [
  height - y - h,
  x,
  h,
  w,
];

const ROUND = 3;

const wholePixels = ([x, y, w, h]: Box, { width, height }: Rgb) => ({
  left: Math.max(0, Math.floor(x)),
  top: Math.max(0, Math.floor(y)),
  right: Math.min(width, Math.ceil(x + w)),
  bottom: Math.min(height, Math.ceil(y + h)),
});

export const paintedOver = (image: Rgb, boxes: readonly Box[]): Rgb => {
  const out = copyOf(image);
  const { width, height } = image;
  for (const box of boxes) {
    const { left, top, right, bottom } = wholePixels(box, image);
    const meanOf = (x0: number, y0: number, x1: number, y1: number) => {
      const sum = [0, 0, 0];
      let count = 0;
      for (let y = Math.max(0, y0); y < Math.min(height, y1); y += 1) {
        for (let x = Math.max(0, x0); x < Math.min(width, x1); x += 1) {
          const at = (y * width + x) * 3;
          [0, 1, 2].forEach((c) => {
            sum[c] = (sum[c] ?? 0) + (image.data[at + c] ?? 0);
          });
          count += 1;
        }
      }
      return count > 0 ? sum.map((value) => value / count) : null;
    };
    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        const sides = [
          { from: meanOf(left - ROUND, y - 1, left, y + 2), far: x - left + 1 },
          { from: meanOf(right, y - 1, right + ROUND, y + 2), far: right - x },
          { from: meanOf(x - 1, top - ROUND, x + 2, top), far: y - top + 1 },
          {
            from: meanOf(x - 1, bottom, x + 2, bottom + ROUND),
            far: bottom - y,
          },
        ].flatMap(({ from, far }) => (from ? [{ from, weight: 1 / far }] : []));
        const total = sides.reduce((sum, { weight }) => sum + weight, 0);
        if (total > 0) {
          [0, 1, 2].forEach((c) => {
            out.data[(y * width + x) * 3 + c] = clampByte(
              sides.reduce(
                (sum, { from, weight }) => sum + weight * (from[c] ?? 0),
                0,
              ) / total,
            );
          });
        }
      }
    }
  }
  return out;
};

const medianOf = (counts: Uint32Array, of: number) => {
  let seen = 0;
  for (let value = 0; value < counts.length; value += 1) {
    seen += counts[value] ?? 0;
    if (2 * seen >= of) {
      return value;
    }
  }
  return 0;
};

const ROUND_A_PART = 1 / 4;

export const bareOf = (image: Rgb, box: Box): Rgb => {
  const out = copyOf(image);
  const [x, y, w, h] = box;
  const by = ROUND_A_PART * Math.max(w, h);
  const near = wholePixels([x - by, y - by, w + 2 * by, h + 2 * by], image);
  const own = wholePixels(box, image);
  const isOwn = (column: number, row: number) =>
    column >= own.left &&
    column < own.right &&
    row >= own.top &&
    row < own.bottom;
  const counts = [0, 1, 2].map(() => new Uint32Array(256));
  let of = 0;
  for (let row = near.top; row < near.bottom; row += 1) {
    for (let column = near.left; column < near.right; column += 1) {
      if (!isOwn(column, row)) {
        of += 1;
        counts.forEach((count, c) => {
          const value = image.data[(row * image.width + column) * 3 + c] ?? 0;
          count[value] = (count[value] ?? 0) + 1;
        });
      }
    }
  }
  const colour = counts.map((count) => medianOf(count, of));
  for (let row = 0; row < image.height; row += 1) {
    for (let column = 0; column < image.width; column += 1) {
      if (!isOwn(column, row)) {
        out.data.set(colour, (row * image.width + column) * 3);
      }
    }
  }
  return out;
};

const SKINS = [
  [224, 172, 144],
  [198, 134, 102],
  [141, 85, 62],
  [92, 58, 45],
] as const;
const FINGERS = 3;
const LEAST_OVER = 1 / 3;
const MOST_OVER = 2 / 3;

export const withFingers = (image: Rgb, box: Box, random: Random): Rgb => {
  const out = copyOf(image);
  const [x, y, w, h] = box;
  const skin = SKINS[random.integer(SKINS.length)] ?? SKINS[0];
  const side = random.integer(4);
  const deep = random.between(LEAST_OVER, MOST_OVER);
  const reach = Array.from(
    { length: FINGERS },
    () => deep + random.between(-0.05, 0.05),
  );
  const half = 1 / (2 * FINGERS);
  const { left, top, right, bottom } = wholePixels(
    [x - w / 2, y - h / 2, 2 * w, 2 * h],
    image,
  );
  for (let row = top; row < bottom; row += 1) {
    for (let column = left; column < right; column += 1) {
      const across = (column + 0.5 - x) / w;
      const down = (row + 0.5 - y) / h;
      const [along, beside] = (
        [
          [across, down],
          [1 - across, down],
          [down, across],
          [1 - down, across],
        ] as const
      )[side] ?? [0, 0];
      const finger = Math.floor(beside * FINGERS);
      const off = (beside - (finger + 0.5) / FINGERS) / half;
      const tip = (reach[finger] ?? -1) - half;
      const beyond = Math.max(0, (along - tip) / half);
      if (reach[finger] !== undefined && Math.hypot(off, beyond) < 1) {
        const light = 0.55 + 0.45 * Math.cos((off * Math.PI) / 2);
        skin.forEach((value, c) => {
          out.data[(row * image.width + column) * 3 + c] = clampByte(
            value * light + random.between(-3, 3),
          );
        });
      }
    }
  }
  return out;
};
