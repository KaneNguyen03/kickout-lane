import { streamOf } from "@kickout-lane/core";
import { bootstrap, mean, wilson } from "./statistics.ts";

const TRIALS = 1000;

export const hitsNeeded = (floor: number, of: number) =>
  Array.from({ length: of + 1 }, (_, hits) => hits).find(
    (hits) => wilson(hits, of)[0] > floor,
  ) ?? null;

export const atLeast = (hits: number, of: number, rate: number) => {
  let chance = (1 - rate) ** of;
  let below = 0;
  for (let k = 0; k < hits; k += 1) {
    below += chance;
    chance *= ((of - k) / (k + 1)) * (rate / (1 - rate));
  }
  return 1 - below;
};

export const peakPasses = (floor: number, of: number, rate: number) => {
  const needed = hitsNeeded(floor, of);
  return needed === null ? 0 : atLeast(needed, of, rate);
};

export const photographPasses = (
  floor: number,
  goodParts: readonly number[],
  figure: number,
) => {
  const random = streamOf("power", String(floor), String(figure));
  const found = 2 * figure - 1;
  let passed = 0;
  for (let trial = 0; trial < TRIALS; trial += 1) {
    const pictures = goodParts.map((good) =>
      random.uniform() < found ? 1 : random.integer(good + 1) / good,
    );
    const interval = bootstrap(pictures, mean, 400);
    passed += Number(interval !== null && interval[0] > floor);
  }
  return passed / TRIALS;
};
