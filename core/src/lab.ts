import type { Rgb } from "./image.ts";

const FINER = 8;
const FRACTION = 12;
const ONE = 1 << (FRACTION + 3);
const HALF = ONE / 2;
const GREY = 128 * ONE;
const BEND = 216 / 24389;
const TO_XYZ = [
  [0.412453, 0.35758, 0.180423],
  [0.212671, 0.71516, 0.072169],
  [0.019334, 0.119193, 0.950227],
] as const;
const WHITE = [0.950456, 1, 1.088754] as const;
const ROUNDED_IN_32_BITS = { 49: 9454, 628: 22126 } as const;

const linear = Int32Array.from({ length: 256 }, (_, value) => {
  const share = value / 255;
  return Math.round(
    255 *
      FINER *
      (share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4),
  );
});

const roots = Int32Array.from({ length: 256 * FINER * 1.5 }, (_, step) => {
  const share = step / (255 * FINER);
  return Math.round(
    ONE * (share < BEND ? (share * 841) / 108 + 16 / 116 : Math.cbrt(share)),
  );
});
Object.entries(ROUNDED_IN_32_BITS).forEach(([step, root]) => {
  roots[Number(step)] = root;
});

const weights = Int32Array.from(
  TO_XYZ.flatMap((row, i) =>
    row.map((share) => Math.round((share * 2 ** FRACTION) / (WHITE[i] ?? 1))),
  ),
);

export const labOf = ({ width, height, data }: Rgb): Rgb => {
  const out = new Uint8Array(data.length);
  const rootOf = (row: number, r: number, g: number, b: number) =>
    roots[
      ((weights[row] ?? 0) * r +
        (weights[row + 1] ?? 0) * g +
        (weights[row + 2] ?? 0) * b +
        2 ** (FRACTION - 1)) >>
        FRACTION
    ] ?? 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = linear[data[i] ?? 0] ?? 0;
    const g = linear[data[i + 1] ?? 0] ?? 0;
    const b = linear[data[i + 2] ?? 0] ?? 0;
    const x = rootOf(0, r, g, b);
    const y = rootOf(3, r, g, b);
    const z = rootOf(6, r, g, b);
    out[i] = Math.floor((296 * y - 1336934 + HALF) / ONE);
    out[i + 1] = Math.floor((500 * (x - y) + GREY + HALF) / ONE);
    out[i + 2] = Math.floor((200 * (y - z) + GREY + HALF) / ONE);
  }
  return { width, height, data: out };
};
