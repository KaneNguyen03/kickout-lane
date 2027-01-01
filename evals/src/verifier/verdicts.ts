import { gated, type Gate } from "../harness/gates.ts";
import { figuresOf } from "../harness/score.ts";
import { readJson } from "../sequences/system.ts";
import { LEAST_SIDES, groupOf } from "./figures.ts";
import { SUMS, type Inspected, type OfAPart } from "./inspect.ts";

const LEVELS = ["clean", "mild", "moderate"] as const;
export const MOST_LOOKS = 7;
export const BAR = 0.1;
const FAMILIES = ["same photograph", "peak on the defect"];

type Share = readonly [right: number, of: number];
const levelOf = (condition: string) =>
  LEVELS.find((level) => condition.endsWith(level)) ?? "";
const isRight = ({ bad, stood }: OfAPart) => (stood === "bad") === bad;
const shareOf = (parts: readonly OfAPart[]): Share => [
  parts.filter(isRight).length,
  parts.length,
];

export const byPart = (parts: readonly OfAPart[]) => {
  const reached = parts.filter(({ stood }) => stood !== null);
  return {
    parts: parts.length,
    reached: shareOf(reached),
    calledBad: shareOf(reached.filter(({ stood }) => stood === "bad")),
    calledGood: shareOf(reached.filter(({ stood }) => stood === "good")),
    defective: shareOf(reached.filter(({ bad }) => bad)),
    good: shareOf(reached.filter(({ bad }) => !bad)),
    byLeast: LEAST_SIDES.map((_, group) =>
      shareOf(
        reached.filter(
          ({ least }) => least !== null && groupOf(least) === group,
        ),
      ),
    ),
    byLooks: Array.from({ length: MOST_LOOKS - 1 }, (_, i) =>
      shareOf(
        reached.filter(
          ({ ratios }) => Math.min(MOST_LOOKS, ratios.length) === i + 2,
        ),
      ),
    ),
    goodWithThreeAgreeing: [
      parts.filter((part) => !part.bad && part.threeAgree).length,
      parts.filter((part) => !part.bad && part.ratios.length >= 3).length,
    ] as Share,
    goodWithThreeAgreeingAndBad: [
      parts.filter((part) => !part.bad && part.threeAgreeAndBad).length,
      parts.filter((part) => !part.bad && part.ratios.length >= 3).length,
    ] as Share,
  };
};

export const wordsIn = (rows: readonly Inspected[]) => {
  const parts = rows.flatMap(({ reading }) => reading.parts);
  const said = (defective: boolean, word: string) =>
    parts.filter((part) => part.defective === defective && part.word === word)
      .length;
  const of = (defective: boolean) => ({
    passed: said(defective, "PASS"),
    failed: said(defective, "FAIL"),
    held: said(defective, "HOLD"),
  });
  const held: Record<string, number> = {};
  for (const { word, reason } of parts) {
    if (word === "HOLD") {
      held[reason ?? "none"] = (held[reason ?? "none"] ?? 0) + 1;
    }
  }
  return { bad: of(true), good: of(false), held };
};

export const barOf = (
  words: readonly {
    readonly condition: string;
    readonly line: string;
    readonly bad: {
      readonly passed: number;
      readonly failed: number;
      readonly held: number;
    };
  }[],
) => {
  const counted = words.map(({ condition, line, bad }) => {
    const said = bad.passed + bad.failed;
    return {
      condition,
      line,
      passed: bad.passed,
      said,
      of: said + bad.held,
      share: said > 0 ? bad.passed / said : null,
    };
  });
  const worst = counted.reduce<(typeof counted)[number] | null>(
    (most, one) =>
      one.share !== null && one.share > (most?.share ?? -1) ? one : most,
    null,
  );
  return {
    counts: counted.length,
    withNoVerdict: counted.filter(({ said }) => said === 0).length,
    over: counted.filter(({ share }) => (share ?? 0) > BAR).length,
    worst,
    says: worst !== null && (worst.share ?? 1) <= BAR,
  };
};

export const verdictsFrom = (rows: readonly Inspected[]) => {
  const conditions = [...new Set(rows.map(({ condition }) => condition))];
  const right = rows.filter(({ boxes }) => boxes === "true");
  const bent = rows.filter(({ boxes }) => boxes === "bent");
  const words = SUMS.flatMap(({ name: line }) =>
    conditions.map((condition) => ({
      condition,
      line,
      ...wordsIn(
        right.filter((row) => row.line === line && row.condition === condition),
      ),
    })),
  );
  const atTheBench = right
    .filter(
      ({ line, condition }) => line === SUMS[2]?.name && condition === "clean",
    )
    .map(({ reading }) => reading);
  const { gates } = readJson<{ gates: Gate[] }>(
    "evals/src/harness/thresholds.json",
  );
  const categories = new Set(rows.map(({ category }) => category));
  return {
    pictures: new Set(rows.map(({ picture }) => picture)).size,
    gates: gated(
      gates.filter(
        ({ gate, category }) =>
          FAMILIES.includes(gate) && categories.has(category),
      ),
      atTheBench,
    ),
    wholePictures: figuresOf(atTheBench, "clean", "all", "picture AUROC"),
    parts: Object.fromEntries(
      SUMS.map(({ name: line }) => [
        line,
        Object.fromEntries(
          LEVELS.map((level) => [
            level,
            byPart(
              right
                .filter(
                  (row) =>
                    row.line === line && levelOf(row.condition) === level,
                )
                .flatMap(({ parts }) => parts),
            ),
          ]),
        ),
      ]),
    ),
    words,
    bent: SUMS.map(({ name: line }) => ({
      line,
      ...wordsIn(bent.filter((row) => row.line === line)),
    })),
    bar: barOf(words),
  };
};
export type Verdicts = ReturnType<typeof verdictsFrom>;
