import { meterOf, type Numbers, type Pixels, type Steps } from "./quality.ts";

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

const LEAST_TEXTURE = 1;

const softness = ({ across, down, grain }: Numbers) => {
  const noise = 2 * grain * grain;
  const share = ([three, eight]: Steps) =>
    eight - noise < LEAST_TEXTURE
      ? null
      : Math.max(0, three - noise) / (eight - noise);
  const known = [share(across), share(down)].filter((one) => one !== null);
  return known.length > 0 ? Math.min(...known) : null;
};

export const MEASURES: Readonly<Record<QualityWord, Measure | null>> = {
  "too dark": { name: "light", worse: "low", of: ({ light }) => light },
  "too much glare": {
    name: "lifted",
    worse: "high",
    of: ({ lifted }) => lifted,
  },
  "too noisy": { name: "grain", worse: "high", of: ({ grain }) => grain },
  moving: { name: "shaken", worse: "high", of: ({ shaken }) => shaken },
  blurred: { name: "steps", worse: "low", of: softness },
  "too compressed": null,
};

export type QualityLimits = Readonly<Record<QualityWord, number | null>>;

export type Quality = {
  readonly over: readonly QualityWord[];
  readonly word: QualityWord | null;
  readonly notKnown: readonly QualityWord[];
};

export const qualityOf = (numbers: Numbers, limits: QualityLimits): Quality => {
  const read = QUALITY_WORDS.flatMap((word) => {
    const measure = MEASURES[word];
    const limit = limits[word];
    if (!measure || limit === null) {
      return [];
    }
    const value = measure.of(numbers);
    const known = value !== null && Number.isFinite(value);
    const over =
      known && (measure.worse === "low" ? value < limit : value > limit);
    return [{ word, over, known }];
  });
  const held = read.filter(({ over }) => over).map(({ word }) => word);
  return {
    over: held,
    word: held[0] ?? null,
    notKnown: read.filter(({ known }) => !known).map(({ word }) => word),
  };
};

export const gateOf = (limits: QualityLimits) => {
  const meter = meterOf();
  return (
    image: Pixels,
    at: number,
  ): Quality & { readonly numbers: Numbers } => {
    const numbers = meter(image, at);
    return { ...qualityOf(numbers, limits), numbers };
  };
};
