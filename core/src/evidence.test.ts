import { describe, expect, it } from "vitest";
import {
  NO_EVIDENCE,
  THRESHOLD,
  verdictFrom,
  viewsNeeded,
  withView,
  type Evidence,
  type View,
} from "./evidence.ts";
import type { Box } from "./scene.ts";

const SPOT: Box = [0.4, 0.4, 0.2, 0.2];
const ELSEWHERE: Box = [0.1, 0.1, 0.2, 0.2];
const BETWEEN: Box = [0.3, 0.3, 0.2, 0.2];
const bad = (ratio = 1.5, defectInPart: Box | null = SPOT): View => ({
  ratio,
  defectInPart,
});
const good = (ratio = -1.5): View => ({ ratio, defectInPart: null });
const after = (...views: readonly View[]): Evidence =>
  views.reduce(withView, NO_EVIDENCE);

describe("the evidence of one number", () => {
  it("adds up ratios clipped to one and a half either way", () => {
    expect(THRESHOLD).toBeCloseTo(2.9444, 4);
    expect(after(bad(9), good(-9), bad(0.5)).sum).toBeCloseTo(0.5, 12);
    expect(after(bad(Infinity)).sum).toBe(1.5);
    expect(after(good(-Infinity)).sum).toBe(-1.5);
  });

  it("fails a part on three views whose boxes agree, and not on two", () => {
    expect(verdictFrom(after(bad(), bad()), null)).toBeNull();
    expect(verdictFrom(after(bad(), bad(), bad()), null)).toBe("FAIL");
    expect(verdictFrom(after(bad(1), bad(1), bad(0.9)), null)).toBeNull();
    expect(verdictFrom(after(bad(1), bad(1), bad(0.95)), null)).toBe("FAIL");
  });

  it("does not fail a part while only two of its boxes agree, however high the sum", () => {
    const apart = after(bad(), bad(), bad(1.5, ELSEWHERE));
    expect(apart.sum).toBe(4.5);
    expect(verdictFrom(apart, null)).toBeNull();
    expect(verdictFrom(withView(apart, bad()), null)).toBe("FAIL");
  });

  it("asks that the three agree by pairs, and not each with one of them", () => {
    const wide: Box = [0.3, 0.3, 0.3, 0.3];
    const left: Box = [0.25, 0.3, 0.2, 0.3];
    const right: Box = [0.45, 0.3, 0.2, 0.3];
    expect(
      verdictFrom(after(bad(1.5, wide), bad(1.5, left), bad(1.5, right)), null),
    ).toBeNull();
    expect(
      verdictFrom(after(bad(1.5, wide), bad(1.5, left), bad(1.5, left)), null),
    ).toBe("FAIL");
  });

  it("takes an agreement of 0.3 and not one under it", () => {
    const shifted = (by: number): Box => [0.4 + by, 0.4, 0.2, 0.2];
    const overlap = (by: number) => (0.2 - by) / (0.2 + by);
    expect(overlap(0.107)).toBeGreaterThan(0.3);
    expect(overlap(0.108)).toBeLessThan(0.3);
    const with3 = (by: number) =>
      verdictFrom(after(bad(), bad(), bad(1.5, shifted(by))), null);
    expect(with3(0.107)).toBe("FAIL");
    expect(with3(0.108)).toBeNull();
  });

  it("keeps no box of a view that speaks for a good part, nor of one that says nothing", () => {
    const { defects } = after(
      { ratio: -1, defectInPart: SPOT },
      { ratio: 0, defectInPart: SPOT },
      bad(0.1),
    );
    expect(defects).toEqual([SPOT]);
  });

  it("passes a part on four views, and not on three", () => {
    expect(verdictFrom(after(good(), good(), good()), null)).toBeNull();
    expect(verdictFrom(after(good(), good(), good(), good()), null)).toBe(
      "PASS",
    );
    expect(verdictFrom(after(good(), good(), good(), bad()), null)).toBe(
      "PASS",
    );
    expect(verdictFrom(after(good(), good(), bad(), bad()), null)).toBeNull();
  });

  it("keeps a verdict until the other one's whole condition is met", () => {
    const passed = after(good(), good(), good(), good());
    const turning = after(
      ...[1, 2, 3, 4].map(() => good()),
      ...[1, 2, 3, 4, 5].map(() => bad()),
    );
    expect(verdictFrom(passed, null)).toBe("PASS");
    expect(turning.sum).toBe(1.5);
    expect(verdictFrom(turning, "PASS")).toBe("PASS");
    expect(verdictFrom(withView(turning, bad()), "PASS")).toBe("FAIL");
    const failed = after(bad(), bad(), bad());
    expect(
      verdictFrom(
        [1, 2, 3, 4].reduce((e) => withView(e, good()), failed),
        "FAIL",
      ),
    ).toBe("FAIL");
    expect(
      verdictFrom(
        [1, 2, 3, 4, 5].reduce((e) => withView(e, good()), failed),
        "FAIL",
      ),
    ).toBe("PASS");
  });

  it("needs four views before the first, and then the fewest that can bring either verdict", () => {
    expect(viewsNeeded(NO_EVIDENCE)).toBe(4);
    expect(viewsNeeded(after(bad()))).toBe(2);
    expect(viewsNeeded(after(bad(), bad()))).toBe(1);
    expect(viewsNeeded(after(good()))).toBe(3);
    expect(viewsNeeded(after(good(), good(), good()))).toBe(1);
    expect(viewsNeeded(after(bad(), good()))).toBe(2);
    expect(viewsNeeded(after(bad(), bad(), bad(1.5, ELSEWHERE)))).toBe(1);
    expect(viewsNeeded(after(bad(), bad(1.5, ELSEWHERE)))).toBe(2);
    expect(viewsNeeded(after(...[1, 2, 3, 4, 5].map(() => good(-0.5))))).toBe(
      1,
    );
  });

  it("gives no verdict on a ratio that is no number", () => {
    const lost = after(good(), good(), good(), good(NaN), good());
    expect(verdictFrom(lost, null)).toBeNull();
    expect(verdictFrom(after(bad(NaN), bad(), bad(), bad()), null)).toBeNull();
  });

  it("does not let a box between two others join them", () => {
    expect(
      verdictFrom(after(bad(), bad(1.5, BETWEEN), bad(1.5, ELSEWHERE)), null),
    ).toBeNull();
  });
});
