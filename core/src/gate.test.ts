import { describe, expect, it } from "vitest";
import {
  MEASURES,
  QUALITY_WORDS,
  gateOf,
  qualityOf,
  type QualityLimits,
} from "./gate.ts";
import { blank } from "./image.ts";
import type { Numbers } from "./quality.ts";

const good: Numbers = {
  light: 110,
  dx: 20,
  dy: 0,
  jerk: 0.5,
  sure: 3,
  shaken: 1,
  lifted: 0.1,
  grain: 1.3,
  across: [150, 400],
  down: [150, 400],
};
const limits: QualityLimits = {
  "too dark": 50,
  "too much glare": 0.8,
  "too noisy": 9,
  moving: 8,
  blurred: 0.2,
  "too compressed": null,
};
const faults: readonly (readonly [string, Partial<Numbers>])[] = [
  ["too dark", { light: 20 }],
  ["too much glare", { lifted: 0.9 }],
  ["too noisy", { grain: 14, across: [540, 790], down: [540, 790] }],
  ["moving", { shaken: 12 }],
  ["blurred", { across: [40, 400] }],
];

describe("the word for a frame", () => {
  it("a good frame has none", () => {
    expect(qualityOf(good, limits)).toEqual({
      over: [],
      word: null,
      notKnown: [],
    });
  });

  it.each(faults)("%s, for its own fault", (word, fault) => {
    expect(qualityOf({ ...good, ...fault }, limits).word).toBe(word);
  });

  it("two faults at once: the one that stands first is said", () => {
    faults.forEach(([first, a], i) => {
      faults.slice(i + 1).forEach(([, b]) => {
        expect(qualityOf({ ...good, ...b, ...a }, limits).word).toBe(first);
      });
    });
    expect([...faults.map(([word]) => word), "too compressed"]).toEqual([
      ...QUALITY_WORDS,
    ]);
  });

  it("the grain that a lamp or a sensor lays on is not taken for detail", () => {
    const steps = MEASURES.blurred;
    const noisy = {
      ...good,
      across: [40 + 128, 400 + 128],
      down: [150 + 128, 400 + 128],
      grain: 8,
    } as const;
    expect(steps?.of(noisy)).toBeCloseTo(0.1, 5);
  });
});

describe("what the gate does not know", () => {
  it("the first two frames of a run have no movement, and the gate says so and does not hold for it", () => {
    const gate = gateOf(limits);
    const grey = blank(320, 180);
    grey.data.fill(120);
    expect(gate(grey, 0).notKnown).toContain("moving");
    expect(gate(grey, 33).notKnown).toContain("moving");
    expect(gate(grey, 66).word).not.toBe("moving");
  });

  it("neither holds nor passes, and is named", () => {
    const unsure = { ...good, shaken: null, lifted: null };
    expect(qualityOf(unsure, limits)).toEqual({
      over: [],
      word: null,
      notKnown: ["too much glare", "moving"],
    });
    expect(qualityOf({ ...unsure, light: 20 }, limits).word).toBe("too dark");
  });

  it("a value that is not finite is not known", () => {
    const nothing = {
      ...good,
      light: NaN,
      grain: Infinity,
      across: [NaN, NaN],
      down: [NaN, NaN],
    } as const;
    expect(qualityOf(nothing, limits)).toEqual({
      over: [],
      word: null,
      notKnown: ["too dark", "too noisy", "blurred"],
    });
    expect(gateOf(limits)(blank(12, 12), 0).notKnown).toContain("blurred");
  });

  it("a measure without a limit says nothing", () => {
    const dark = { ...good, light: 5 };
    expect(qualityOf(dark, { ...limits, "too dark": null }).word).not.toBe(
      "too dark",
    );
  });
});
