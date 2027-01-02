import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { foldOf } from "./choose.ts";
import { figuresFrom, groupOf, ofSize, partsIn, signsIn } from "./figures.ts";
import type { Found, Look } from "./hits.ts";
import type { Inspected, OfAPart } from "./inspect.ts";
import type { Learned } from "./learned.ts";
import { barOf, byPart, wordsIn } from "./verdicts.ts";

const RUN = {
  what: "light",
  folds: Array.from({ length: 5 }, () => "light y"),
  all: "light y",
};
const own = { slope: 1, height: -5, limit: 3 };
const LEARNED: Learned = {
  folds: Array.from({ length: 5 }, () => own),
  all: own,
};
const entries = entriesOf("calibration").filter(
  ({ category }) => category === "cashew",
);
const looksWith = (
  foundIn: (bad: boolean, number: number, again: number) => Found,
  more: Partial<Look> = {},
): Look[] =>
  entries.flatMap((entry) =>
    [0, 1].map((again) => ({
      picture: entry.id,
      category: "cashew",
      condition: "clean",
      frame: 60 + again,
      at: 0,
      of: [0],
      fold: foldOf(entry.pair),
      shape: "plain",
      region: [0, 0, 10, 10],
      size: null,
      turned: false,
      turn: 0,
      found: {
        "light y": foundIn(
          entry.label === "anomaly",
          Number(entry.id.split("/").pop()),
          again,
        ),
      },
      ...more,
    })),
  );

describe("the figures of looks", () => {
  const clean = looksWith((bad, number, again) =>
    bad
      ? [0, 8, 1, 4]
      : [0, number > 462 ? 6.6 : 4, again === 0 && number > 462 ? 4 : 1, 3.5],
  );
  const figures = figuresFrom(
    "cashew",
    {
      clean,
      painted: looksWith((bad) => (bad ? [0, 8, 1, 4.5] : [0, 1, 1, null])),
      bent: [
        ...looksWith(() => [0, 9, 9], { of: [] }),
        ...looksWith(() => [0, 9, 1], { of: [0, 1] }),
      ],
      tries: looksWith(() => [0, 9, 4], { condition: "fingers over it" }),
      turns: looksWith(() => [0, 9, 4], { turn: 90 }),
    },
    RUN,
    LEARNED,
  );

  it("weigh how often a sure look is right", () => {
    expect(figures.sure["clean"]).toMatchObject({
      looks: 200,
      sure: 100,
      right: 100,
      share: 1,
    });
  });

  it("compare pictures without a defect by the part, the rare session by its numbers", () => {
    expect(figures.withoutADefect).toEqual({
      "defective pictures without their defect against normal ones": {
        auroc: 1,
        between: [1, 1],
        of: [50, 50],
      },
      "normal ones of the rare session against the others": {
        auroc: 1,
        between: [1, 1],
        of: [19, 31],
      },
    });
  });

  it("read the hole with the defect and alone", () => {
    const whole = { auroc: 1, between: [1, 1], of: [50, 50] };
    expect(figures.theHole?.withTheDefect).toEqual(whole);
    expect(figures.theHole?.alone).toEqual(whole);
    expect(figures.theHole?.claimed).toBeCloseTo((19 * 1.6 - 31) / 50, 10);
  });

  it("say how far paint over the defect moves the other cells", () => {
    expect(figures.painted).toMatchObject({
      looks: 100,
      moved: 0.5,
      most: 0.5,
      up: 100,
      auroc: 1,
    });
  });

  it("count what is strange, by what it was", () => {
    expect(figures.strange.good["clean"]).toEqual([19, 100]);
    expect(figures.strange.bad["clean"]).toEqual([0, 100]);
    expect(figures.strange.of).toEqual({
      "a box on nothing": [200, 200],
      "a box round two parts": [0, 200],
      "fingers over it": [200, 200],
    });
  });

  it("count the parts that are wrong in every look, and where the spread lies", () => {
    expect(figures.wrongInAll.map(([, of]) => of)).toEqual([17, 16, 11, 6]);
    expect(figures.wrongInAll.every(([wrong]) => wrong === 0)).toBe(true);
    expect(figures.goodWrongInAll).toEqual([19, 50]);
    expect(figures.between.good).toBe(1);
    expect(figures.hits.own.goodCalledBad).toEqual([19, 50]);
    expect(figures.turned?.["90"]?.goodCalledBad).toEqual([50, 50]);
  });

  it("put a defect's least side into its group", () => {
    expect([0.05, 0.051, 0.1, 0.2, 0.21, 1.4].map(groupOf)).toEqual([
      0, 1, 1, 2, 3, 3,
    ]);
  });
});

describe("the signs of the sums when nothing stops", () => {
  const entry = entriesOf("calibration").find(
    ({ category, label }) => category === "cashew" && label === "anomaly",
  );
  const normal = entriesOf("calibration").find(
    ({ category, label }) => category === "cashew" && label === "normal",
  );
  const looksAt = (
    picture: string,
    scores: readonly number[],
    middle = 0,
  ): Look[] =>
    scores.map((score, i) => ({
      picture,
      category: "cashew",
      condition: "clean",
      frame: 100 - 10 * i,
      at: 0,
      of: [0],
      fold: 0,
      shape: "plain",
      region: [0, 0, 10, 10],
      size: null,
      turned: false,
      turn: 0,
      found: { "light y": [0, score, middle, null] },
    }));
  const reader = {
    category: "cashew",
    run: RUN,
    learned: LEARNED,
    entries: [entry, normal].flatMap((one) => one ?? []),
  };
  const signs = (looks: readonly Look[]) => signsIn(partsIn(looks, reader));
  const backwards = (scores: readonly number[]) => [...scores].reverse();

  it("follow the same parts from the second look to the sixth, in their order, clipped", () => {
    const own = signs([
      ...looksAt(entry?.id ?? "", backwards([6, 3.6, 3.6, 3.6, 99, 99, 1])),
      ...looksAt(normal?.id ?? "", backwards([4, 4, 7, 7, 4, 4])),
    ]);
    expect(own.defective).toEqual({ parts: 1, right: [0, 0, 0, 0, 0] });
    expect(own.good).toEqual({ parts: 1, right: [1, 1, 0, 0, 1] });
    const late = signs(
      looksAt(entry?.id ?? "", backwards([4, 4, 5.9, 5.9, 7, 7])),
    );
    expect(late.defective).toEqual({ parts: 1, right: [0, 0, 0, 1, 1] });
  });

  it("leave out a part with five looks, and a strange look gives the sum nothing", () => {
    expect(
      signs(looksAt(entry?.id ?? "", [9, 9, 9, 9, 9])).defective.parts,
    ).toBe(0);
    expect(
      signs(looksAt(entry?.id ?? "", [9, 9, 9, 9, 9, 9], 4)).defective,
    ).toEqual({ parts: 1, right: [0, 0, 0, 0, 0] });
  });
});

describe("one truth, and no picture that nobody knows", () => {
  const capsules = entriesOf("calibration").filter(
    ({ category, label }) => category === "capsules" && label === "anomaly",
  );
  const lookAt = (picture: string, part: number): Look => ({
    picture,
    category: "capsules",
    condition: "clean",
    frame: 60,
    at: part,
    of: [part],
    fold: 0,
    shape: "square",
    region: [0, 0, 10, 10],
    size: null,
    turned: false,
    turn: 0,
    found: { "light y": [0, 6, 1, null] },
  });
  const looks = capsules.flatMap(({ id, parts }) =>
    parts.map((_, part) => lookAt(id, part)),
  );

  it("a part is defective when the manifest says so, and not when it lies nearest", () => {
    const { wrongInAll, goodWrongInAll } = figuresFrom(
      "capsules",
      { clean: looks },
      RUN,
      LEARNED,
    );
    expect(wrongInAll.reduce((sum, [, of]) => sum + of, 0)).toBe(46);
    expect(goodWrongInAll[1]).toBe(looks.length - 46);
    const marked = capsules.filter(({ defective }) => !defective.some(Boolean));
    expect(marked.map(({ id }) => id.split("/").pop())).toEqual([
      "040",
      "046",
      "063",
      "064",
    ]);
  });

  it("a picture that is not among those read stops the count", () => {
    expect(() =>
      figuresFrom(
        "capsules",
        { clean: [lookAt("capsules/anomaly/999", 0)] },
        RUN,
        LEARNED,
      ),
    ).toThrow("capsules/anomaly/999 is none of the pictures");
  });

  it("a size from which looks are missing stops it too", () => {
    const small = looks.map((look) => ({ ...look, size: 80 }));
    expect(ofSize(looks, small, 80)).toHaveLength(looks.length);
    expect(() => ofSize(looks, small.slice(1), 80)).toThrow("came back");
    expect(() => ofSize(looks, small, 160)).toThrow("0 came back");
  });
});

describe("the counts by part", () => {
  const part = (more: Partial<OfAPart>): OfAPart => ({
    bad: false,
    least: null,
    word: "HOLD",
    stood: null,
    strange: 0,
    ratios: [1, 1, 1],
    threeAgree: false,
    threeAgreeAndBad: false,
    ...more,
  });

  it("count only the parts whose sum reached a side, and what they were", () => {
    const found = byPart([
      part({ bad: true, least: 0.05, stood: "bad", ratios: [2, 2] }),
      part({ bad: true, least: 0.3, stood: "good", ratios: [1, 1, 1, 1] }),
      part({ stood: "good", ratios: Array.from({ length: 9 }, () => -1) }),
      part({ stood: "bad", threeAgree: true, threeAgreeAndBad: true }),
      part({ threeAgree: true }),
      part({ ratios: [1] }),
    ]);
    expect(found).toMatchObject({
      parts: 6,
      reached: [2, 4],
      calledBad: [1, 2],
      calledGood: [1, 2],
      defective: [1, 2],
      good: [1, 2],
      byLeast: [
        [1, 1],
        [0, 0],
        [0, 0],
        [0, 1],
      ],
      byLooks: [
        [1, 1],
        [0, 1],
        [0, 1],
        [0, 0],
        [0, 0],
        [1, 1],
      ],
      goodWithThreeAgreeing: [2, 3],
      goodWithThreeAgreeingAndBad: [1, 3],
    });
  });

  it("count words by what the part was, and why it was held", () => {
    const row = {
      reading: {
        parts: [
          { defective: true, word: "PASS", reason: null },
          { defective: true, word: "FAIL", reason: null },
          { defective: false, word: "FAIL", reason: null },
          { defective: false, word: "HOLD", reason: "not sure" },
        ],
      },
    } as unknown as Inspected;
    expect(wordsIn([row, row])).toEqual({
      bad: { passed: 2, failed: 2, held: 0 },
      good: { passed: 0, failed: 2, held: 2 },
      held: { "not sure": 2 },
    });
  });

  it("let a category say PASS only when its worst count is under the bar", () => {
    const one = (condition: string, passed: number, failed: number) => ({
      condition,
      line: "173 ms",
      bad: { passed, failed, held: 50 - passed - failed },
    });
    const good = barOf([one("clean", 1, 19), one("dim-mild", 0, 0)]);
    expect(good).toMatchObject({
      counts: 2,
      withNoVerdict: 1,
      over: 0,
      says: true,
      worst: { condition: "clean", passed: 1, said: 20, of: 50, share: 0.05 },
    });
    expect(barOf([one("clean", 2, 18)]).says).toBe(true);
    const bad = barOf([one("clean", 1, 19), one("dim-mild", 1, 4)]);
    expect(bad).toMatchObject({ over: 1, says: false });
    expect(bad.worst?.condition).toBe("dim-mild");
    expect(barOf([one("clean", 0, 0)]).says).toBe(false);
  });
});
