import { CONDITIONS, conditionName, type Condition } from "@kickout-lane/core";
import { calibrationEntries, testEntries } from "./catalogue.ts";
import { decodeEntry, makeSequence } from "./make.ts";
import { readJson } from "./system.ts";

type Catalogue = {
  readonly sets: {
    readonly test: readonly {
      readonly id: string;
      readonly frames: number;
      readonly sequences: Record<string, readonly [number, string]>;
    }[];
  };
};

const shortestTest = () => {
  const images = readJson<{
    images: Parameters<typeof calibrationEntries>[0];
  }>("data/manifest.json").images;
  const [kept] = [...readJson<Catalogue>("data/sequences.json").sets.test].sort(
    (a, b) => a.frames - b.frames,
  );
  const entry = testEntries(readJson("data/pack/pack.json"), images).find(
    (item) => item.id === kept?.id,
  );
  if (!kept || !entry) {
    throw new Error("no test sequence");
  }
  return { entry, kept };
};

export const halfOfTheConditions = (half: "even" | "odd") =>
  CONDITIONS.filter((_, i) => i % 2 === (half === "even" ? 0 : 1)).map(
    (condition) => [conditionName(condition), condition] as const,
  );

export const remakeShortest = (condition: Condition) => {
  const { entry, kept } = shortestTest();
  const made = makeSequence(entry, condition, decodeEntry(entry));
  return {
    made: [made.delivered, made.sha256],
    kept: kept.sequences[made.condition],
  };
};
