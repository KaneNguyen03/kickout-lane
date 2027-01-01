import { blank, levelValue, sensorNoise, streamOf } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { planFor } from "../sequences/make.ts";
import { alikeness, cropOf } from "./alike.ts";
import { SCHEDULES, seenOf } from "./seen.ts";

const drawn = ({ width, height, parts }: Entry) => {
  const picture = blank(width, height);
  const random = streamOf("kickout-lane-evidence-drawn-1");
  const grain = Array.from({ length: 64 * 64 }, () => random.between(-9, 9));
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const onPart = parts.some(
        ([left, top, w, h]) =>
          x >= left && x < left + w && y >= top && y < top + h,
      );
      const cell = grain[((y >> 3) % 64) * 64 + ((x >> 3) % 64)] ?? 0;
      picture.data.fill(
        (onPart ? 150 : 90) + cell,
        (y * width + x) * 3,
        (y * width + x) * 3 + 3,
      );
    }
  }
  return picture;
};

describe("what is seen of calibration for the evidence", () => {
  const [candle] = entriesOf("calibration").filter(
    ({ category }) => category === "candle",
  );
  if (!candle) {
    throw new Error("calibration has no candle");
  }
  const entry: Entry = { ...candle, file: "data/manifest.json" };
  const picture = drawn(entry);
  it("has a shift, a word and a yes or no on movement for every worked frame, and calls two clean crops alike", async () => {
    const condition = { kind: "clean" } as const;
    const { at, alike } = await seenOf({ entry, condition }, () => picture);
    expect(Object.keys(at)).toEqual(["30", "74 ms", "173 ms", "223 ms"]);
    for (const { name, worked } of SCHEDULES) {
      const frames = await worked(planFor(entry, condition));
      const own = at[name];
      expect(own?.shifts).toHaveLength(frames.length);
      expect(own?.marks).toHaveLength(frames.length);
      expect(own?.movementKnown).toHaveLength(frames.length);
      expect(own?.movementKnown).toMatch(/^00[01]*1/);
    }
    expect(alike).toHaveLength(entry.parts.length);
    for (const { nextFrame, aQuarterOn } of alike) {
      expect(nextFrame).toBeGreaterThan(0.95);
      expect(aQuarterOn).toBeGreaterThan(0.95);
    }
  });

  it("calls the same crop unlike itself when mild noise alone is new", () => {
    const [box = [0, 0, 1, 1]] = entry.parts;
    const [a, b] = ["first", "second"].map((name) =>
      cropOf(
        sensorNoise(
          picture,
          levelValue("noise", "mild"),
          streamOf("kickout-lane-evidence-drawn-1", name),
        ),
        box,
      ),
    );
    expect(a && b && alikeness(a, b)).toBeLessThan(0.95);
  });

  it("gives one for the same crop twice and about nought for two that share nothing", () => {
    const random = streamOf("kickout-lane-evidence-drawn-1", "crops");
    const thrown = () =>
      Float32Array.from({ length: 224 * 224 }, () => random.between(0, 255));
    const [a, b] = [thrown(), thrown()];
    expect(alikeness(a, a)).toBeCloseTo(1, 12);
    expect(Math.abs(alikeness(a, b))).toBeLessThan(0.05);
  });
});
