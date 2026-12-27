import { describe, expect, it } from "vitest";
import { status } from "@kickout-lane/core";

describe("@kickout-lane/core", () => {
  it("resolves by its workspace name and says it is not built yet", () => {
    expect(status).toBe("not built yet");
  });
});
