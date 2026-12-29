import { describe, expect, it } from "vitest";
import { files, readJson, sha256 } from "../sequences/system.ts";
import type { Gate } from "./gates.ts";
import {
  AGREES,
  DEFECT_IN_VIEW,
  GROWTH,
  LEAST_CAPSULE,
  SHOWN_WHOLE,
  VIEWS,
} from "./score.ts";

const path = "evals/src/harness/thresholds.json";
const file = readJson<{
  amendment: string;
  views: typeof VIEWS;
  reading: Record<string, number>;
  gates: Gate[];
}>(path);

const namedBy = (plan: string, amendment: string, hash: string) => {
  const [, own = ""] = plan.split(`\n**${amendment}`);
  return (own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "").includes(hash);
};

describe("the thresholds are frozen", () => {
  const plan = files.readFileSync("docs/plan.md", "utf8");

  it("the amendment that the file names stands in the plan and names the file's hash", () => {
    const hash = sha256(files.readFileSync(path));
    expect(namedBy(plan, file.amendment, hash)).toBe(true);
    expect(namedBy(plan, "Amendment of 28 December 2026", hash)).toBe(false);
  });

  it("a changed threshold is red until an amendment names it", () => {
    const softer = files
      .readFileSync(path, "utf8")
      .replace('"lowEndAbove": 0.85', '"lowEndAbove": 0.8');
    expect(softer).not.toBe(files.readFileSync(path, "utf8"));
    expect(namedBy(plan, file.amendment, sha256(softer))).toBe(false);
    expect(namedBy(plan, "Amendment of 30 December 2026", sha256(softer))).toBe(
      false,
    );
  });

  it("the scorer reads by the numbers the file names", () => {
    expect(file.views).toEqual(VIEWS);
    expect(file.reading).toEqual({
      defectInView: DEFECT_IN_VIEW,
      boxAgrees: AGREES,
      partWhole: SHOWN_WHOLE,
      leastOnTouching: LEAST_CAPSULE,
      partsOfAPartGrown: 1 / GROWTH,
    });
  });
});
