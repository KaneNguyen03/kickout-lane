import {
  conditionName,
  meterOf,
  type Condition,
  type Frame,
  type Numbers,
  type Rgb,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import { decodeEntry, makeSequence } from "../sequences/make.ts";

const FIELDS = [
  "light",
  "dark",
  "middle",
  "bright",
  "washed",
  "burnt",
  "laplacian",
  "difference",
  "dx",
  "dy",
  "jerk",
  "sure",
  "grain",
  "flat",
  "block",
] as const;

export type Kept = readonly (number | null)[];
export type Read = {
  readonly sequence: string;
  readonly set: Job["entry"]["set"];
  readonly id: string;
  readonly condition: string;
  readonly sha256: string | null;
  readonly frames: readonly number[];
  readonly numbers: readonly Kept[];
  readonly slow: readonly (readonly [frame: number, ...kept: Kept])[];
};

export const EVERY_SLOW = 4;

const short = (value: number | null) =>
  value === null ? null : Number(value.toPrecision(4));

export const kept = (numbers: Numbers): Kept =>
  [
    ...FIELDS.map((field) => numbers[field]),
    ...numbers.across,
    ...numbers.down,
  ].map(short);

export const numbersFrom = (row: Kept): Numbers => {
  const at = (i: number) => row[i] ?? 0;
  const from = FIELDS.length;
  return {
    ...(Object.fromEntries(
      FIELDS.map((field, i) => [field, row[i] ?? null]),
    ) as Omit<Numbers, "across" | "down">),
    across: [at(from), at(from + 1), at(from + 2)],
    down: [at(from + 3), at(from + 4), at(from + 5)],
  };
};

export const readerOfFrames = () => {
  const meter = meterOf();
  const slowMeter = meterOf();
  const frames: number[] = [];
  const numbers: Kept[] = [];
  const slow: [number, ...Kept][] = [];
  return {
    onFrame: ({ image, index, micros }: Frame) => {
      if (!image) {
        return;
      }
      if (frames.length % EVERY_SLOW === 0) {
        const { dx, dy, jerk, sure } = slowMeter(image, micros / 1000);
        slow.push([index, ...[dx, dy, jerk, sure].map(short)]);
      }
      frames.push(index);
      numbers.push(kept(meter(image, micros / 1000)));
    },
    read: () => ({ frames, numbers, slow }),
  };
};

export const readSequence = (
  { entry, condition }: { entry: Job["entry"]; condition: Condition },
  photo: Rgb,
): Read => {
  const reader = readerOfFrames();
  const { sha256 } = makeSequence(entry, condition, photo, {
    onFrame: reader.onFrame,
  });
  const { slow, ...rest } = reader.read();
  return {
    sequence: opaqueName(entry, condition),
    set: entry.set,
    id: entry.id,
    condition: conditionName(condition),
    sha256,
    ...rest,
    slow: condition.kind === "clean" ? slow : [],
  };
};

export const photosInTurn = () => {
  let last: { file: string; photo: Rgb } | null = null;
  return (entry: Job["entry"]) => {
    if (last?.file !== entry.file) {
      last = { file: entry.file, photo: decodeEntry(entry) };
    }
    return last.photo;
  };
};
