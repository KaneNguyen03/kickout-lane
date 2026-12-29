import { describe, expect, it } from "vitest";
import { status } from "@kickout-lane/core";
import { accepted, figuresOf, readAll } from "@kickout-lane/evals";
import { cases } from "./harness/cases.ts";

describe("@kickout-lane/evals", () => {
  it("is reached by its workspace name, and refuses, reads and counts", () => {
    const [first] = cases;
    if (!first) {
      throw new Error("no case");
    }
    const { sequences } = accepted(first.handIn, first.scenes);
    const readings = readAll(first.scenes, sequences);
    expect(readings[0]?.verdict).toBe("FAIL");
    expect(figuresOf(readings, "clean").length).toBeGreaterThan(0);
  });

  it("scores no inspector yet: the core says it is not built", () => {
    expect(status).toBe("not built yet");
  });
});
