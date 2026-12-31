import { describe, expect, it } from "vitest";
import type { Gate } from "../harness/gates.ts";
import { oddsOf } from "./odds.ts";
import type { Item } from "./report.ts";

const gate: Gate = {
  gate: "coverage, moderate",
  figure: "coverage",
  condition: "motion-moderate",
  category: "all",
  over: 400,
  atLeast: 0.5,
};
const NAME = "coverage, moderate: motion-moderate";

const pictures = (coveredIn: (pair: number, one: number) => boolean): Item[] =>
  ["candle", "cashew"].flatMap((category) =>
    Array.from({ length: 200 }, (_, i) => ({
      seen: {
        category,
        label: i % 2 === 0 ? ("normal" as const) : ("anomaly" as const),
        condition: "motion-moderate",
        pair: `${category}/${Math.floor(i / 2)}`,
        wholeIn: [],
        decides: [],
      },
      judged: {
        covered: coveredIn(Math.floor(i / 2), i % 2),
        word: null,
        notKnown: [],
      },
    })),
  );
const missedOf = (items: Item[]) => oddsOf(items, [gate], []).gates[0]?.missed;

describe("how often a gate is missed by chance", () => {
  it("draws pairs and not pictures: what two pictures share makes a miss more likely", () => {
    const alike = missedOf(pictures((pair) => pair % 100 < 53)) ?? NaN;
    const unlike =
      missedOf(
        pictures((pair, one) => (2 * pair + one) % 200 < 6 || one === 0),
      ) ?? NaN;
    expect(alike).toBeGreaterThan(0.15);
    expect(alike).toBeLessThan(0.25);
    expect(unlike).toBeLessThan(0.01);
  });

  it("counts a gate on the list only beyond its worst value", () => {
    const items = pictures((pair) => pair % 100 < 53);
    const [own] = oddsOf(items, [gate], []).gates;
    const red = (worst: number | null) =>
      oddsOf(items, [gate], [{ name: NAME, worst }]).redAtLeastOnce;
    expect(oddsOf(items, [gate], []).redAtLeastOnce).toBe(own?.missed);
    expect(red(null)).toBe(0);
    expect(red(0.46)).toBeGreaterThan(0);
    expect(red(0.46)).toBeLessThan(0.06);
    expect(own?.interval[0] ?? NaN).toBeCloseTo(0.46, 1);
  });
});
