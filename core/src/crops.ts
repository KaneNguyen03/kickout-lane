import { QUALITY_WORDS, type QualityWord } from "./gate.ts";
import { FRAME, type Box } from "./scene.ts";
import { ROUNDING, type Track, type Tracked } from "./track.ts";

export const NARROWEST = 64;
export const LOOKS_BEFORE_ONE_KNOWS = 4;
const INSIDE = 1;

export type LeavingWord =
  | QualityWord
  | "partly out of view"
  | "too small"
  | "not enough looks"
  | "enough looks";

export type Asking = Pick<
  Track,
  "number" | "box" | "speed" | "found" | "lot"
> & {
  readonly needs: number;
};

export const liesInside = ([x, y, w, h]: Box) =>
  x >= INSIDE &&
  y >= INSIDE &&
  x + w <= FRAME.width - INSIDE &&
  y + h <= FRAME.height - INSIDE;

export const framesLeft = (
  { box, speed }: Pick<Track, "box" | "speed">,
  between: number | null,
) => {
  if (!liesInside(box)) {
    return 0;
  }
  if (between === null) {
    return Infinity;
  }
  const [x, y, w, h] = box;
  const untilTheBorder = (
    low: number,
    size: number,
    end: number,
    v: number | null,
  ) =>
    v === null || v === 0
      ? Infinity
      : v > 0
        ? (end - INSIDE - low - size) / v
        : (low - INSIDE) / -v;
  const ms = Math.min(
    untilTheBorder(x, w, FRAME.width, speed[0]),
    untilTheBorder(y, h, FRAME.height, speed[1]),
  );
  return 1 + Math.floor((ms + ROUNDING) / between);
};

export const cropsFor = (
  asking: readonly Asking[],
  crops: number,
  between: number | null,
  narrowest: number = NARROWEST,
): readonly number[] =>
  asking
    .filter(
      ({ found, box, needs }) =>
        found && needs > 0 && box[2] >= narrowest && liesInside(box),
    )
    .map((track) => {
      const left = framesLeft(track, between);
      return { ...track, left, canReach: left >= track.needs };
    })
    .sort(
      (a, b) =>
        Number(b.canReach) - Number(a.canReach) ||
        a.needs - b.needs ||
        (a.left === b.left ? 0 : a.left - b.left) ||
        a.lot - b.lot,
    )
    .slice(0, crops)
    .map(({ number }) => number);

type Watched = {
  looks: number;
  needed: number;
  whole: number;
  narrow: number;
  usable: number;
  readonly held: QualityWord[];
};

const mostOf = (words: readonly QualityWord[]) => {
  const counts = QUALITY_WORDS.map(
    (word) => words.filter((other) => other === word).length,
  );
  return QUALITY_WORDS[counts.indexOf(Math.max(...counts))];
};

const wordFor = ({
  looks,
  needed,
  whole,
  narrow,
  usable,
  held,
}: Watched): LeavingWord => {
  if (whole === 0) {
    return "partly out of view";
  }
  if (2 * narrow > whole) {
    return "too small";
  }
  if (looks >= needed) {
    return "enough looks";
  }
  return usable >= needed || held.length === 0
    ? "not enough looks"
    : (mostOf(held) ?? "not enough looks");
};

export type Left = { readonly number: number; readonly word: LeavingWord };

export const looksOf = () => {
  const watched = new Map<number, Watched>();
  const of = (number: number) => {
    const one = watched.get(number) ?? {
      looks: 0,
      needed: LOOKS_BEFORE_ONE_KNOWS,
      whole: 0,
      narrow: 0,
      usable: 0,
      held: [],
    };
    watched.set(number, one);
    return one;
  };
  return {
    choose: (
      { tracks, between }: Pick<Tracked, "tracks" | "between">,
      held: QualityWord | null,
      crops: number,
    ): readonly number[] => {
      for (const { number, box, found } of tracks) {
        const one = of(number);
        if (found && liesInside(box)) {
          const narrow = box[2] < NARROWEST;
          one.whole += 1;
          one.narrow += narrow ? 1 : 0;
          one.usable += narrow || held ? 0 : 1;
          if (held) {
            one.held.push(held);
          }
        }
      }
      const asking = tracks.map((track) => {
        const { needed, looks } = of(track.number);
        return { ...track, needs: needed - looks };
      });
      return held ? [] : cropsFor(asking, crops, between);
    },
    looked: (number: number, needed: number) => {
      const one = of(number);
      one.looks += 1;
      one.needed = needed;
    },
    leave: (ended: readonly number[]): readonly Left[] =>
      ended.map((number) => {
        const word = wordFor(of(number));
        watched.delete(number);
        return { number, word };
      }),
  };
};
