import type { HoldReason } from "@kickout-lane/core";
import { HOLD_REASONS } from "../harness/types.ts";
import { bootstrap, nearestRank } from "../harness/statistics.ts";
import { grouped } from "../quality/report.ts";
import type { Judged } from "./judge.ts";
import type { Truth } from "./scorers.ts";

const COUNTED = [
  "pictures",
  "covered",
  "wrongPictures",
  "early",
  "parts",
  "passed",
  "failed",
  "passedThoughBad",
  "failedThoughGood",
  "numbers",
  "numbersPassed",
  "numbersFailed",
  "untrueOfAPart",
  "failedOnNothing",
  "passedOnNothing",
  "revised",
] as const;
export type Counts = Readonly<Record<(typeof COUNTED)[number], number>>;
export type Held = Partial<Record<HoldReason, number>>;
export type One = {
  readonly pair: string;
  readonly counts: Counts;
  readonly held: Held;
  readonly time: number | null;
};
export type Between = readonly [low: number, high: number] | null;
export type Row<Where> = {
  readonly where: Where;
  readonly counts: Counts;
  readonly held: Held;
  readonly time: {
    readonly p50: number | null;
    readonly p95: number | null;
  };
  readonly between: {
    readonly wrong: Between;
    readonly withAVerdict: Between;
    readonly covered: Between;
  };
};

export const countsOf = (
  { reading, numbers }: Judged,
  { defective }: Truth,
  pair: string,
): One => {
  const partsSaid = (word: string, bad?: boolean) =>
    reading.parts.filter(
      (part, i) =>
        part.word === word && (bad === undefined || defective[i] === bad),
    ).length;
  const said = (word: string) =>
    numbers.filter((one) => one.said.verdict === word);
  const isUntrue = ({
    said: { verdict },
    lookedAt,
  }: (typeof numbers)[number]) =>
    verdict !== "HOLD" &&
    lookedAt
      .flat()
      .some((part) => (defective[part] === true) !== (verdict === "FAIL"));
  const covered = reading.verdict !== "HOLD" && reading.onAPart;
  const wrong =
    (reading.verdict === "PASS" && reading.label === "anomaly") ||
    (reading.verdict === "FAIL" &&
      (reading.label === "normal" || !reading.onAPart));
  const held: Held = {};
  for (const { said: word } of numbers) {
    if (word.verdict === "HOLD") {
      held[word.reason] = (held[word.reason] ?? 0) + 1;
    }
  }
  return {
    pair,
    held,
    time: reading.time,
    counts: {
      pictures: 1,
      covered: covered ? 1 : 0,
      wrongPictures: wrong ? 1 : 0,
      early: reading.early > 0 ? 1 : 0,
      parts: reading.parts.length,
      passed: partsSaid("PASS"),
      failed: partsSaid("FAIL"),
      passedThoughBad: partsSaid("PASS", true),
      failedThoughGood: partsSaid("FAIL", false),
      numbers: numbers.length,
      numbersPassed: said("PASS").length,
      numbersFailed: said("FAIL").length,
      untrueOfAPart: numbers.filter(isUntrue).length,
      failedOnNothing: said("FAIL").filter((one) => one.mostlyOnNothing).length,
      passedOnNothing: said("PASS").filter((one) => one.mostlyOnNothing).length,
      revised: numbers.reduce((sum, { revised }) => sum + revised, 0),
    },
  };
};

const added = (all: readonly Counts[]) =>
  Object.fromEntries(
    COUNTED.map((name) => [
      name,
      all.reduce((sum, counts) => sum + counts[name], 0),
    ]),
  ) as Counts;

export const wrongIn = ({ passedThoughBad, failedThoughGood }: Counts) =>
  passedThoughBad + failedThoughGood;
export const verdictsIn = ({ passed, failed }: Counts) => passed + failed;

export const rowOf = <Where>(where: Where, all: readonly One[]): Row<Where> => {
  const pairs = [...grouped(all, ({ pair }) => pair).values()].map((own) =>
    added(own.map(({ counts }) => counts)),
  );
  const between = (
    held: (counts: Counts) => number,
    of: (counts: Counts) => number,
  ) =>
    bootstrap(pairs, (drawn) => {
      const counts = added(drawn);
      return of(counts) > 0 ? held(counts) / of(counts) : null;
    });
  const times = all.flatMap(({ time }) => (time === null ? [] : [time]));
  const held: Held = {};
  for (const reason of HOLD_REASONS) {
    const count = all.reduce((sum, one) => sum + (one.held[reason] ?? 0), 0);
    if (count > 0) {
      held[reason] = count;
    }
  }
  return {
    where,
    counts: added(pairs),
    held,
    time: { p50: nearestRank(times, 0.5), p95: nearestRank(times, 0.95) },
    between: {
      wrong: between(wrongIn, verdictsIn),
      withAVerdict: between(verdictsIn, ({ parts }) => parts),
      covered: between(
        ({ covered }) => covered,
        ({ pictures }) => pictures,
      ),
    },
  };
};
