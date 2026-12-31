import { describe, expect, it } from "vitest";
import { readJson } from "../sequences/system.ts";
import { qualityFrom } from "./marks.ts";
import { letters, overAllStarts, rowsAtRates } from "./rates.ts";
import type { ConditionRow } from "./report.ts";
import type { Fit } from "./tables.ts";

const fit = readJson<Fit>("evals/results/quality/calibration.json");
const kept = letters();
const rows = rowsAtRates(kept);
const inOrder = (own: readonly ConditionRow[] = []) =>
  own
    .map(({ condition, coverage, by }) => ({ condition, coverage, by }))
    .sort((a, b) => (a.condition < b.condition ? -1 : 1));
const ofTheSame = (own: readonly ConditionRow[]) =>
  inOrder(own.filter(({ condition }) => /^(motion|defocus)/.test(condition)));

describe("motion and defocus at slower rates, from the letters of every frame", () => {
  it("nothing but blur holds a frame there, so a letter is the same at any rate", () => {
    const said = [...new Set(kept.flatMap(({ marks }) => [...marks]))];
    expect(kept).toHaveLength(6 * 400);
    expect(new Set(said.flatMap((mark) => qualityFrom(mark).over))).toEqual(
      new Set(["blurred"]),
    );
  });

  it("at every frame, and at every fourth from the first, they are the figures that the runners read", () => {
    expect(inOrder(rows.get(1)?.[0])).toEqual(ofTheSame(fit.conditions));
    expect(inOrder(rows.get(4)?.[0])).toEqual(ofTheSame(fit.atThePhonesRate));
  });

  it("a rate is the mean of all its starting frames", () => {
    expect(rows.get(5)).toHaveLength(5);
    const each = (rows.get(5) ?? []).map(
      (own) =>
        own.find(({ condition }) => condition === "motion-moderate")
          ?.coverage ?? NaN,
    );
    expect(
      overAllStarts(rows, 5, "motion-moderate", ({ coverage }) => coverage),
    ).toBeCloseTo(each.reduce((a, b) => a + b, 0) / 5, 12);
  });
});
