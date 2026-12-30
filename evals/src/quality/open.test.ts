import {
  QUALITY_WORDS,
  type Quality,
  type QualityWord,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import type { Gated } from "../harness/gates.ts";
import { markOf, qualityFrom } from "./marks.ts";
import { lineOf, nameOf } from "./open.ts";

const row = (met: boolean): Gated => ({
  gate: "committed, severe",
  figure: "coverage",
  condition: "jpeg-severe",
  category: "all",
  over: 400,
  atMost: 0.2,
  value: met ? 0.1 : 1,
  low: null,
  of: 400,
  met,
});

describe("a gate that is not met", () => {
  it("is red unless the list names it, and the list turns nothing else green", () => {
    const name = nameOf(row(false));
    expect(lineOf(row(false), []).red).toBe(true);
    expect(lineOf(row(false), ["committed, severe: motion-severe"]).red).toBe(
      true,
    );
    expect(lineOf(row(false), [name])).toMatchObject({
      red: false,
      says: "NOT MET, as the plan says: committed, severe: jpeg-severe, 1.000 of 400",
    });
    expect(lineOf(row(true), [name]).says).toMatch(/^met: /);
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
