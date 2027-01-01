import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { beltOf, closestPairs, type Belt, type Shown } from "./boxes.ts";
import { jobsHere } from "./shifts.ts";

const jobs = jobsHere(entriesOf("calibration")).filter((_, i) => i % 23 === 0);
const both = jobs.map((job) => ({
  job,
  right: beltOf(job, "true"),
  bent: beltOf(job, "bent"),
}));
const shownIn = (belts: readonly Belt[]): readonly Shown[] =>
  belts.flatMap(({ frames }) => [...frames.values()]);
const count = (shown: readonly Shown[], of: number) =>
  shown.reduce(
    (sum, { handed }) =>
      sum + handed.filter((one) => one.of.length === of).length,
    0,
  );

describe("the boxes that a tracker is given", () => {
  it("true ones: each part in view has its own, inside the frame, and nothing else has one", () => {
    for (const { handed, inView, whole } of shownIn(both.map((b) => b.right))) {
      expect(handed.map(({ of }) => of)).toEqual(inView.map((part) => [part]));
      expect(whole.every((part) => inView.includes(part))).toBe(true);
      expect(
        handed.every(
          ({ box: [x, y, w, h] }) =>
            x >= 0 && y >= 0 && x + w <= 1280.001 && y + h <= 720.001,
        ),
      ).toBe(true);
    }
  });

  it("bent ones: a tenth is missing, some hold two parts, and some lie on nothing", () => {
    const right = shownIn(both.map((b) => b.right));
    const bent = shownIn(both.map((b) => b.bent));
    const parts = right.reduce((sum, { inView }) => sum + inView.length, 0);
    const alone = count(bent, 1) + 2 * count(bent, 2);
    expect(alone / parts).toBeGreaterThan(0.88);
    expect(alone / parts).toBeLessThan(0.92);
    expect(count(bent, 2)).toBeGreaterThan(0);
    const onNothing = count(bent, 0) / bent.length;
    expect(onNothing).toBeGreaterThan(0.06);
    expect(onNothing).toBeLessThan(0.16);
  });

  it("a frame is bent alike however often it is asked", () => {
    const [first] = both;
    expect(first && beltOf(first.job, "bent").frames).toEqual(
      first?.bent.frames,
    );
  });

  it("the two pairs that go under one box lie closest and share no part", () => {
    const parts = [
      [0, 0, 10, 10],
      [5, 0, 10, 10],
      [8, 0, 10, 10],
      [40, 0, 10, 10],
      [49, 0, 10, 10],
      [80, 0, 10, 10],
      [81, 0, 10, 10],
    ] as const;
    const touching = parts.map((_, i) => i > 4);
    expect(closestPairs({ parts, touching })).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });
});
