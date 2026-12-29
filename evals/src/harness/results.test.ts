import { describe, expect, it } from "vitest";
import { inRows } from "../sequences/system.ts";
import { compared } from "./results.ts";
import { hitsNeeded, peakPasses, photographPasses } from "./power.ts";

const pictures = [
  "test/candle/anomaly/000",
  "test/candle/anomaly/001",
  "test/candle/normal/000",
  "test/candle/normal/001",
];

describe("two results compared, paired by picture", () => {
  it("counts wrong, right and held apart, so that a HOLD is not a gain", () => {
    const rows = compared(
      { pictures, verdicts: { clean: "FPFP", "dim-mild": "FFPP" } },
      { pictures, verdicts: { clean: "FHPP" } },
    );
    expect(
      rows.map(({ condition, what, first, second, of }) => [
        condition,
        what,
        first,
        second,
        of,
      ]),
    ).toEqual([
      ["clean", "wrong", 2, 0, 4],
      ["clean", "right", 2, 3, 4],
      ["clean", "held", 0, 1, 4],
    ]);
    expect(rows[0]?.value).toBe(0.5);
    expect(rows[1]?.value).toBe(-0.25);
  });

  it("leaves out a picture that one of the two never saw", () => {
    const [row] = compared(
      { pictures, verdicts: { clean: "PP--" } },
      { pictures, verdicts: { clean: "F-PP" } },
    );
    expect([row?.of, row?.first, row?.second]).toEqual([1, 1, 0]);
  });

  it("refuses results on other pictures", () => {
    expect(() =>
      compared(
        { pictures, verdicts: {} },
        { pictures: pictures.slice(1), verdicts: {} },
      ),
    ).toThrow("not on the same pictures");
  });
});

describe("a data file in rows", () => {
  it("keeps the content, and gives each row a line of its own", () => {
    const row = { frame: 1, tracks: [{ box: [1.5, 2, 3, 4], verdict: null }] };
    const value = {
      name: "a file",
      rows: Array.from({ length: 40 }, () => row),
    };
    const text = inRows(value);
    expect(JSON.parse(text)).toEqual(value);
    expect(text.split("\n").length).toBe(40 + 5);
  });
});

describe("how often an inspector passes with this many pictures", () => {
  it("asks for 22 hits of 50 to lie above 0.30", () => {
    expect(hitsNeeded(0.3, 50)).toBe(22);
    expect(hitsNeeded(0.3, 5)).toBe(4);
  });

  it("lets one that hits 0.30 pass once in forty, and one that hits 0.60 nearly always", () => {
    expect(peakPasses(0.3, 50, 0.3)).toBeCloseTo(0.025, 3);
    expect(peakPasses(0.3, 50, 0.6)).toBeGreaterThan(0.99);
  });

  it("lets a reader as good as light alone pass seldom, and one near 1 often", () => {
    const goodParts = Array.from({ length: 50 }, () => 3);
    expect(photographPasses(0.85, goodParts, 0.85)).toBeLessThan(0.1);
    expect(photographPasses(0.85, goodParts, 0.97)).toBeGreaterThan(0.9);
  });
});
