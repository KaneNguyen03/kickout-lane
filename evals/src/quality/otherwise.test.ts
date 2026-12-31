import {
  MEASURES,
  blank,
  frameAt,
  meterOf,
  streamOf,
  type Rgb,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { planFor } from "../sequences/make.ts";
import {
  OTHER_FAULTS,
  OTHER_NAMES,
  bell,
  convolved,
  onToTheEdge,
  sampleOf,
} from "./otherwise.ts";

const cloth = (): Rgb => {
  const random = streamOf("cloth");
  const image = blank(1280, 720);
  const cells = Array.from({ length: 4000 }, () => random.between(60, 190));
  for (let i = 0; i < image.data.length; i += 1) {
    const x = Math.floor(i / 3) % 1280;
    const y = Math.floor(i / 3 / 1280);
    const cell = Math.floor(y / 13) * 61 + Math.floor(x / 21);
    image.data[i] = (cells[cell % 4000] ?? 0) + random.between(-4, 4);
  }
  return image;
};

describe("the same faults made in another way", () => {
  it("each changes the picture and keeps its size", () => {
    const image = cloth();
    const clean = meterOf()(image, 0);
    const [entry] = entriesOf("calibration");
    if (!entry) {
      throw new Error("no picture");
    }
    const plan = planFor(entry, { kind: "clean" });
    const frame = frameAt(plan, null, { parts: [], defects: [] }, 7);
    for (const { made } of OTHER_FAULTS) {
      const spoiled = made(image, frame, plan);
      expect([spoiled.width, spoiled.height]).toEqual([1280, 720]);
      expect(meterOf()(spoiled, 0)).not.toEqual(clean);
    }
  });

  it("a soft blur takes the detail and leaves the light", () => {
    const image = cloth();
    const clean = meterOf()(image, 0);
    const soft = meterOf()(convolved(image, bell(4)), 0);
    const steps = MEASURES.blurred;
    expect(steps?.of(soft) ?? NaN).toBeLessThan(
      0.75 * (steps?.of(clean) ?? NaN),
    );
    expect(soft.light / clean.light).toBeCloseTo(1, 1);
    expect(bell(4).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });

  it("a photograph that goes on to the edge is itself in the middle and mirrored beside it", () => {
    const photo = blank(2, 2);
    photo.data.set([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4]);
    const wide = onToTheEdge(photo);
    const reds = Array.from({ length: 6 }, (_, y) =>
      Array.from({ length: 10 }, (_, x) => wide.data[(y * 10 + x) * 3]),
    );
    expect(reds[2]).toEqual([1, 2, 2, 1, 1, 2, 2, 1, 1, 2]);
    expect(reds[3]).toEqual([3, 4, 4, 3, 3, 4, 4, 3, 3, 4]);
    expect(reds[1]).toEqual(reds[2]);
    expect(reds[4]).toEqual(reds[3]);
  });

  it("asks forty pictures, five of each label and category", () => {
    const sample = sampleOf(entriesOf("calibration"));
    expect(sample).toHaveLength(40);
    expect(new Set(sample.map(({ id }) => id)).size).toBe(40);
    expect(OTHER_NAMES).toHaveLength(15);
  });
});
