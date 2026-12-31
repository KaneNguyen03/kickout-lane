import { conditionName } from "@kickout-lane/core";
import { entriesOf, everyJob } from "../harness/choice.ts";
import { mean } from "../harness/statistics.ts";
import { readJson } from "../sequences/system.ts";
import { itemMarked, shownIn } from "./behind.ts";
import { rowsOf } from "./fit.ts";
import type { ConditionRow } from "./report.ts";

export const EVERY = [1, 4, 5, 6] as const;
export type Every = (typeof EVERY)[number];
const JUDGED_BY_ONE_FRAME = /^(?:motion|defocus)-/;

export const letters = () => {
  const { sequences } = readJson<{ sequences: readonly string[] }>(
    "data/quality-calibration.json",
  );
  return everyJob(entriesOf("calibration")).flatMap((job, i) =>
    JUDGED_BY_ONE_FRAME.test(conditionName(job.condition))
      ? [{ shown: shownIn(job), marks: sequences[i] ?? "" }]
      : [],
  );
};

export const rowsAtRates = (kept = letters()) => {
  const startingAt = (every: Every, start: number) =>
    rowsOf(
      kept.map(({ shown, marks }) =>
        itemMarked(
          {
            ...shown,
            wholeIn: shown.wholeIn.map((places) =>
              places.filter((place) => place % every === start),
            ),
          },
          marks,
        ),
      ),
    );
  return new Map(
    EVERY.map((every) => [
      every,
      Array.from({ length: every }, (_, start) => startingAt(every, start)),
    ]),
  );
};

export const overAllStarts = (
  rows: ReturnType<typeof rowsAtRates>,
  every: Every,
  condition: string,
  figure: (row: ConditionRow) => number | null | undefined,
) =>
  mean(
    (rows.get(every) ?? []).map((own) => {
      const row = own.find((item) => item.condition === condition);
      return (row && figure(row)) ?? NaN;
    }),
  );
