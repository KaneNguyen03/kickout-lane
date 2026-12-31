import type { QualityWord } from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { sha256 } from "../sequences/system.ts";
import { OTHER_FAULTS, RIGHT_WORDS, WITHOUT_BELT } from "./otherwise.ts";
import type { Read } from "./readings.ts";
import {
  conditionRow,
  grouped,
  itemsOf,
  slowShifts,
  spreads,
  type Item,
} from "./report.ts";
import {
  FOLDS,
  OWN,
  fitted,
  inFolds,
  meetsItsSides,
  type Seen,
} from "./rule.ts";

export type Sequence = {
  readonly job: Job;
  readonly read: Pick<Read, "slow">;
  readonly seen: Seen;
  readonly slowly: Seen;
};

const rightFor = (name: string): readonly QualityWord[] =>
  OTHER_FAULTS.find((fault) => fault.name === name)?.right ??
  RIGHT_WORDS[name.replace(WITHOUT_BELT, "").split("-")[0] ?? ""] ??
  [];

export const rowsOf = (items: readonly Item[]) =>
  [...grouped(items, ({ seen }) => seen.condition)].map(([condition, own]) =>
    conditionRow(condition, own),
  );

const movementNotKnown = (items: readonly Item[]) =>
  Object.fromEntries(
    [...grouped(items, ({ seen }) => seen.condition)].map(
      ([condition, own]) => {
        const covered = own.filter(({ judged }) => judged.covered);
        const blind = covered.filter(({ judged }) =>
          judged.notKnown.includes("moving"),
        );
        return [
          condition,
          covered.length === 0
            ? null
            : Number((blind.length / covered.length).toPrecision(4)),
        ];
      },
    ),
  );

const foldOf = ({ job }: Sequence) =>
  parseInt(sha256(`kickout-lane-folds-1:${job.entry.pair}`).slice(0, 8), 16) %
  FOLDS;

export const reported = (
  calibration: readonly Sequence[],
  otherwise: ReadonlyMap<string, readonly Seen[]>,
) => {
  const seen = calibration.map((item) => item.seen);
  const { alone, limits, loosened, gaveWay } = fitted(seen);
  const items = itemsOf(seen, limits);
  const slowly = itemsOf(
    calibration.map((item) => item.slowly),
    limits,
  );
  const conditions = rowsOf(items);
  const folds = inFolds(calibration, foldOf);
  const leftOut = rowsOf(folds.flatMap(({ left }) => left));
  const kinds = Object.values(OWN).flat();
  const meets = (rows: typeof conditions, kind: string) =>
    meetsItsSides(
      (condition) =>
        rows.find((row) => row.condition === condition)?.coverage ?? NaN,
      kind,
    );
  return {
    alone,
    limits,
    loosened,
    gaveWay,
    spreads: spreads(seen),
    conditions,
    folds: folds.map(({ limits: own, left }) => ({
      limits: own,
      sequences: left.length,
      coverage: Object.fromEntries(
        rowsOf(left).map(({ condition, coverage }) => [condition, coverage]),
      ),
    })),
    leftOut,
    kinds: kinds.map((kind) => ({
      kind,
      onItself: meets(conditions, kind),
      leftOut: meets(leftOut, kind),
    })),
    atThePhonesRate: rowsOf(slowly),
    movementNotKnown: {
      atEveryFrame: movementNotKnown(items),
      atThePhonesRate: movementNotKnown(slowly),
    },
    otherwise: [...otherwise].map(([name, items]) =>
      conditionRow(name, itemsOf(items, limits), rightFor(name)),
    ),
    shifts: slowShifts(calibration),
  };
};
