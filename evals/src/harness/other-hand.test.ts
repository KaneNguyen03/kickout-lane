import { describe, expect, it } from "vitest";
import { casesFromAnotherHand, misses } from "./expectations.ts";
import { refusalsOf } from "./refusals.ts";
import * as scorer from "./score.ts";

describe("ten hand-ins with one fault each, by a hand that never saw the scorer", () => {
  it.each(casesFromAnotherHand().map((item) => [item.name, item] as const))(
    "%s",
    (_, item) => {
      const refused = refusalsOf(item.handIn, item.scenes);
      if (item.refused) {
        expect(refused.join("\n")).toContain(item.refused);
        return;
      }
      expect(refused).toEqual([]);
      expect(item.readings.length).toBe(item.scenes.length);
      expect(misses(scorer, item)).toEqual([]);
    },
  );
});
