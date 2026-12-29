import { describe, expect, it } from "vitest";
import { arithmetic, cases } from "./cases.ts";
import { misses } from "./expectations.ts";
import * as scorer from "./score.ts";
import { nearestRank, paired, wilson } from "./statistics.ts";

describe("the figures worked out by hand", () => {
  it.each(cases.map((item) => [item.name, item] as const))("%s", (_, item) => {
    expect(misses(scorer, item)).toEqual([]);
  });

  it.each(arithmetic.wilson)(
    "Wilson for $hits of $of",
    ({ hits, of, low, high }) => {
      const [from, to] = wilson(hits, of);
      expect(from).toBeCloseTo(low, 4);
      expect(to).toBeCloseTo(high, 4);
    },
  );

  it.each(arithmetic.paired)(
    "$onlyFirst wrong only in one and $onlySecond only in the other",
    ({ onlyFirst, onlySecond, of, value, half }) => {
      const difference = paired(onlyFirst, onlySecond, of);
      expect(difference.value).toBeCloseTo(value, 6);
      expect(difference.high - difference.value).toBeCloseTo(half, 3);
    },
  );

  it.each(arithmetic.nearestRank)(
    "the $share quantile by nearest rank",
    ({ values, share, rank }) => {
      expect(nearestRank(values, share)).toBe(rank);
    },
  );
});
