import { streamOf } from "@kickout-lane/core";

export const Z = 1.959964;
export const RESAMPLES = 2000;

export type Interval = readonly [low: number, high: number];

export const mean = (values: readonly number[]) =>
  values.length > 0
    ? values.reduce((total, value) => total + value, 0) / values.length
    : null;

export const wilson = (hits: number, of: number): Interval => {
  const share = hits / of;
  const squared = Z * Z;
  const middle = (share + squared / (2 * of)) / (1 + squared / of);
  const half =
    (Z * Math.sqrt((share * (1 - share)) / of + squared / (4 * of * of))) /
    (1 + squared / of);
  return [Math.max(0, middle - half), Math.min(1, middle + half)];
};

export const nearestRank = (values: readonly number[], share: number) =>
  [...values].sort((a, b) => a - b)[
    Math.max(0, Math.ceil(share * values.length) - 1)
  ] ?? null;

export const paired = (onlyFirst: number, onlySecond: number, of: number) => {
  const value = (onlyFirst - onlySecond) / of;
  const half =
    (Z *
      Math.sqrt(onlyFirst + onlySecond - (onlyFirst - onlySecond) ** 2 / of)) /
    of;
  return { value, low: value - half, high: value + half };
};

export const bootstrap = <T>(
  pictures: readonly T[],
  figure: (drawn: readonly T[]) => number | null,
  resamples = RESAMPLES,
): Interval | null => {
  const random = streamOf("kickout-lane-bootstrap-1");
  const values: number[] = [];
  for (let i = 0; i < resamples && pictures.length > 0; i += 1) {
    const value = figure(
      pictures.map(() => pictures[random.integer(pictures.length)] as T),
    );
    if (value !== null) {
      values.push(value);
    }
  }
  const low = nearestRank(values, 0.025);
  const high = nearestRank(values, 0.975);
  return low === null || high === null ? null : [low, high];
};
