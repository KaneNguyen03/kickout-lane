import { FRAME, type Shift, type Tracker } from "@kickout-lane/core";
import {
  boxesAt,
  everyNth,
  numbersOfParts,
  shown,
  type DrawnPart,
  type Film,
} from "./drawn.ts";

const FPS = FRAME.fps;
const even =
  (from: number, speed: number, y = 360) =>
  (t: number) =>
    [from + speed * t, y] as const;
const part = (
  w: number,
  h: number,
  middleAt: DrawnPart["middleAt"],
  more: Pick<DrawnPart, "from" | "until"> = {},
): DrawnPart => ({ w, h, middleAt, ...more });
const row = (count: number, middleAt: (i: number) => DrawnPart["middleAt"]) =>
  Array.from({ length: count }, (_, i) => part(130, 110, middleAt(i)));

const travelled =
  (speedAt: (frame: number) => number) =>
  (frame: number): number => {
    let total = 0;
    for (let t = 0; t < frame; t += 1) {
      total += speedAt(t);
    }
    return total;
  };

const stopping = travelled((t) => (t >= 40 && t < 40 + FPS ? 0 : 20));
const stepping = travelled((t) => (Math.floor(t / 10) % 2 === 0 ? 24 : 0));
const still = () => 0;
const waving = (t: number) =>
  [
    640 + 420 * Math.sin((2 * Math.PI * t) / 75),
    360 + 150 * Math.sin((2 * Math.PI * t) / 47),
  ] as const;

export type Drawn = {
  readonly name: string;
  readonly film: Film;
  readonly travelled: (frame: number) => number;
  readonly misread?: number;
};

const swapped = (ms: number): Drawn => {
  const gap = Math.round((ms * FPS) / 1000);
  return {
    travelled: still,
    name: `a part taken away, another on its place after ${ms} ms`,
    film: {
      parts: [
        part(240, 200, () => [640, 360], { until: 40 }),
        part(230, 210, () => [645, 355], { from: 40 + gap }),
      ],
      frames: 110,
    },
  };
};

export const DRAWN: readonly Drawn[] = [
  {
    travelled: still,
    name: "a hand that brings one part, turns back and stops",
    film: {
      parts: [
        part(260, 200, (t) =>
          t < 30
            ? [-130 + 30 * t, 360]
            : t < 55
              ? [770 - 24 * (t - 30), 360 + 4 * (t - 30)]
              : [170, 460],
        ),
      ],
      frames: 90,
    },
  },
  {
    travelled: still,
    name: "a hand that waves one part about, up to 40 px a frame",
    film: { parts: [part(260, 200, waving)], frames: 150 },
  },
  {
    travelled: stopping,
    name: "a belt that stops for a second and runs on",
    film: {
      parts: row(8, (i) => (t) => [-100 - 190 * i + stopping(t), 300]),
      frames: 170,
    },
  },
  {
    travelled: stepping,
    name: "a belt that goes by steps, ten frames on and ten off",
    film: {
      parts: row(8, (i) => (t) => [-100 - 190 * i + stepping(t), 300]),
      frames: 210,
    },
  },
  {
    travelled: still,
    name: "two parts at 12 and 26 px a frame, one overtaking the other beside it",
    film: {
      parts: [
        part(180, 150, even(150, 12, 250)),
        part(180, 150, even(-200, 26, 420)),
      ],
      frames: 110,
    },
  },
  {
    travelled: still,
    name: "the same two, one passing over the other",
    film: {
      parts: [
        part(180, 150, even(150, 12, 330)),
        part(180, 150, even(-200, 26, 390)),
      ],
      frames: 110,
    },
  },
  ...[100, 300, 500, 900].map(swapped),
  {
    travelled: (frame) => 21 * frame,
    misread: -170,
    name: "a row of like parts whose shift the picture reads one place wrong and calls sure",
    film: {
      parts: row(9, (i) => even(-100 - 170 * i, 21, 300)),
      frames: 140,
    },
  },
];

export type Told = {
  readonly name: string;
  readonly parts: number;
  readonly numbers: number;
  readonly kept: number;
  readonly shared: number;
};

const pictureOf =
  ({ travelled: at, misread = 0 }: Drawn, frames: readonly number[]) =>
  (i: number): Shift | null => {
    const [before, now] = [frames[i - 1], frames[i]];
    return before === undefined || now === undefined
      ? null
      : { dx: at(now) - at(before) + misread, dy: 0, sure: 3 };
  };

export const toldOf = (
  drawn: Drawn,
  apart: number,
  tracker: Tracker,
  withPicture: boolean,
): Told => {
  const { name, film } = drawn;
  const frames = everyNth(film.frames, apart);
  const numbers = numbersOfParts(
    shown(
      tracker,
      film,
      frames,
      (frame) => boxesAt(film, frame),
      withPicture ? pictureOf(drawn, frames) : undefined,
    ),
  );
  const all = [...numbers.values()].flatMap((own) => [...new Set(own)]);
  const twice = new Set(all.filter((one, i) => all.indexOf(one) !== i));
  const own = [...numbers.values()];
  return {
    name,
    parts: own.length,
    numbers: new Set(all).size,
    kept: own.filter(
      ([one = 0, ...rest]) => rest.length === 0 && !twice.has(one),
    ).length,
    shared: own.filter((one) => one.some((number) => twice.has(number))).length,
  };
};
