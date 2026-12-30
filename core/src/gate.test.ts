import { describe, expect, it } from "vitest";
import {
  QUALITY_WORDS,
  gateOf,
  measureNamed,
  qualityOf,
  type QualityLimits,
} from "./gate.ts";
import { blank } from "./image.ts";
import type { Numbers } from "./quality.ts";

const good: Numbers = {
  light: 110,
  dark: 60,
  middle: 110,
  bright: 170,
  washed: 0.01,
  burnt: 0,
  laplacian: 500,
  difference: 6,
  dx: 20,
  dy: 0,
  jerk: 0.5,
  sure: 3,
  grain: 1.3,
  flat: 0.05,
  block: 1,
  across: [40, 150, 400],
  down: [40, 150, 400],
};
const limits: QualityLimits = {
  "too dark": { measure: "light", limit: 50 },
  "too much glare": { measure: "washed", limit: 0.2 },
  "too noisy": { measure: "grain", limit: 9 },
  moving: { measure: "jerk", limit: 8 },
  blurred: { measure: "sharpness", limit: 0.01 },
  "too compressed": { measure: "flat", limit: 0.6 },
};
const faults: readonly (readonly [string, Partial<Numbers>])[] = [
  ["too dark", { light: 20, laplacian: 16 }],
  ["too much glare", { washed: 0.4 }],
  ["too noisy", { grain: 14 }],
  ["moving", { jerk: 12 }],
  ["blurred", { laplacian: 60 }],
  ["too compressed", { flat: 0.8 }],
];

describe("the word for a frame", () => {
  it("a good frame has none", () => {
    expect(qualityOf(good, limits)).toEqual({ word: null, notKnown: [] });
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
    expect(faults.map(([word]) => word)).toEqual([...QUALITY_WORDS]);
  });

  it("the noise that a lamp or a sensor lays on is not taken for sharpness", () => {
    const { of } = measureNamed("blurred", "sharpness");
    const blurredAndNoisy = { ...good, laplacian: 60 + 1.25 * 64, grain: 8 };
    expect(of(blurredAndNoisy)).toBeCloseTo(60 / 110 ** 2, 5);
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

  it("a shift that fits another place as well is no movement", () => {
    const unsure = { ...good, jerk: 40, sure: 1.05 };
    expect(qualityOf(unsure, limits)).toEqual({
      word: null,
      notKnown: ["moving"],
    });
  });

  it("a measure without a limit says nothing", () => {
    const dark = { ...good, light: 5 };
    expect(qualityOf(dark, { ...limits, "too dark": null }).word).not.toBe(
      "too dark",
    );
  });
});
