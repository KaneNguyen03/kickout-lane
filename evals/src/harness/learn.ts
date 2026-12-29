import type { Entry } from "../sequences/catalogue.ts";
import { GROWTH } from "./score.ts";
import { nearestRank } from "./statistics.ts";
import type { Look, PartLight } from "./light.ts";

export type Cut = {
  readonly number: number;
  readonly above: boolean;
  readonly at: number;
};

export type Ridge = {
  readonly scale: readonly number[];
  readonly weights: readonly number[];
};

export type Learned = Readonly<
  Record<
    string,
    {
      readonly border: Cut;
      readonly file: Cut;
      readonly light: Ridge | null;
      readonly place: readonly [across: number, down: number];
    }
  >
>;

const GRID = 20;
const PENALTY = 10;

const cutOf = (
  pictures: readonly { anomalous: boolean; numbers: readonly number[] }[],
): Cut => {
  let best: Cut & { right: number } = {
    number: 0,
    above: true,
    at: 0,
    right: -1,
  };
  const count = pictures[0]?.numbers.length ?? 0;
  for (let number = 0; number < count; number += 1) {
    for (const { numbers } of pictures) {
      const at = numbers[number] ?? 0;
      const above = pictures.filter(
        (item) => (item.numbers[number] ?? 0) >= at === item.anomalous,
      ).length;
      for (const [side, right] of [
        [true, above],
        [false, pictures.length - above],
      ] as const) {
        if (right > best.right) {
          best = { number, above: side, at, right };
        }
      }
    }
  }
  return { number: best.number, above: best.above, at: best.at };
};

const solved = (matrix: number[][], target: number[]) => {
  const size = target.length;
  const rows = matrix.map((row, i) => [...row, target[i] ?? 0]);
  for (let column = 0; column < size; column += 1) {
    const pivot = rows
      .slice(column)
      .reduce(
        (best, row, i) =>
          Math.abs(row[column] ?? 0) > Math.abs(rows[best]?.[column] ?? 0)
            ? column + i
            : best,
        column,
      );
    const chosen = rows[pivot] ?? [];
    rows[pivot] = rows[column] ?? [];
    rows[column] = chosen;
    for (let i = 0; i < size; i += 1) {
      const row = rows[i] ?? [];
      const share =
        i === column ? 0 : (row[column] ?? 0) / (chosen[column] ?? 1);
      rows[i] = row.map((value, j) => value - share * (chosen[j] ?? 0));
    }
  }
  return rows.map((row, i) => (row[size] ?? 0) / (row[i] ?? 1));
};

const besideNeighbours = (
  parts: readonly (readonly number[])[],
  single: readonly boolean[] = parts.map(() => true),
) => {
  const alone = parts.filter((_, i) => single[i]);
  const neighbours = alone.length > 0 ? alone : parts;
  const middle = (parts[0] ?? []).map(
    (_, i) =>
      neighbours.reduce((total, numbers) => total + (numbers[i] ?? 0), 0) /
      neighbours.length,
  );
  return parts.map((numbers) =>
    numbers.map((value, i) => value - (middle[i] ?? 0)),
  );
};

const withSquares = (numbers: readonly number[], scale: readonly number[]) => {
  const scaled = numbers.map((value, i) => value / (scale[i] ?? 1));
  return [...scaled, ...scaled.map((value) => value * value)];
};

export const lightScores = (
  { scale, weights }: Ridge,
  parts: readonly (PartLight | null)[],
  single: readonly boolean[],
) =>
  besideNeighbours(
    parts.map((part) => part?.numbers ?? []),
    single,
  ).map((numbers) =>
    withSquares(numbers, scale).reduce(
      (total, value, i) => total + value * (weights[i] ?? 0),
      0,
    ),
  );

const ridgeOf = (
  pictures: readonly {
    parts: readonly (readonly number[])[];
    defective: readonly boolean[];
  }[],
): Ridge | null => {
  const rows = pictures.flatMap(({ parts, defective }) => {
    const bad = defective.filter(Boolean).length;
    if (bad === 0 || bad === defective.length) {
      return [];
    }
    return besideNeighbours(parts).map((numbers, i) => ({
      numbers,
      sign: defective[i] ? 1 : -1,
      weight: 1 / (defective[i] ? bad : defective.length - bad),
    }));
  });
  const first = rows[0];
  if (!first) {
    return null;
  }
  const scale = first.numbers.map(
    (_, i) =>
      Math.sqrt(
        rows.reduce((total, { numbers }) => total + (numbers[i] ?? 0) ** 2, 0) /
          rows.length,
      ) || 1,
  );
  const table = rows.map(({ numbers, sign, weight }) => ({
    values: withSquares(numbers, scale),
    sign,
    weight,
  }));
  const size = 2 * scale.length;
  const matrix = Array.from({ length: size }, (_, i) =>
    Array.from(
      { length: size },
      (__, j) =>
        table.reduce(
          (total, { values, weight }) =>
            total + weight * (values[i] ?? 0) * (values[j] ?? 0),
          0,
        ) + (i === j ? PENALTY : 0),
    ),
  );
  const target = Array.from({ length: size }, (_, i) =>
    table.reduce(
      (total, { values, sign, weight }) =>
        total + weight * sign * (values[i] ?? 0),
      0,
    ),
  );
  return { scale, weights: solved(matrix, target) };
};

const placeOf = (entries: readonly Entry[]) => {
  let best = { across: 0.5, down: 0.5, hits: -1 };
  const middleOf = (i: number) => (i + 0.5) / GRID;
  for (let row = 0; row < GRID; row += 1) {
    for (let column = 0; column < GRID; column += 1) {
      const across = middleOf(column);
      const down = middleOf(row);
      const hits = entries.reduce((total, { parts, defects }) => {
        const growth =
          (nearestRank(
            parts.map(([, , w, h]) => Math.max(w, h)),
            0.5,
          ) ?? 0) * GROWTH;
        const hit = parts.filter(([x, y, w, h]) =>
          defects.some(
            ([left, top, width, height]) =>
              x + across * w >= left - growth &&
              x + across * w <= left + width + growth &&
              y + down * h >= top - growth &&
              y + down * h <= top + height + growth,
          ),
        ).length;
        return total + hit / parts.length;
      }, 0);
      if (hits > best.hits) {
        best = { across, down, hits };
      }
    }
  }
  return [best.across, best.down] as const;
};

const short = (value: number) => Number(value.toPrecision(6));

export const learnedFrom = (
  entries: readonly Entry[],
  looks: readonly Look[],
): Learned => {
  const lookOf = new Map(
    looks
      .filter(({ condition }) => condition === "clean")
      .map((look) => [look.id, look]),
  );
  const categories = [...new Set(entries.map(({ category }) => category))];
  return Object.fromEntries(
    categories.map((category) => {
      const mine = entries.flatMap((entry) => {
        const look = lookOf.get(entry.id);
        return entry.category === category && look ? [{ entry, look }] : [];
      });
      const pictures = (numbersOf: (look: Look) => readonly number[]) =>
        mine.map(({ entry, look }) => ({
          anomalous: entry.label === "anomaly",
          numbers: numbersOf(look).map(short),
        }));
      const light = ridgeOf(
        mine
          .filter(({ entry }) => entry.label === "anomaly")
          .map(({ entry, look }) => {
            const single = entry.parts
              .map((_, i) => i)
              .filter((i) => !entry.touching[i]);
            return {
              parts: single.map((i) => look.parts[i]?.numbers ?? []),
              defective: single.map((i) => entry.defective[i] ?? false),
            };
          }),
      );
      return [
        category,
        {
          border: cutOf(pictures((look) => look.border)),
          file: cutOf(pictures((look) => [look.fileBytes])),
          light: light && {
            scale: light.scale.map(short),
            weights: light.weights.map(short),
          },
          place: placeOf(
            mine
              .filter(({ entry }) => entry.label === "anomaly")
              .map(({ entry }) => entry),
          ),
        },
      ];
    }),
  );
};
