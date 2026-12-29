import { describe, expect, it } from "vitest";
import type { Condition } from "@kickout-lane/core";
import { calibrationEntries, testEntries } from "./catalogue.ts";
import { decodeEntry, makeSequence } from "./make.ts";
import { readJson } from "./system.ts";

type Catalogue = {
  sets: {
    test: {
      id: string;
      frames: number;
      sequences: Record<string, [number, string] | null>;
    }[];
  };
};

const images = readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
  "data/manifest.json",
).images;
const entries = testEntries(readJson("data/pack/pack.json"), images);
const catalogue = readJson<Catalogue>("data/sequences.json");
const shortest = [...catalogue.sets.test].sort(
  (a, b) => a.frames - b.frames,
)[0];

describe("the same seed gives the same hashes", () => {
  const conditions: Condition[] = [
    { kind: "clean" },
    { kind: "noise", level: "mild" },
  ];

  it.each(conditions)(
    "remakes $kind of the shortest test sequence",
    (condition) => {
      const entry = entries.find((item) => item.id === shortest?.id);
      if (!entry || !shortest) {
        throw new Error("no test sequence");
      }
      const name =
        condition.kind === "clean"
          ? "clean"
          : `${condition.kind}-${condition.level}`;
      const made = makeSequence(entry, condition, decodeEntry(entry));
      expect([made.delivered, made.sha256]).toEqual(shortest.sequences[name]);
    },
  );
});
