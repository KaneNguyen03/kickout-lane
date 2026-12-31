import {
  FRAME,
  streamOf,
  type Random,
  type Shift,
  type Tracked,
  type Tracker,
} from "@kickout-lane/core";
import { cut, type Handed } from "./boxes.ts";

export type DrawnPart = {
  readonly w: number;
  readonly h: number;
  readonly from?: number;
  readonly until?: number;
  readonly middleAt: (frame: number) => readonly [x: number, y: number];
};
export type Film = {
  readonly parts: readonly DrawnPart[];
  readonly frames: number;
};
export type Seen = {
  readonly frame: number;
  readonly handed: readonly Handed[];
  readonly tracked: Tracked;
  readonly numberOf: ReadonlyMap<number, number>;
};

const QUARTER = 1 / 4;
const LANES = 4;

export const timeOf = (frame: number) => (frame * 1000) / FRAME.fps;
export const everyNth = (frames: number, apart: number, from = 0) =>
  Array.from(
    { length: Math.ceil((frames - from) / apart) },
    (_, i) => from + i * apart,
  );

export const boxesAt = ({ parts }: Film, frame: number): readonly Handed[] =>
  parts.flatMap(({ w, h, from = 0, until = Infinity, middleAt }, i) => {
    const [x, y] = middleAt(frame);
    const box = cut([x - w / 2, y - h / 2, w, h]);
    return frame >= from && frame < until && box[2] * box[3] >= QUARTER * w * h
      ? [{ box, of: [i] }]
      : [];
  });

export const beltOfParts = (
  random: Random,
  { gap = [-6, 70], lanes = 1 + random.integer(LANES), rows = 6 } = {},
): Film => {
  const direction = random.sign();
  const speed = direction * random.between(14, 26);
  const height = 640 / lanes;
  const parts = Array.from({ length: lanes }, (_, lane) => {
    let along = -random.between(0, 200);
    return Array.from({ length: rows }, (): DrawnPart => {
      const w = random.between(60, 230);
      const h = Math.min(height - 4, random.between(60, 230));
      along -= w / 2;
      const start = along;
      along -= w / 2 + random.between(gap[0] ?? 0, gap[1] ?? 0);
      const y = 40 + (lane + 0.5) * height + random.between(-2, 2);
      return {
        w,
        h,
        middleAt: (frame) => [
          direction > 0
            ? start + speed * frame
            : FRAME.width - start + speed * frame,
          y,
        ],
      };
    });
  }).flat();
  return { parts, frames: 160 };
};

export const shaken = (film: Film, random: Random, by: number): Film => {
  const offsets = Array.from({ length: film.frames }, () => [
    random.between(-by, by),
    random.between(-by, by),
  ]);
  return {
    ...film,
    parts: film.parts.map((part) => ({
      ...part,
      middleAt: (frame) => {
        const [x, y] = part.middleAt(frame);
        const [across = 0, down = 0] = offsets[frame] ?? [];
        return [x + across, y + down];
      },
    })),
  };
};

export const shown = (
  tracker: Tracker,
  film: Film,
  frames: readonly number[],
  handedAt: (frame: number) => readonly Handed[] = (frame) =>
    boxesAt(film, frame),
  shiftAt: (i: number) => Shift | null = () => null,
): readonly Seen[] =>
  frames.map((frame, i) => {
    const handed = handedAt(frame);
    const tracked = tracker.step(
      timeOf(frame),
      handed.map(({ box }) => box),
      shiftAt(i),
    );
    const numberAt = new Map(
      tracked.tracks.flatMap(({ box, number, found }) =>
        found ? [[box, number]] : [],
      ),
    );
    return {
      frame,
      handed,
      tracked,
      numberOf: new Map(
        handed.flatMap(({ box, of }) => {
          const number = numberAt.get(box);
          const [part] = of;
          return number === undefined || part === undefined || of.length > 1
            ? []
            : [[part, number]];
        }),
      ),
    };
  });

export const numbersOfParts = (seen: readonly Seen[]) => {
  const numbers = new Map<number, number[]>();
  for (const { numberOf } of seen) {
    for (const [part, number] of numberOf) {
      const own = numbers.get(part) ?? [];
      if (own.at(-1) !== number) {
        numbers.set(part, [...own, number]);
      }
    }
  }
  return numbers;
};

export const belts = (name: string, count: number, make = beltOfParts) =>
  Array.from({ length: count }, (_, i) => {
    const random = streamOf("kickout-lane-tracker-drawn-1", name, i);
    return { film: make(random), random };
  });
