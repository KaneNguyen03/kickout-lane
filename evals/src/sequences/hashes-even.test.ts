import { describe, expect, it } from "vitest";
import { halfOfTheConditions, remakeShortest } from "./remake.ts";

describe("the same seed gives the same hashes", () => {
  it.each(halfOfTheConditions("even"))(
    "remakes the shortest test photograph under %s",
    (_, condition) => {
      const { made, kept } = remakeShortest(condition);
      expect(made).toEqual(kept);
    },
    600_000,
  );
});
