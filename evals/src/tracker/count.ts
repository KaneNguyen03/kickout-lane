import { FRAME, type Shift, type Tracker } from "@kickout-lane/core";
import type { Belt, Shown } from "./boxes.ts";

export type Counts = {
  readonly parts: number;
  readonly kept: number;
  readonly shared: number;
  readonly lost: number;
  readonly exchanged: number;
  readonly foundAgain: number;
  readonly twoUnderOne: number;
  readonly onNothing: number;
  readonly tracks: number;
};

export type Step = {
  readonly frame: number;
  readonly shown: Shown;
  readonly numbers: readonly (number | null)[];
};

const timeOf = (frame: number) => (frame * 1000) / FRAME.fps;

export const followed = (
  belt: Belt,
  worked: readonly number[],
  tracker: Tracker,
  pictures: readonly Shift[] | null = null,
): readonly Step[] => {
  if (pictures && pictures.length !== worked.length) {
    throw new Error(`${pictures.length} shifts of ${worked.length} frames`);
  }
  return worked.map((frame, i) => {
    const shown = belt.frames.get(frame);
    if (!shown) {
      throw new Error(`frame ${frame} never arrived`);
    }
    const { tracks } = tracker.step(
      timeOf(frame),
      shown.handed.map(({ box }) => box),
      pictures?.[i] ?? null,
    );
    const numberOf = new Map(
      tracks.flatMap(({ box, number, found }) =>
        found ? [[box, number]] : [],
      ),
    );
    return {
      frame,
      shown,
      numbers: shown.handed.map(({ box }) => numberOf.get(box) ?? null),
    };
  });
};

export type Carried = {
  readonly parts: Set<number>;
  readonly round: (readonly number[])[];
  nothing: number;
  boxes: number;
  last: number | null;
};

export const carriedIn = (steps: readonly Step[]) => {
  const carried = new Map<number, Carried>();
  let exchanged = 0;
  for (const { shown, numbers } of steps) {
    const inView = new Set(shown.inView);
    const now: (readonly [Carried, number])[] = [];
    shown.handed.forEach(({ of }, i) => {
      const number = numbers[i];
      if (number === null || number === undefined) {
        return;
      }
      const one = carried.get(number) ?? {
        parts: new Set<number>(),
        round: [],
        nothing: 0,
        boxes: 0,
        last: null,
      };
      carried.set(number, one);
      one.boxes += 1;
      one.nothing += of.length === 0 ? 1 : 0;
      if (of.length > 1) {
        one.round.push(of);
      }
      const [part] = of;
      if (part !== undefined && of.length === 1) {
        exchanged +=
          one.last !== null && one.last !== part && inView.has(one.last)
            ? 1
            : 0;
        one.parts.add(part);
        now.push([one, part]);
      }
    });
    now.forEach(([one, part]) => {
      one.last = part;
    });
  }
  return { carried, exchanged };
};

export const isSharedFor = (part: number, { parts, round, nothing }: Carried) =>
  nothing > 0 ||
  [...parts].some((other) => other !== part) ||
  round.some((of) => !of.includes(part));

export const countsOf = (belt: Belt, steps: readonly Step[]): Counts => {
  const { carried, exchanged } = carriedIn(steps);
  const views = Array.from({ length: belt.parts }, () => ({
    whole: 0,
    named: new Set<number>(),
    nameless: 0,
    ever: new Set<number>(),
  }));
  for (const { shown, numbers } of steps) {
    const whole = new Set(shown.whole);
    shown.handed.forEach(({ of }, i) => {
      const [part] = of;
      const own = part === undefined || of.length > 1 ? undefined : views[part];
      if (!own || part === undefined) {
        return;
      }
      const number = numbers[i] ?? null;
      if (number !== null) {
        own.ever.add(number);
      }
      if (whole.has(part)) {
        own.whole += 1;
        if (number === null) {
          own.nameless += 1;
        } else {
          own.named.add(number);
        }
      }
    });
  }
  const shared = new Set(
    views.filter(({ named }, part) =>
      [...named].some((number) => {
        const one = carried.get(number);
        return one !== undefined && isSharedFor(part, one);
      }),
    ),
  );
  const seen = views.filter(({ whole }) => whole > 0);
  const kept = seen.filter(
    (view) => view.named.size === 1 && view.nameless === 0 && !shared.has(view),
  );
  const all = [...carried.values()];
  return {
    parts: seen.length,
    kept: kept.length,
    shared: shared.size,
    lost: seen.length - kept.length - shared.size,
    exchanged,
    foundAgain: views.filter(({ ever }) => ever.size > 1).length,
    twoUnderOne: all.filter(({ parts }) => parts.size > 1).length,
    onNothing: all.filter(({ nothing, boxes }) => 2 * nothing > boxes).length,
    tracks: all.length,
  };
};
