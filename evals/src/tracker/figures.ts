import { conditionName, streamOf } from "@kickout-lane/core";
import { nearestRank } from "../harness/statistics.ts";
import { CATEGORIES, grouped } from "../quality/report.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { beltOf, type Kind } from "./boxes.ts";
import { trackerFor, type Candidate } from "./candidates.ts";
import { countsOf, followed, type Counts } from "./count.ts";
import { looksIn, truthOf, type Looks, type Way } from "./looks.ts";
import { jobsHere, type PictureOf } from "./shifts.ts";
import { PLAYED, RATES, type Schedule } from "./worked.ts";

export const DRAWS = 2000;
const KINDS: readonly Kind[] = ["true", "bent"];

export type Beside = Readonly<
  Record<"chosen" | "centre" | "still", Candidate>
> & {
  readonly "the other middle"?: Candidate;
};
type Belts = {
  readonly condition: string;
  readonly category: string;
  readonly boxes: Kind;
};
export type NumbersOf = Belts & {
  readonly rate: string;
  readonly tracker: keyof Beside;
};
export type LooksOf = Belts & {
  readonly at: string;
  readonly crops: number;
  readonly numbers: "the true ones" | "the tracker's";
  readonly who: string;
};
type One<Where, Of> = {
  readonly where: Where;
  readonly pair: string;
  readonly counts: Of;
};
export type Between = readonly [low: number, high: number];
export type Row<Where, Of> = {
  readonly where: Where;
  readonly pictures: number;
  readonly pairs: number;
  readonly counts: Of;
  readonly between: Readonly<Record<string, Between>>;
};
export type Report = {
  readonly numbers: readonly Row<NumbersOf, Counts>[];
  readonly looks: readonly Row<LooksOf, Looks>[];
};

const added = <T extends Readonly<Record<string, number>>>(
  all: readonly T[],
): T => {
  const [first] = all;
  if (!first) {
    throw new Error("nothing to add up");
  }
  return Object.fromEntries(
    Object.keys(first).map((name) => [
      name,
      all.reduce((sum, one) => sum + (one[name] ?? 0), 0),
    ]),
  ) as T;
};

const betweenBy = <Where, T extends { readonly parts: number }>(
  own: readonly One<Where, T>[],
  figure: (counts: T) => number,
): Between => {
  const pairs = [...grouped(own, ({ pair }) => pair).values()].map((pair) => ({
    held: pair.reduce((sum, { counts }) => sum + figure(counts), 0),
    parts: pair.reduce((sum, { counts }) => sum + counts.parts, 0),
  }));
  const random = streamOf("kickout-lane-tracker-draws-1");
  const drawn = Array.from({ length: DRAWS }, () => {
    let held = 0;
    let parts = 0;
    for (let i = 0; i < pairs.length; i += 1) {
      const pair = pairs[random.integer(pairs.length)];
      held += pair?.held ?? 0;
      parts += pair?.parts ?? 0;
    }
    return parts > 0 ? held / parts : 0;
  });
  return [nearestRank(drawn, 0.025) ?? NaN, nearestRank(drawn, 0.975) ?? NaN];
};

type Plain = { readonly name: string; readonly way: Way };
const RULE: Plain = {
  name: "by the rule",
  way: { who: "by the rule", crops: 1 },
};
const FAIR: Plain = {
  name: "fair turns",
  way: { who: "fair turns", crops: 1 },
};
const NARROW: Plain = {
  name: "by the rule, narrow parts too",
  way: { ...RULE.way, narrowest: 0 },
};
const MOVED: Plain = {
  name: "by the rule, a look only after a quarter of the width",
  way: { ...RULE.way, afterAQuarter: true },
};
const [CAMERA = PLAYED.laptop] = RATES;
const LINES: readonly {
  readonly at: Schedule;
  readonly crops: number;
  readonly ways: readonly Plain[];
}[] = [
  { at: CAMERA, crops: 1, ways: [RULE, FAIR, MOVED] },
  { at: CAMERA, crops: 2, ways: [RULE, FAIR, MOVED] },
  { at: PLAYED.laptop, crops: 2, ways: [RULE, FAIR, NARROW, MOVED] },
  { at: PLAYED.phone, crops: 1, ways: [RULE, FAIR, NARROW, MOVED] },
  { at: PLAYED.phoneWithTwo, crops: 2, ways: [RULE, FAIR] },
  { at: PLAYED.asThePlanCounted, crops: 1, ways: [RULE, FAIR, NARROW] },
];
const LOOKED_AT = ["clean", "drops-severe"];
const NUMBERED_AT = [...RATES, PLAYED.phone, PLAYED.phoneWithTwo];

const summed = <
  Where extends { readonly category: string },
  T extends Counts | Looks,
>(
  all: readonly One<Where, T>[],
  figures: Readonly<Record<string, (counts: T) => number>>,
): readonly Row<Where, T>[] =>
  [...grouped(all, ({ where }) => JSON.stringify(where)).values()]
    .flatMap((own) => {
      const [first] = own;
      return first
        ? [
            {
              where: first.where,
              pictures: own.length,
              pairs: new Set(own.map(({ pair }) => pair)).size,
              counts: added(own.map(({ counts }) => counts)),
              between: Object.fromEntries(
                Object.entries(figures).map(([name, figure]) => [
                  name,
                  betweenBy(own, figure),
                ]),
              ),
            },
          ]
        : [];
    })
    .sort(
      ({ where: a }, { where: b }) =>
        CATEGORIES.findIndex((name) => name === a.category) -
        CATEGORIES.findIndex((name) => name === b.category),
    );

export const reportOn = async (
  entries: readonly Entry[],
  beside: Beside,
  pictureOf: PictureOf,
): Promise<Report> => {
  const numbers: One<NumbersOf, Counts>[] = [];
  const looks: One<LooksOf, Looks>[] = [];
  for (const job of jobsHere(entries)) {
    const condition = conditionName(job.condition);
    const { category, pair } = job.entry;
    for (const boxes of KINDS) {
      const belt = beltOf(job, boxes);
      const own = { condition, category, boxes };
      for (const { name: rate, worked } of NUMBERED_AT) {
        const frames = await worked(belt.plan);
        for (const [name, candidate] of Object.entries(beside)) {
          const tracker = name as keyof Beside;
          numbers.push({
            where: { ...own, rate, tracker },
            pair,
            counts: countsOf(
              belt,
              followed(
                belt,
                frames,
                trackerFor(candidate),
                pictureOf(job, rate),
              ),
            ),
          });
        }
      }
      if (!LOOKED_AT.includes(condition)) {
        continue;
      }
      for (const { at, crops, ways } of LINES) {
        const frames = await at.worked(belt.plan);
        for (const { name: who, way } of ways) {
          for (const whose of ["the true ones", "the tracker's"] as const) {
            const tracker =
              whose === "the true ones"
                ? truthOf(belt)
                : trackerFor(beside.chosen);
            looks.push({
              where: { ...own, at: at.name, crops, numbers: whose, who },
              pair,
              counts: looksIn(belt, frames, tracker, pictureOf(job, at.name), {
                ...way,
                crops,
              }),
            });
          }
        }
      }
    }
  }
  return {
    numbers: summed(numbers, {
      kept: ({ kept }) => kept,
      shared: ({ shared }) => shared,
    }),
    looks: summed(looks, { enough: ({ enough }) => enough }),
  };
};
