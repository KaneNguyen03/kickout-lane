import { readJson } from "../sequences/system.ts";
import {
  LIGHT_AGAIN,
  QUESTIONS,
  settledIn,
  type Questions,
} from "./answered.ts";
import { AT_FIRST, lettersOf } from "./questions.ts";

export const RUNS = "evals/results/verifier/runs.json";
export const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;
export type Run = {
  readonly what: string;
  readonly folds: readonly string[];
  readonly all: string;
};
export type Runs = Readonly<Record<string, Run>>;

const arm = (spoiled: boolean) => `light ${spoiled ? "y" : "n"}`;

export const runsFrom = (): Runs => {
  const [deep, light] = [QUESTIONS, LIGHT_AGAIN].map(
    (path) => readJson<Questions>(path).read,
  );
  return Object.fromEntries(
    CATEGORIES.map((category): [string, Run] => {
      const { runs, folds, spoiled, taken } = settledIn(
        deep?.[category] ?? {},
        light?.[category] ?? {},
        category,
      );
      return [
        category,
        runs === "light"
          ? {
              what: runs,
              folds: folds.map((one) => arm(one.light.spoiled)),
              all: arm(spoiled.light),
            }
          : {
              what: runs,
              folds: folds.map(
                ({ setting, answers, deep: own }) =>
                  `${setting} ${lettersOf({ ...answers, spoiled: own.spoiled })}`,
              ),
              all: `${taken.setting} ${lettersOf(taken.answers)}`,
            },
      ];
    }),
  );
};

export const runOf = (category: string, runs = readJson<Runs>(RUNS)) => {
  const run = runs[category];
  if (!run) {
    throw new Error(`nothing runs for ${category}`);
  }
  return run;
};

export const shapesOf = ({ what, folds, all }: Run) =>
  what === "light"
    ? "plain"
    : [
        ...new Set([...folds, all].map((name) => name.split(/[- ]/)[1] ?? "")),
      ].join(",");

export const askedOf = ({ folds, all }: Run) =>
  [...new Set([...folds, all])].map((name) => {
    const [setting = "", answers = lettersOf(AT_FIRST)] = name.split(" ");
    return { setting, answers };
  });
