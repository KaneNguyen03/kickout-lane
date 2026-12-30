import { describe, expect, it } from "vitest";
import { jobsOf } from "./choice.ts";
import { made, type Made } from "./made.ts";
import { tried } from "./trial.ts";

const [job] = jobsOf("pull-request");
const passes = made.find(({ name }) => name === "always PASS");
if (!job || !passes) {
  throw new Error("nothing to run");
}
const neverDecides: Made = {
  ...passes,
  judge: ({ scene }) =>
    scene.parts.map(() => ({ word: "PASS", since: 1e6, score: 0 })),
};

describe("a run", () => {
  it("reads what is handed in as it should be", () => {
    const readings = tried([job], [passes], new Map(), {});
    expect(readings.get(passes.name)).toHaveLength(1);
  });

  it("stops at a hand-in that is refused, and counts nothing of it", () => {
    expect(() => tried([job], [neverDecides], new Map(), {})).toThrow(
      "ends without a word",
    );
  });
});
