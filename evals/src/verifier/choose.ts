import { streamOf } from "@kickout-lane/core";
import { RESAMPLES, mean } from "../harness/statistics.ts";
import { sha256 } from "../sequences/system.ts";
import type { Pointed } from "./hits.ts";

export const FOLDS = 5;
const FOLD_SEED = "kickout-lane-verifier-folds-1";
export const SMALLEST_FIRST = [
  "a14",
  "a28",
  "b14",
  "b28",
  "p28",
  "c14",
].flatMap((form) => [`${form}-box`, `${form}-square`]);

export const foldOf = (pair: string) =>
  parseInt(sha256(`${FOLD_SEED}:${pair}`).slice(0, 8), 16) % FOLDS;

export type Picture = {
  readonly pair: string;
  readonly hit: Pointed["hit"] | number;
  readonly within: number | null;
};
export type Read = ReadonlyMap<string, readonly Picture[]>;

export const numberOf = (pictures: readonly Picture[]) => {
  const hits = mean(pictures.map(({ hit }) => Number(hit ?? 0))) ?? 0;
  const within = mean(
    pictures.flatMap((one) => (one.within === null ? [] : [one.within])),
  );
  return within === null ? hits : (hits + within) / 2;
};

export const errorOfDifference = (
  one: readonly Picture[],
  other: readonly Picture[],
) => {
  const random = streamOf("kickout-lane-verifier-choice-1");
  const figureOf = (pictures: readonly Picture[]) => {
    const hits = pictures.map(({ hit }) => Number(hit ?? 0));
    const within = pictures.map((picture) => picture.within);
    return (which: readonly number[]) => {
      let [hit, inside, counted] = [0, 0, 0];
      for (const i of which) {
        hit += hits[i] ?? 0;
        const own = within[i] ?? null;
        if (own !== null) {
          inside += own;
          counted += 1;
        }
      }
      const share = hit / which.length;
      return counted === 0 ? share : (share + inside / counted) / 2;
    };
  };
  const [figure, rival] = [figureOf(one), figureOf(other)];
  const drawn = Array.from({ length: RESAMPLES }, () => {
    const which = one.map(() => random.integer(one.length));
    return figure(which) - rival(which);
  });
  const middle = mean(drawn) ?? 0;
  return Math.sqrt(mean(drawn.map((value) => (value - middle) ** 2)) ?? 0);
};

export const chosenOn = (read: Read, keep: (pair: string) => boolean) => {
  const rows = SMALLEST_FIRST.map((name) => {
    const pictures = (read.get(name) ?? []).filter(({ pair }) => keep(pair));
    return { name, pictures, number: numberOf(pictures) };
  });
  const [first] = rows;
  if (!first || rows.some(({ pictures }) => pictures.length === 0)) {
    throw new Error("a setting was read on no picture");
  }
  const best = rows.reduce((a, b) => (b.number > a.number ? b : a), first);
  const taken =
    rows.find(
      ({ name, pictures, number }) =>
        name === best.name ||
        best.number - number < errorOfDifference(best.pictures, pictures),
    ) ?? best;
  return { best: best.name, taken: taken.name };
};

export const smallestOf = (names: readonly string[]) =>
  SMALLEST_FIRST.find((name) => names.includes(name)) ?? "";

export const choiceOf = (read: Read) => {
  const folds = Array.from({ length: FOLDS }, (_, fold) =>
    chosenOn(read, (pair) => foldOf(pair) !== fold),
  );
  const all = chosenOn(read, () => true);
  const byFold = folds.map(({ taken }) => taken);
  const agree = new Set(byFold).size === 1;
  return {
    folds,
    all,
    agree,
    taken: agree ? (byFold[0] ?? "") : smallestOf(byFold),
  };
};
