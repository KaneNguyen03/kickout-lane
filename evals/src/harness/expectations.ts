import type { Case } from "./cases.ts";
import type { Figure, HandedSequence, Reading, Scene } from "./types.ts";

export type Scorer = {
  readonly readAll: (
    scenes: readonly Scene[],
    sequences: readonly HandedSequence[],
  ) => readonly Reading[];
  readonly figuresOf: (
    readings: readonly Reading[],
    condition: string,
  ) => readonly Figure[];
};

const near = (told: unknown, wanted: unknown): boolean =>
  typeof told === "number" && typeof wanted === "number"
    ? Math.abs(told - wanted) < 5e-5
    : typeof told === "object" &&
        told !== null &&
        typeof wanted === "object" &&
        wanted !== null
      ? Object.entries(wanted).every(([key, value]) =>
          near((told as Record<string, unknown>)[key], value),
        )
      : told === wanted;

export const misses = (
  { readAll, figuresOf }: Scorer,
  { scenes, handIn, readings = [], figures = [] }: Case,
) => {
  const told = readAll(scenes, handIn.sequences);
  const wrongReadings = readings.flatMap((wanted, i) =>
    Object.entries(wanted).flatMap(([field, value]) => {
      const got = told[i]?.[field as keyof Reading];
      return near(got, value)
        ? []
        : [
            `${field}: ${JSON.stringify(got)}, by hand ${JSON.stringify(value)}`,
          ];
    }),
  );
  const wrongFigures = figures.flatMap(({ figure, condition, ...wanted }) => {
    const row = figuresOf(told, condition).find(
      (item) => item.figure === figure,
    );
    return near(row, wanted)
      ? []
      : [
          `${figure}, ${condition}: ${JSON.stringify(row)}, by hand ${JSON.stringify(wanted)}`,
        ];
  });
  return [...wrongReadings, ...wrongFigures];
};
