import { describe, expect, it } from "vitest";
import { CONDITIONS, conditionName } from "@kickout-lane/core";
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
const entry = entries.find((item) => item.id === shortest?.id);

describe("the same seed gives the same hashes", () => {
  it.each(
    CONDITIONS.map(
      (condition) => [conditionName(condition), condition] as const,
    ),
  )(
    "remakes the shortest test photograph under %s",
    (name, condition) => {
      if (!entry || !shortest) {
        throw new Error("no test sequence");
      }
      const made = makeSequence(entry, condition, decodeEntry(entry));
      expect([made.delivered, made.sha256]).toEqual(shortest.sequences[name]);
    },
    600_000,
  );
});
