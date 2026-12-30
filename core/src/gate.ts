import type { Rgb } from "./image.ts";
import { meterOf, type Numbers } from "./quality.ts";

export const QUALITY_WORDS = [
  "too dark",
  "too much glare",
  "too noisy",
  "moving",
  "blurred",
  "too compressed",
] as const;
export type QualityWord = (typeof QUALITY_WORDS)[number];

export type Measure = {
  readonly name: string;
  readonly worse: "low" | "high";
  readonly of: (numbers: Numbers) => number | null;
};

export const SURE = 1.2;
const GRAIN_IN_LAPLACIAN = 20 / 16;
const LEAST_TEXTURE = 1;

const sharpness = ({ laplacian, grain, light }: Numbers) =>
  Math.max(0, laplacian - GRAIN_IN_LAPLACIAN * grain * grain) /
  Math.max(1, light * light);

const detail = ({ across, down, grain }: Numbers) => {
  const noise = 2 * grain * grain;
  const shares = [across, down].map(([one, , eight]) =>
    eight - noise < LEAST_TEXTURE
      ? null
      : Math.max(0, one - noise) / (eight - noise),
  );
  const known = shares.filter((share) => share !== null);
  return known.length > 0 ? Math.min(...known) : null;
};

export const MEASURES: Readonly<
  Record<QualityWord, readonly [Measure, ...Measure[]]>
> = {
  "too dark": [{ name: "light", worse: "low", of: ({ light }) => light }],
  "too much glare": [
    { name: "washed", worse: "high", of: ({ washed }) => washed },
    { name: "darkest", worse: "high", of: ({ dark }) => dark },
  ],
  "too noisy": [{ name: "grain", worse: "high", of: ({ grain }) => grain }],
  moving: [
    {
      name: "jerk",
      worse: "high",
      of: ({ jerk, sure }) => (sure !== null && sure >= SURE ? jerk : null),
    },
  ],
  blurred: [
    { name: "sharpness", worse: "low", of: sharpness },
    { name: "detail", worse: "low", of: detail },
  ],
  "too compressed": [
    { name: "flat", worse: "high", of: ({ flat }) => flat },
    { name: "blocks", worse: "high", of: ({ block }) => block },
  ],
};

export type Limit = { readonly measure: string; readonly limit: number };
export type QualityLimits = Readonly<Record<QualityWord, Limit | null>>;

export const measureNamed = (word: QualityWord, name: string): Measure => {
  const found = MEASURES[word].find((measure) => measure.name === name);
  if (!found) {
    throw new Error(`"${word}" has no measure ${name}`);
  }
  return found;
};

export type Quality = {
  readonly word: QualityWord | null;
  readonly notKnown: readonly QualityWord[];
};

export const qualityOf = (numbers: Numbers, limits: QualityLimits): Quality => {
  const read = QUALITY_WORDS.flatMap((word) => {
    const set = limits[word];
    if (!set) {
      return [];
    }
    const { worse, of } = measureNamed(word, set.measure);
    const value = of(numbers);
    const over =
      value !== null &&
      (worse === "low" ? value < set.limit : value > set.limit);
    return [{ word, over, known: value !== null }];
  });
  return {
    word: read.find(({ over }) => over)?.word ?? null,
    notKnown: read.filter(({ known }) => !known).map(({ word }) => word),
  };
};

export const gateOf = (limits: QualityLimits) => {
  const meter = meterOf();
  return (image: Rgb, at: number): Quality & { readonly numbers: Numbers } => {
    const numbers = meter(image, at);
    return { ...qualityOf(numbers, limits), numbers };
  };
};
