import { describe, expect, it } from "vitest";
import { paired, type Pair } from "./pairing.ts";
import { streamOf } from "./random.ts";

const sumOf = (pairs: readonly Pair[]) =>
  pairs.reduce((sum, { score }) => sum + score, 0);

const greatestByTrying = (pairs: readonly Pair[]): number => {
  const [first, ...rest] = pairs;
  if (!first) {
    return 0;
  }
  return Math.max(
    greatestByTrying(rest),
    first.score +
      greatestByTrying(
        rest.filter(
          ({ track, box }) => track !== first.track && box !== first.box,
        ),
      ),
  );
};

const drawn = Array.from({ length: 300 }, (_, i) => {
  const random = streamOf("pairs", i);
  const [tracks, boxes] = [1 + random.integer(5), 1 + random.integer(5)];
  return Array.from({ length: tracks }, (_row, track) =>
    Array.from({ length: boxes }, (_column, box) => ({
      track,
      box,
      score: random.between(0.1, 1),
    })),
  )
    .flat()
    .filter(() => random.uniform() < 0.6);
});

describe("which box goes to which track", () => {
  it.each(["best first", "greatest sum"] as const)(
    "%s: nobody and nothing twice",
    (pairing) => {
      for (const pairs of drawn) {
        const taken = paired(pairs, pairing);
        expect(new Set(taken.map(({ track }) => track)).size).toBe(
          taken.length,
        );
        expect(new Set(taken.map(({ box }) => box)).size).toBe(taken.length);
      }
    },
  );

  it("the greatest sum is the greatest there is", () => {
    for (const pairs of drawn) {
      expect(sumOf(paired(pairs, "greatest sum"))).toBeCloseTo(
        greatestByTrying(pairs),
        9,
      );
    }
  });

  it("the two differ where the best pair costs two good ones", () => {
    const pairs = [
      { track: 0, box: 0, score: 0.8 },
      { track: 0, box: 1, score: 0.9 },
      { track: 1, box: 1, score: 0.7 },
    ];
    expect(paired(pairs, "best first")).toEqual([pairs[1]]);
    expect(paired(pairs, "greatest sum")).toEqual([pairs[0], pairs[2]]);
  });
});
