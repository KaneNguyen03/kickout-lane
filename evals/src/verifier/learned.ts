import { conditionName, type Box, type Look as Said } from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { nearestRank } from "../harness/statistics.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { CLEAN, SPOILED } from "./answered.ts";
import { FOLDS } from "./choose.ts";
import { cellsOf, placeOf, type Found, type Look } from "./hits.ts";
import {
  ratioFrom,
  ratioOf,
  weighed,
  type Ratio,
  type Sample,
} from "./ratio.ts";
import type { Run } from "./runs.ts";

export const LEARNED = "evals/results/verifier/learned.json";
const THROWN_OUT = 0.005;
const SIDE = 0.3;
const SURE = 1.5;
export const WITH_ITSELF: readonly string[] = ["cashew", "pcb1"];

export type Fitted = Ratio & { readonly limit: number };
export type Learned = {
  readonly folds: readonly Fitted[];
  readonly all: Fitted;
};

export const entryFrom = (entries: readonly Entry[]) => {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return (picture: string): Entry => {
    const entry = byId.get(picture);
    if (!entry) {
      throw new Error(`${picture} is none of the pictures that are read`);
    }
    return entry;
  };
};

export const samplesOf = (
  looks: readonly Look[],
  category: string,
  nameOf: (look: Look) => string,
  entries: readonly Entry[] = entriesOf("calibration"),
): readonly Sample[] => {
  const entryOf = entryFrom(entries);
  return looks.flatMap((look): readonly Sample[] => {
    const { label, defective } = entryOf(look.picture);
    const parts = label === "anomaly" ? defective : null;
    const found = look.found[nameOf(look)];
    const [part, ...more] = look.of;
    if (!parts || !found || part === undefined || more.length > 0) {
      return [];
    }
    const [, value, , beside] = found;
    const one = { picture: look.picture, condition: look.condition };
    if (!WITH_ITSELF.includes(category)) {
      return [{ ...one, isBad: parts[part] === true, score: value }];
    }
    return parts[part] === true && typeof beside === "number"
      ? [
          { ...one, isBad: true, score: value },
          { ...one, isBad: false, score: beside },
        ]
      : [];
  });
};

export const limitFrom = (middles: readonly number[]) => {
  const limit = nearestRank(middles, 1 - THROWN_OUT);
  if (limit === null) {
    throw new Error("no look was held out");
  }
  return limit;
};

const TAUGHT_BY = [CLEAN, ...SPOILED].map(conditionName);

export const kindOf = (path: string, category: string) => {
  const name = path.split("/").pop() ?? "";
  const kind = name.split(`-${category}-`)[0] ?? "";
  if (kind === name || (kind !== "held" && !TAUGHT_BY.includes(kind))) {
    throw new Error(`the ratio of ${category} does not learn from ${name}`);
  }
  return kind;
};

export const taughtBy = (kind: string, looks: readonly Look[]) => {
  const other = looks.find(
    ({ turn, size, condition, fold }) =>
      turn !== 0 ||
      (kind === "held"
        ? fold !== null
        : size !== null || condition !== kind || fold === null),
  );
  if (other) {
    throw new Error(
      `a look at ${other.picture} among ${kind} is turned, made smaller or of another kind`,
    );
  }
  return looks;
};

export const learnedFrom = (
  category: string,
  looks: readonly Look[],
  heldOut: readonly Look[],
  run: Run,
): Learned => {
  const fitted = (
    name: string,
    without: string,
    keep: (look: Look) => boolean,
  ) => ({
    ...ratioFrom(samplesOf(looks.filter(keep), category, () => name)),
    limit: limitFrom(
      heldOut.flatMap(({ found }) => found[`${name}${without}`]?.[2] ?? []),
    ),
  });
  return {
    folds: Array.from({ length: FOLDS }, (_, fold) =>
      fitted(
        run.folds[fold] ?? run.all,
        ` without ${fold}`,
        (look) => look.fold !== fold,
      ),
    ),
    all: fitted(run.all, "", () => true),
  };
};

const ofFold = <T>(every: readonly T[], all: T, fold: number | null) =>
  fold === null ? all : (every[fold] ?? all);

export const readOf = (
  look: Look,
  run: Run,
  learned: Learned,
): { readonly name: string; readonly found: Found; readonly by: Fitted } => {
  const name = ofFold(run.folds, run.all, look.fold);
  const found = look.found[name];
  if (!found) {
    throw new Error(`${look.picture} was not read by ${name}`);
  }
  return { name, found, by: ofFold(learned.folds, learned.all, look.fold) };
};

export const isStrange = (found: Found, { limit }: Fitted) =>
  (found[2] ?? Infinity) > limit;

export type Told = {
  readonly said: Said;
  readonly ratio: number;
  readonly value: number;
  readonly point: readonly [x: number, y: number];
};
export const toldOf = (
  look: Look,
  [x, y, w, h]: Box,
  run: Run,
  learned: Learned,
): Told => {
  const { name, found, by } = readOf(look, run, learned);
  const [cell, value] = found;
  const point = placeOf(look, cell, cellsOf(name));
  const ratio = ratioOf(by, value);
  return {
    said: isStrange(found, by)
      ? "not a known part"
      : {
          ratio,
          defectInPart: [
            (point[0] - x) / w - SIDE / 2,
            (point[1] - y) / h - SIDE / 2,
            SIDE,
            SIDE,
          ],
        },
    ratio,
    value,
    point,
  };
};

export const rightOfTheSure = (
  samples: readonly (Sample & { readonly ratio: number })[],
) => {
  const weights = weighed(samples);
  const sure = samples.flatMap(({ isBad, ratio }, i) =>
    Math.abs(ratio) >= SURE
      ? [{ isRight: isBad === ratio > 0, weight: weights[i] ?? 0 }]
      : [],
  );
  const sum = (all: typeof sure) =>
    all.reduce((total, { weight }) => total + weight, 0);
  const right = sure.filter(({ isRight }) => isRight);
  return {
    looks: samples.length,
    sure: sure.length,
    right: right.length,
    share: sure.length > 0 ? sum(right) / sum(sure) : null,
    said: sum(sure),
  };
};

export const aurocOf = (
  over: readonly number[],
  under: readonly number[],
): number | null => {
  if (over.length === 0 || under.length === 0) {
    return null;
  }
  const sorted = [...under].sort((a, b) => a - b);
  const below = (value: number, orSame: boolean) => {
    let [low, high] = [0, sorted.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      const own = sorted[middle] ?? 0;
      if (own < value || (orSame && own === value)) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    return low;
  };
  const won = over.reduce(
    (sum, value) => sum + (below(value, false) + below(value, true)) / 2,
    0,
  );
  return won / (over.length * under.length);
};
