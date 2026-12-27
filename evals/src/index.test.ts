import { describe, expect, it } from "vitest";
import { status } from "@kickout-lane/core";
import { report } from "@kickout-lane/evals";

describe("@kickout-lane/evals", () => {
  it("drives the core by its workspace name and says nothing is measured yet", () => {
    const output = report(status);

    expect(output.split("\n")[0]).toBe("evals: nothing is measured yet.");
    expect(output).toContain("says it is not built yet");
  });

  it("prints no number, so its output cannot read as a result", () => {
    expect(report(status)).not.toMatch(/\d/);
  });
});
