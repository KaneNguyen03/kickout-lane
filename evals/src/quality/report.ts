import {
  MEASURES,
  QUALITY_WORDS,
  SURE,
  conditionName,
  planPose,
  type QualityLimits,
  type QualityWord,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { nearestRank, paired, wilson } from "../harness/statistics.ts";
import { planFor } from "../sequences/make.ts";
import { RIGHT_WORDS } from "./otherwise.ts";
import { numbersFrom, type Read } from "./readings.ts";
import { judged, type Judged, type Seen } from "./rule.ts";

export const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;

const digits = (value: number | null, count = 3) =>
  value === null || !Number.isFinite(value)
    ? null
    : Number(value.toPrecision(count));
const share = (held: number, of: number) =>
  of === 0 ? null : digits(held / of, 4);

export const spreads = (seen: readonly Seen[], condition = "clean") =>
  QUALITY_WORDS.flatMap((word) => {
    const measure = MEASURES[word];
    return measure
      ? [
          {
            word,
            measure: measure.name,
            ...Object.fromEntries(
              CATEGORIES.map((category) => {
                const values = seen
                  .filter(
                    (item) =>
                      item.condition === condition &&
                      item.category === category,
                  )
                  .flatMap(({ numbers }) => numbers.map(measure.of))
                  .filter((value) => value !== null);
                return [
                  category,
                  [0.05, 0.5, 0.95].map((rank) =>
                    digits(nearestRank(values, rank)),
                  ),
                ];
              }),
            ),
          },
        ]
      : [];
  });

export type Item = {
  readonly seen: Omit<Seen, "numbers">;
  readonly judged: Judged;
};

const labelsApart = (items: readonly Item[]) => {
  const held = (label: Seen["label"]) => {
    const own = items.filter(({ seen }) => seen.label === label);
    return share(own.filter((item) => !item.judged.covered).length, own.length);
  };
  const pairs = new Map<string, Partial<Record<Seen["label"], boolean>>>();
  for (const { seen, judged: result } of items) {
    const both = pairs.get(seen.pair) ?? {};
    pairs.set(seen.pair, { [seen.label]: !result.covered, ...both });
  }
  const whole = [...pairs.values()].filter(
    ({ normal, anomaly }) => normal !== undefined && anomaly !== undefined,
  );
  const only = (first: "normal" | "anomaly", second: "normal" | "anomaly") =>
    whole.filter((pair) => pair[first] && !pair[second]).length;
  const { value, low, high } = paired(
    only("anomaly", "normal"),
    only("normal", "anomaly"),
    whole.length,
  );
  return {
    normal: held("normal"),
    anomaly: held("anomaly"),
    pairs: whole.length,
    difference: [value, low, high].map((item) => digits(item)),
  };
};

export const wordsIn = (items: readonly Item[]) => {
  const words = items.flatMap(({ judged: { covered, word } }) =>
    covered ? [] : [word ?? "no word"],
  );
  return Object.fromEntries(
    [...new Set(words)]
      .sort()
      .map((word) => [word, words.filter((other) => other === word).length]),
  );
};

export const conditionRow = (
  condition: string,
  items: readonly Item[],
  right: readonly QualityWord[] = RIGHT_WORDS[condition.split("-")[0] ?? ""] ??
    [],
) => {
  const covered = items.filter((item) => item.judged.covered).length;
  const held = items.filter((item) => !item.judged.covered);
  const fitting = held.filter(({ judged: { word } }) =>
    right.some((other) => other === word),
  ).length;
  return {
    condition,
    of: items.length,
    coverage: share(covered, items.length),
    interval: wilson(covered, items.length).map((value) => digits(value)),
    by: Object.fromEntries(
      CATEGORIES.map((category) => {
        const own = items.filter((item) => item.seen.category === category);
        return [
          category,
          share(own.filter((item) => item.judged.covered).length, own.length),
        ];
      }),
    ),
    held: held.length,
    withoutAWordOnGlare: share(
      items.filter((item) => item.judged.notKnown.includes("too much glare"))
        .length,
      covered,
    ),
    rightWord: right.length === 0 ? null : share(fitting, held.length),
    words: wordsIn(items),
    labels: labelsApart(items),
  };
};
export const itemsOf = (seen: readonly Seen[], limits: QualityLimits): Item[] =>
  seen.map((item) => ({ seen: item, judged: judged(item, limits) }));

export type ConditionRow = ReturnType<typeof conditionRow>;

export const grouped = <T>(
  items: readonly T[],
  keyOf: (item: T) => string,
): Map<string, T[]> => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) {
      group.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
};

const WRONG_BY = 8;

export const slowShifts = (
  pairs: readonly { readonly job: Job; readonly read: Pick<Read, "slow"> }[],
) => {
  const rows = pairs.flatMap(({ job, read: { slow } }) => {
    if (conditionName(job.condition) !== "clean") {
      return [];
    }
    const plan = planFor(job.entry, job.condition);
    return slow.numbers.flatMap((row, i) => {
      const { dx, dy, sure } = numbersFrom(row);
      const [before, frame] = [slow.frames[i - 1], slow.frames[i]];
      if (
        before === undefined ||
        frame === undefined ||
        dx === null ||
        dy === null ||
        sure === null
      ) {
        return [];
      }
      const [from, to] = [planPose(plan, before), planPose(plan, frame)];
      const [across, down] = [to.x - from.x, to.y - from.y];
      return [
        {
          category: job.entry.category,
          moved: Math.abs(across),
          wrong: Math.hypot(across - dx, down - dy) > WRONG_BY,
          sure: sure >= SURE,
        },
      ];
    });
  });
  return CATEGORIES.map((category) => {
    const own = rows.filter((row) => row.category === category);
    const known = own.filter(({ sure }) => sure);
    return {
      category,
      shifts: own.length,
      movedMedian: digits(
        nearestRank(
          own.map(({ moved }) => moved),
          0.5,
        ),
      ),
      notKnown: share(own.length - known.length, own.length),
      wrongThoughSure: share(
        known.filter(({ wrong }) => wrong).length,
        known.length,
      ),
    };
  });
};
