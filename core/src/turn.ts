import type { Rgb } from "./image.ts";
import type { Box } from "./scene.ts";

const MIDDLE = [0.3, 0.7] as const;
const BAND = [8 / 476, 55 / 476] as const;
const BLUE_ROW = 0.3;

export type Pins = { readonly above: number; readonly below: number };

export const pinsOf = (
  { data, width, height }: Rgb,
  [x, , w]: Box,
  isBlue: (r: number, g: number, b: number) => boolean = (r, _, b) =>
    b - r > 0.15 * Math.max(b, 1),
): Pins | null => {
  const from = Math.max(0, Math.floor(x + MIDDLE[0] * w));
  const to = Math.min(width, Math.floor(x + MIDDLE[1] * w));
  const at = (row: number, column: number, channel: number) =>
    data[(row * width + column) * 3 + channel] ?? 0;
  const blueRows = Array.from({ length: height }, (_, row) => row).filter(
    (row) => {
      let blue = 0;
      for (let column = from; column < to; column += 1) {
        blue += isBlue(
          at(row, column, 0),
          at(row, column, 1),
          at(row, column, 2),
        )
          ? 1
          : 0;
      }
      return blue > BLUE_ROW * (to - from);
    },
  );
  const [top] = blueRows;
  const bottom = blueRows.at(-1);
  if (top === undefined || bottom === undefined) {
    return null;
  }
  const grey = (row: number, column: number) =>
    0.299 * at(row, column, 0) +
    0.587 * at(row, column, 1) +
    0.114 * at(row, column, 2);
  const texture = (first: number, last: number) => {
    let sum = 0;
    let count = 0;
    const start = Math.max(0, Math.round(first));
    const end = Math.min(height, Math.round(last));
    for (let row = start; row < end; row += 1) {
      for (let column = from + 1; column < to; column += 1) {
        sum += Math.abs(grey(row, column) - grey(row, column - 1));
        count += 1;
      }
    }
    return count > 0 ? sum / count : 0;
  };
  const [near, far] = BAND;
  return {
    above: texture(top - far * w, top - near * w),
    below: texture(bottom + near * w, bottom + far * w),
  };
};

export const liesPinsUp = (crop: Rgb, box: Box) => {
  const pins = pinsOf(crop, box);
  return pins !== null && pins.above > pins.below;
};
