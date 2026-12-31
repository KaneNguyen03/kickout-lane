import {
  QUALITY_WORDS,
  type Quality,
  type QualityWord,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import type { Gated } from "../harness/gates.ts";
import { markOf, qualityFrom } from "./marks.ts";
import { lineOf, nameOf } from "./open.ts";

const severe = (value: number, of = 400): Gated => ({
  gate: "committed, severe",
  figure: "coverage",
  condition: "shake-severe",
  category: "all",
  over: 400,
  atMost: 0.2,
  value,
  low: null,
  of,
  met: value <= 0.2 && of >= 400,
});
const NAME = "committed, severe: shake-severe";

describe("a gate that is not met", () => {
  it("is red unless the list names it, and the list turns nothing else green", () => {
    const other = { name: "committed, severe: motion-severe", worst: null };
    expect(lineOf(severe(1), []).red).toBe(true);
    expect(lineOf(severe(1), [other]).red).toBe(true);
    expect(lineOf(severe(1), [{ name: NAME, worst: null }])).toMatchObject({
      red: false,
      says: `NOT MET, as the plan says: ${NAME}, 1.000 of 400; asked: at most 0.2 of 400; excused whatever it is`,
    });
    expect(lineOf(severe(0.1), [{ name: NAME, worst: null }]).says).toMatch(
      /^met: /,
    );
  });

  it("is excused as far as its worst value and no further, and never over too few pictures", () => {
    const list = [{ name: NAME, worst: 0.38 }];
    expect(lineOf(severe(0.38), list).red).toBe(false);
    expect(lineOf(severe(0.3825), list)).toMatchObject({
      red: true,
      says: `RED: ${NAME}, 0.383 of 400; asked: at most 0.2 of 400; excused only as far as 0.38`,
    });
    expect(lineOf(severe(0.3, 399), list).red).toBe(true);
  });

  it("a floor is excused down to its worst value", () => {
    const { atMost, ...rest } = severe(0.48);
    const floor = { ...rest, atLeast: atMost ?? 0, met: false };
    expect(lineOf(floor, [{ name: NAME, worst: 0.48 }]).red).toBe(false);
    expect(lineOf(floor, [{ name: NAME, worst: 0.49 }]).red).toBe(true);
  });

  it("says the low end where the gate rests on it, and keeps the two gates of the time apart", () => {
    const { atMost, ...rest } = severe(0.91);
    expect(
      lineOf({ ...rest, lowEndAbove: atMost ?? 0, low: 0.13, met: false }, [])
        .says,
    ).toContain("0.910 of 400, low end 0.130; asked: low end above 0.2");
    expect(
      (["time p50", "time p95"] as const).map((figure) =>
        nameOf({
          gate: "time to verdict",
          figure,
          condition: "clean",
          category: "all",
        }),
      ),
    ).toEqual(["time to verdict p50: clean", "time to verdict p95: clean"]);
  });
});

describe("the letter that a frame leaves", () => {
  const every = (words: readonly QualityWord[]): QualityWord[][] =>
    words.reduce<QualityWord[][]>(
      (sets, word) => [...sets, ...sets.map((set) => [...set, word])],
      [[]],
    );

  it("gives back what was over, the word, and whether glare was known", () => {
    const letters = new Set<string>();
    for (const over of every(QUALITY_WORDS.slice(0, 5))) {
      for (const notKnown of [[], ["too much glare"]] as const) {
        const quality: Quality = { over, word: over[0] ?? null, notKnown };
        letters.add(markOf(quality));
        expect(qualityFrom(markOf(quality))).toEqual(quality);
      }
    }
    expect(letters.size).toBe(64);
  });

  it("can leave one measure out, and the next word is said", () => {
    const mark = markOf({
      over: ["too dark", "too noisy"],
      word: "too dark",
      notKnown: [],
    });
    expect(qualityFrom(mark, "too dark").word).toBe("too noisy");
    expect(() => qualityFrom("?")).toThrow("is no mark");
  });
});
