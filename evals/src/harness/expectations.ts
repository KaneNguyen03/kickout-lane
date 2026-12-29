import { readJson } from "../sequences/system.ts";
import type { Case } from "./cases.ts";
import type {
  Figure,
  HandIn,
  HandedSequence,
  Reading,
  Scene,
} from "./types.ts";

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

type FromAnotherHand = {
  readonly name: string;
  readonly scenes: readonly string[];
  readonly handIn: HandIn;
  readonly expected: {
    readonly refused: string | null;
    readonly readings?: Case["readings"];
    readonly figures?: Case["figures"];
  };
  readonly because: string;
};

const names = [
  "01-ghost",
  "02-late-boxes",
  "03-counted-twice",
  "04-pass-after-fail",
  "05-views-by-the-clock",
  "06-stood-too-soon",
  "07-gives-up-after-fail",
  "08-glow-at-the-edge",
  "09-new-number",
  "10-holds-instead",
];

export const casesFromAnotherHand = () => {
  const given = readJson<Scene[]>("data/other-hand/scenes.json");
  return names.map((name) => {
    const file = readJson<FromAnotherHand>(`data/other-hand/${name}.json`);
    const { refused, readings = [], figures = [] } = file.expected;
    return {
      name,
      because: file.because,
      refused,
      scenes: file.scenes.flatMap((sequence) =>
        given.filter((scene) => scene.sequence === sequence),
      ),
      handIn: file.handIn,
      readings,
      figures,
    };
  });
};
