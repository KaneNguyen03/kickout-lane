import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { foldOf } from "./choose.ts";
import { foldFor } from "./crops.ts";
import type { Look } from "./hits.ts";
import {
  aurocOf,
  kindOf,
  learnedFrom,
  limitFrom,
  rightOfTheSure,
  samplesOf,
  taughtBy,
  toldOf,
} from "./learned.ts";

const look = (more: Partial<Look>): Look => ({
  picture: "drawn",
  category: "candle",
  condition: "clean",
  frame: 0,
  at: 0,
  of: [0],
  fold: 0,
  shape: "plain",
  region: [100, 200, 280, 140],
  size: null,
  turned: false,
  turn: 0,
  found: {},
  ...more,
});
const entries = (category: string, label: string) =>
  entriesOf("calibration").filter(
    (entry) => entry.category === category && entry.label === label,
  );
const RUN = { what: "light", folds: ["a", "b", "a", "a", "a"], all: "a" };

describe("what the ratio learns from", () => {
  it("is for candles the bad parts beside the good ones of the same photograph, and no other photograph", () => {
    const [bad] = entries("candle", "anomaly");
    const [good] = entries("candle", "normal");
    const looks = [
      ...(bad?.defective ?? []).map((_, part) =>
        look({
          picture: bad?.id ?? "",
          of: [part],
          found: { a: [0, part + 1, 0, 9] },
        }),
      ),
      look({ picture: bad?.id ?? "", of: [0, 1], found: { a: [0, 7] } }),
      look({ picture: bad?.id ?? "", of: [], found: { a: [0, 7] } }),
      look({ picture: good?.id ?? "", found: { a: [0, 7] } }),
    ];
    const samples = samplesOf(looks, "candle", () => "a");
    expect(samples.map(({ isBad }) => isBad)).toEqual(bad?.defective);
    expect(samples.map(({ score }) => score)).toEqual(
      bad?.defective.map((_, part) => part + 1),
    );
  });

  it("is for cashews the same look with the defect's cells left out", () => {
    const [bad] = entries("cashew", "anomaly");
    const samples = samplesOf(
      [look({ picture: bad?.id ?? "", found: { a: [0, 8, 1, 3] } })],
      "cashew",
      () => "a",
    );
    expect(samples.map(({ isBad, score }) => [isBad, score])).toEqual([
      [true, 8],
      [false, 3],
    ]);
  });
});

describe("what a fold learns", () => {
  const pictures = entries("cashew", "anomaly");
  const looks = pictures.map(({ id, pair }, i) =>
    look({
      picture: id,
      category: "cashew",
      fold: foldOf(pair),
      found: {
        a: [0, 10 + (i % 7), 1, 7 + (i % 5)],
        b: [0, 20 + (i % 7), 1, 17 + (i % 5)],
      },
    }),
  );
  const heldOut = Array.from({ length: 400 }, (_, i) =>
    look({
      fold: null,
      found: Object.fromEntries(
        ["a", "b"].flatMap((name) => [
          [name, [0, 0, i]],
          ...[0, 1, 2, 3, 4].map((fold) => [
            `${name} without ${fold}`,
            [0, 0, i + 1000 * (fold + 1)],
          ]),
        ]),
      ),
    }),
  );
  const learned = learnedFrom("cashew", looks, heldOut, RUN);

  it("comes from the four others, by the setting it took, with its own limit", () => {
    expect(learned.folds).toHaveLength(5);
    const [first, second] = learned.folds;
    expect(-(first?.height ?? 0) / (first?.slope ?? 1)).toBeLessThan(15);
    expect(-(second?.height ?? 0) / (second?.slope ?? 1)).toBeGreaterThan(17);
    expect(learned.folds.map(({ limit }) => limit)).toEqual([
      1397, 2397, 3397, 4397, 5397,
    ]);
    expect(learned.all.limit).toBe(397);
    const without = learnedFrom(
      "cashew",
      looks.filter(({ fold }) => fold !== 2),
      heldOut,
      RUN,
    );
    expect(without.folds[2]).toEqual(learned.folds[2]);
    expect(without.folds[3]).not.toEqual(learned.folds[3]);
  });

  it("is what a look of that fold is told by, and the place lies in the part", () => {
    const own = look({
      fold: 1,
      found: { a: [0, 1, 0], b: [28 * 14 + 14, 30, 5] },
    });
    const told = toldOf(own, [100, 200, 280, 140], RUN, learned);
    const second = learned.folds[1] ?? learned.all;
    expect(told.ratio).toBeCloseTo(second.slope * 30 + second.height, 10);
    expect(told.point[0]).toBeCloseTo(100 + (14.5 / 28) * 280, 10);
    expect(told.said).toEqual({
      ratio: told.ratio,
      defectInPart: [14.5 / 28 - 0.15, 14.5 / 28 - 0.15, 0.3, 0.3].map(
        (value) => expect.closeTo(value, 10) as number,
      ),
    });
    const strange = look({ fold: 1, found: { b: [0, 30, 2398] } });
    expect(toldOf(strange, [0, 0, 1, 1], RUN, learned).said).toBe(
      "not a known part",
    );
    expect(() => toldOf(look({}), [0, 0, 1, 1], RUN, learned)).toThrow(
      "was not read by a",
    );
  });
});

describe("what is counted of looks", () => {
  it("throws out one in two hundred", () => {
    expect(limitFrom(Array.from({ length: 1000 }, (_, i) => i))).toBe(994);
    expect(() => limitFrom([])).toThrow("held out");
  });

  it("weighs good and bad alike among the looks that are sure", () => {
    const sample = (picture: string, isBad: boolean, ratio: number) => ({
      picture,
      condition: "clean",
      isBad,
      ratio,
      score: 0,
    });
    const own = rightOfTheSure([
      sample("a", true, 2),
      sample("a", false, 2),
      sample("a", false, -2),
      sample("a", false, -2),
      sample("a", false, 0.5),
    ]);
    expect(own).toMatchObject({ looks: 5, sure: 4, right: 3 });
    expect(own.share).toBeCloseTo((0.5 + 2 / 8) / (0.5 + 3 / 8), 10);
    expect(rightOfTheSure([sample("a", true, 0)]).share).toBeNull();
  });

  it("ranks by pairs, and a draw is half", () => {
    expect(aurocOf([3, 2], [1, 2])).toBe((1 + 1 + 1 + 0.5) / 4);
    expect(aurocOf([1], [2])).toBe(0);
    expect(aurocOf([], [2])).toBeNull();
  });
});

describe("a picture of another set", () => {
  const [test] = entriesOf("test");
  const [own] = entries("candle", "anomaly");

  it("has no fold, and is told by what is frozen", () => {
    expect(test && foldFor(test)).toBeNull();
    expect(own && foldFor(own)).toBe(foldOf(own?.pair ?? ""));
    const fitted = (slope: number) => ({ slope, height: 0, limit: 99 });
    const learned = {
      folds: [1, 2, 3, 4, 5].map(fitted),
      all: fitted(10),
    };
    const at = (fold: number | null) =>
      toldOf(
        look({ fold, found: { a: [0, 1, 0], b: [0, 1, 0] } }),
        [0, 0, 1, 1],
        RUN,
        learned,
      ).ratio;
    expect(at(1)).toBe(2);
    expect(at(null)).toBe(10);
  });

  it("stops the count when it is not among those that are read", () => {
    const stranger = look({ picture: test?.id ?? "", found: { a: [0, 1] } });
    const count = (from?: Parameters<typeof samplesOf>[3]) =>
      samplesOf([stranger], "candle", () => "a", from);
    expect(() => count()).toThrow("is none of the pictures that are read");
    expect(() => count(test ? [test] : [])).not.toThrow();
  });
});

describe("the files that teach the ratio", () => {
  it("are the 17 conditions and the held-out fifth, by name", () => {
    expect(kindOf("a/b/dim-mild-candle-0-1.json", "candle")).toBe("dim-mild");
    expect(kindOf("held-candle-0-1.json", "candle")).toBe("held");
    for (const name of ["bent", "sizes", "turns", "painted", "dim-severe"]) {
      expect(() => kindOf(`x/${name}-candle-0-1.json`, "candle")).toThrow(
        "does not learn from",
      );
    }
    expect(() => kindOf("x/clean-cashew-0-1.json", "candle")).toThrow();
  });

  it("hold no look that is turned, made smaller, of another condition or without its fold", () => {
    expect(taughtBy("clean", [look({})])).toHaveLength(1);
    for (const other of [
      look({ turn: 90 }),
      look({ size: 80 }),
      look({ condition: "dim-mild" }),
      look({ fold: null }),
    ]) {
      expect(() => taughtBy("clean", [look({}), other])).toThrow("is turned");
    }
    expect(taughtBy("held", [look({ size: 80, fold: null })])).toHaveLength(1);
    expect(() => taughtBy("held", [look({ fold: 1 })])).toThrow();
  });
});
