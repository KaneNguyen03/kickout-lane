import { describe, expect, it } from "vitest";
import { meets, type Gate } from "./gates.ts";
import type { Figure } from "./types.ts";

const gate = (limit: Partial<Gate>): Gate => ({
  gate: "a gate",
  figure: "coverage",
  condition: "clean",
  category: "all",
  over: 50,
  ...limit,
});
const figure = (value: number, low: number, of = 50): Figure => ({
  figure: "coverage",
  condition: "clean",
  category: "all",
  value,
  of,
  low,
  high: 1,
  coverage: 1,
});

describe("a limit, just inside and just outside", () => {
  it.each<[string, Partial<Gate>, Figure, boolean]>([
    ["at a floor", { atLeast: 0.9 }, figure(0.9, 0.8), true],
    ["under a floor", { atLeast: 0.9 }, figure(0.899, 0.8), false],
    ["at a ceiling", { atMost: 0.05 }, figure(0.05, 0.01), true],
    ["over a ceiling", { atMost: 0.05 }, figure(0.051, 0.01), false],
    [
      "with the lower end above",
      { lowEndAbove: 0.85 },
      figure(0.92, 0.851),
      true,
    ],
    [
      "with the lower end at it",
      { lowEndAbove: 0.85 },
      figure(0.92, 0.85),
      false,
    ],
    [
      "with the figure above and the lower end below",
      { lowEndAbove: 0.85 },
      figure(0.873, 0.814),
      false,
    ],
    ["with one picture too few", { atLeast: 0.9 }, figure(1, 1, 49), false],
  ])("%s", (_, limit, row, met) => {
    expect(meets(gate(limit), row)).toBe(met);
  });

  it("without a figure, or without an interval, is not met", () => {
    expect(meets(gate({ atMost: 0.2 }), undefined)).toBe(false);
    expect(
      meets(gate({ lowEndAbove: 0.85 }), { ...figure(1, 1), low: null }),
    ).toBe(false);
  });
});
