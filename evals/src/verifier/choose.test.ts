import { describe, expect, it } from "vitest";
import {
  FOLDS,
  SMALLEST_FIRST,
  choiceOf,
  chosenOn,
  errorOfDifference,
  foldOf,
  numberOf,
  smallestOf,
  type Read,
} from "./choose.ts";

const pictures = (hits: readonly boolean[], within: number | null = null) =>
  hits.map((hit, i) => ({ pair: `pair ${i}`, hit, within }));
const first = (count: number) =>
  Array.from({ length: 50 }, (_, i) => i < count);
const readWith = (hits: Readonly<Record<string, number>>, rest = 10): Read =>
  new Map(
    SMALLEST_FIRST.map((name) => [name, pictures(first(hits[name] ?? rest))]),
  );
const every = () => true;

describe("the choice of a setting", () => {
  it("has twelve, the smallest first", () => {
    expect(SMALLEST_FIRST).toHaveLength(12);
    expect(smallestOf(["c14-box", "b14-square", "b28-box"])).toBe("b14-square");
  });

  it("looks at hits alone, or at hits and the photograph alike", () => {
    expect(numberOf(pictures([true, true, false, false]))).toBe(0.5);
    expect(numberOf(pictures([true, true, false, false], 0.9))).toBeCloseTo(
      0.7,
      12,
    );
  });

  it("takes the best when it is clearly the best", () => {
    expect(chosenOn(readWith({ "c14-square": 35 }), every)).toEqual({
      best: "c14-square",
      taken: "c14-square",
    });
  });

  it("takes the smallest whose loss is under one standard error, and no smaller one", () => {
    const close = pictures(
      Array.from({ length: 50 }, (_, i) => i < 20 || (i >= 30 && i < 39)),
    );
    const read: Read = new Map(
      SMALLEST_FIRST.map((name) => [
        name,
        name === "c14-box"
          ? pictures(first(30))
          : name === "b14-box"
            ? close
            : pictures(first(20)),
      ]),
    );
    const error = errorOfDifference(pictures(first(30)), close);
    expect(error).toBeCloseTo(Math.sqrt(19 / 50 / 50), 2);
    expect(chosenOn(read, every)).toEqual({
      best: "c14-box",
      taken: "b14-box",
    });
  });

  it("knows the error of a difference between paired pictures", () => {
    const one = pictures(first(30));
    expect(errorOfDifference(one, one)).toBe(0);
    const other = pictures(first(25));
    expect(errorOfDifference(one, other)).toBeCloseTo(
      Math.sqrt((0.1 * 0.9) / 50),
      2,
    );
  });

  it("keeps a pair in one fold, and every fold is used", () => {
    const folds = Array.from({ length: 200 }, (_, i) => foldOf(`pair ${i}`));
    expect(new Set(folds)).toEqual(
      new Set(Array.from({ length: FOLDS }, (_, fold) => fold)),
    );
  });

  it("takes what all folds chose, and else the smallest of those chosen", () => {
    const sure = choiceOf(readWith({ "b28-box": 40 }));
    expect(sure).toMatchObject({ agree: true, taken: "b28-box" });
    const byFold: Read = new Map(
      SMALLEST_FIRST.map((name) => [
        name,
        Array.from({ length: 200 }, (_, i) => {
          const fold = foldOf(`pair ${i}`);
          const good =
            name === "c14-box" ? fold === 0 : fold !== 0 && i % 3 === 0;
          return {
            pair: `pair ${i}`,
            hit: name === "c14-box" || name === "a28-square" ? good : false,
            within: null,
          };
        }),
      ]),
    );
    const split = choiceOf(byFold);
    const chosen = split.folds.map(({ taken }) => taken);
    expect(new Set(chosen).size).toBeGreaterThan(1);
    expect(split).toMatchObject({ agree: false, taken: smallestOf(chosen) });
  });
});

describe("a fold", () => {
  it("chooses without its own pictures", () => {
    const own = (fold: number) => (pair: string) => foldOf(pair) === fold;
    const pairs = Array.from({ length: 60 }, (_, i) => `pair ${i}`);
    const read: Read = new Map(
      SMALLEST_FIRST.map((name) => [
        name,
        pairs.map((pair) => ({
          pair,
          hit: name === (own(2)(pair) ? "c14-square" : "p28-box"),
          within: null,
        })),
      ]),
    );
    const { folds } = choiceOf(read);
    expect(folds[2]?.taken).toBe("p28-box");
    const without = choiceOf(
      new Map(
        [...read].map(([name, pictures]) => [
          name,
          pictures.map((one) =>
            own(2)(one.pair) ? { ...one, hit: !one.hit } : one,
          ),
        ]),
      ),
    );
    expect(without.folds[2]).toEqual(folds[2]);
    expect(chosenOn(read, own(2)).taken).toBe("c14-square");
  });
});
