import { place, planPose, scaledSize, type Box } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { planFor } from "../sequences/make.ts";
import { foldOf } from "./choose.ts";
import type { Look } from "./hits.ts";
import { backFrom, dealtOut, pointingsFrom } from "./points.ts";

const CLEAN = { kind: "clean" } as const;
const entries = entriesOf("calibration").filter(
  ({ category, label }) => category === "pcb1" && label === "anomaly",
);
const own = { slope: 1, height: 0, limit: 9 };
const LEARNED = { folds: Array.from({ length: 5 }, () => own), all: own };
const RUN = {
  what: "light",
  folds: Array.from({ length: 5 }, () => "a"),
  all: "a",
};

describe("where a point lies in the photograph", () => {
  it("is found again through the belt's pose, turned as it is", () => {
    for (const entry of entries.slice(0, 5)) {
      const plan = planFor(entry, CLEAN);
      const scaled = scaledSize(plan.photo, plan.path);
      const pose = planPose(plan, 70);
      const all: Box = [0, 0, entry.width, entry.height];
      const spot = place(
        [0.3 * entry.width, 0.8 * entry.height, 0, 0],
        plan.photo,
        scaled,
        pose,
      ).corners[0] ?? [0, 0];
      const [x, y] = backFrom(
        spot,
        place(all, plan.photo, scaled, pose).corners,
      );
      expect(x).toBeCloseTo(0.3, 9);
      expect(y).toBeCloseTo(0.8, 9);
    }
  });

  it("is the highest look's, and lies on the defect when that is where it points", () => {
    const looks = entries.flatMap((entry) => {
      const plan = planFor(entry, CLEAN);
      const scaled = scaledSize(plan.photo, plan.path);
      return [60, 70].map((frame): Look => {
        const pose = planPose(plan, frame);
        const [x, y, w, h] = place(
          entry.defects[0] ?? [0, 0, 0, 0],
          plan.photo,
          scaled,
          pose,
        ).box;
        const aim: Box =
          frame === 70
            ? [x + w / 2 - 50, y + h / 2 - 50, 100, 100]
            : [-900, -900, 100, 100];
        return {
          picture: entry.id,
          category: "pcb1",
          condition: "clean",
          frame,
          at: 0,
          of: [0],
          fold: foldOf(entry.pair),
          shape: "plain",
          region: aim,
          size: null,
          turned: false,
          turn: 0,
          found: { a: [14 * 28 + 14, frame, 0] },
        };
      });
    });
    const pointings = pointingsFrom("pcb1", looks, RUN, LEARNED);
    expect(pointings).toHaveLength(50);
    expect(pointings.every(({ isOnTheBox }) => isOnTheBox)).toBe(true);
    const dealt = dealtOut(pointings);
    expect(dealt).toBeGreaterThan(0);
    expect(dealt).toBeLessThan(30);
  });
});
