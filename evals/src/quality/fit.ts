import {
  QUALITY_WORDS,
  type QualityLimits,
  type QualityWord,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import {
  OTHER_FAULTS,
  OTHER_NAMES,
  RIGHT_WORDS,
  WITHOUT_BELT,
} from "./otherwise.ts";
import type { Read } from "./readings.ts";
import { conditionRow, grouped, slowShifts, spreads } from "./report.ts";
import { chosenFor, judged, together, type Alone, type Seen } from "./rule.ts";

const LEAST_AFTER_RESIZE = 0.5;
const RESIZED = OTHER_NAMES.filter((name) => name.startsWith("compressed at"));

const only = (word: QualityWord, { measure, limit }: Alone): QualityLimits =>
  ({
    ...Object.fromEntries(QUALITY_WORDS.map((other) => [other, null])),
    [word]: { measure, limit },
  }) as QualityLimits;

const heldWith = (
  seen: readonly Seen[],
  word: QualityWord,
  limits: QualityLimits,
) =>
  seen.filter((item) => {
    const { covered, word: said } = judged(item, limits);
    return !covered && said === word;
  }).length / seen.length;

const rightFor = (name: string): readonly QualityWord[] =>
  OTHER_FAULTS.find((fault) => fault.name === name)?.right ??
  RIGHT_WORDS[name.replace(WITHOUT_BELT, "").split("-")[0] ?? ""] ??
  [];

export const fitted = (
  calibration: readonly {
    readonly job: Job;
    readonly read: Read;
    readonly seen: Seen;
  }[],
  otherwise: ReadonlyMap<string, readonly Seen[]>,
) => {
  const seen = calibration.map((item) => item.seen);
  const survives = (candidate: Alone) =>
    RESIZED.every(
      (name) =>
        heldWith(
          otherwise.get(name) ?? [],
          "too compressed",
          only("too compressed", candidate),
        ) >= LEAST_AFTER_RESIZE,
    );
  const alone = QUALITY_WORDS.map((word) => {
    const { tried, taken } = chosenFor(
      seen,
      word,
      word === "too compressed" ? survives : undefined,
    );
    return {
      word,
      tried: tried.map((candidate) => ({
        ...candidate,
        ...(word === "too compressed"
          ? { survivesResizing: survives(candidate) }
          : {}),
      })),
      taken: taken?.measure ?? null,
      separated: taken?.fits ?? false,
    };
  });
  const start = Object.fromEntries(
    alone.map(({ word, taken, tried }) => {
      const found = tried.find(({ measure }) => measure === taken);
      return [
        word,
        found ? { measure: found.measure, limit: found.limit } : null,
      ];
    }),
  ) as QualityLimits;
  const joined = together(seen, start);
  const byCondition = grouped(seen, ({ condition }) => condition);
  return {
    alone,
    start,
    ...joined,
    spreads: spreads(seen),
    conditions: [...byCondition].map(([condition, items]) =>
      conditionRow(condition, items, joined.limits),
    ),
    otherwise: [...otherwise].map(([name, items]) =>
      conditionRow(name, items, joined.limits, rightFor(name)),
    ),
    slow: slowShifts(calibration),
  };
};
