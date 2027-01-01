import { NARROWEST, cropsFor, liesInside, type LeavingWord } from "./crops.ts";
import {
  NO_EVIDENCE,
  STRANGE,
  VIEWS_NEEDED,
  verdictFrom,
  viewsNeeded,
  withLook,
  type Look,
  type Verdict,
} from "./evidence.ts";
import { QUALITY_WORDS, type Quality, type QualityWord } from "./gate.ts";
import type { Box, Point } from "./scene.ts";
import { ROUNDING, type Tracked } from "./track.ts";

const QUARTER = 1 / 4;
const HELD_AFTER = 3000;
const STOOD_FOR = 1000;
const STRANGE_LOOKS = 3;

export type HoldReason =
  | Exclude<LeavingWord, "enough looks">
  | typeof STRANGE
  | "movement not known"
  | "not sure"
  | "did not move";
export type Said =
  | { readonly verdict: Verdict }
  | { readonly verdict: "HOLD"; readonly reason: HoldReason };
export type Gone = {
  readonly number: number;
  readonly said: Said;
  readonly revised: number;
};

const fresh = () => ({
  evidence: NO_EVIDENCE,
  viewedAt: [] as readonly Point[],
  lastLook: null as { readonly at: number; readonly middle: Point } | null,
  middle: [0, 0] as Point,
  open: false,
  wholeSince: null as number | null,
  whole: 0,
  narrow: 0,
  usable: 0,
  couldBeViews: 0,
  notKnown: 0,
  heldBy: [] as QualityWord[],
  stood: false,
  isStrange: false,
  verdict: null as Verdict | null,
  hold: null as HoldReason | null,
  revised: 0,
});
type Watched = ReturnType<typeof fresh>;

const middleOf = ([x, y, w, h]: Box): Point => [x + w / 2, y + h / 2];

const mostOf = (words: readonly QualityWord[]) => {
  const count = (word: QualityWord) =>
    words.filter((other) => other === word).length;
  return QUALITY_WORDS.reduce<QualityWord>(
    (most, word) => (count(word) > count(most) ? word : most),
    QUALITY_WORDS[0],
  );
};

const reasonFor = (one: Watched): HoldReason => {
  const { views, strange } = one.evidence;
  if (one.isStrange) {
    return STRANGE;
  }
  if (one.whole === 0) {
    return "partly out of view";
  }
  if (2 * one.narrow > one.whole) {
    return "too small";
  }
  if (strange > views) {
    return STRANGE;
  }
  if (one.usable < VIEWS_NEEDED.PASS && one.heldBy.length > 0) {
    return mostOf(one.heldBy);
  }
  if (one.couldBeViews < VIEWS_NEEDED.PASS && one.notKnown > 0) {
    return "movement not known";
  }
  if (views >= VIEWS_NEEDED.PASS) {
    return "not sure";
  }
  return one.stood ? "did not move" : "not enough looks";
};

const saidOf = ({ verdict, hold }: Watched): Said | null =>
  verdict ? { verdict } : hold ? { verdict: "HOLD", reason: hold } : null;

export const verdictsOf = () => {
  const watched = new Map<number, Watched>();
  let now = 0;

  const of = (number: number) => {
    const one = watched.get(number) ?? fresh();
    watched.set(number, one);
    return one;
  };

  return {
    choose: (
      { tracks, between }: Pick<Tracked, "tracks" | "between">,
      at: number,
      { word, notKnown }: Pick<Quality, "word" | "notKnown">,
      crops: number,
    ): readonly number[] => {
      now = at;
      for (const one of watched.values()) {
        one.open = false;
      }
      const canBeView = !word && !notKnown.includes("moving");
      for (const { number, box, found, began } of tracks) {
        const one = of(number);
        const isNarrow = box[2] < NARROWEST;
        one.middle = middleOf(box);
        const [x, y] = one.middle;
        const isElsewhere = [
          ...one.viewedAt,
          ...(one.lastLook ? [one.lastLook.middle] : []),
        ].every(
          (before) =>
            Math.hypot(x - before[0], y - before[1]) >= QUARTER * box[2],
        );
        if (found && liesInside(box)) {
          one.open = !isNarrow && isElsewhere && canBeView;
          one.wholeSince ??= at;
          one.whole += 1;
          one.narrow += isNarrow ? 1 : 0;
          one.usable += isNarrow || word ? 0 : 1;
          one.couldBeViews += canBeView ? 1 : 0;
          one.notKnown += canBeView ? 0 : 1;
          if (word) {
            one.heldBy.push(word);
          }
          one.stood =
            !isElsewhere &&
            at - (one.lastLook?.at ?? at) >= STOOD_FOR - ROUNDING;
        }
        if (
          one.hold ||
          at - (one.wholeSince ?? began) >= HELD_AFTER - ROUNDING
        ) {
          one.hold = reasonFor(one);
        }
      }
      const asking = tracks.flatMap((track) => {
        const { open, verdict, evidence } = of(track.number);
        return open && !verdict
          ? [{ ...track, needs: viewsNeeded(evidence) }]
          : [];
      });
      const isLast = ({ number }: { number: number }) => of(number).isStrange;
      const first = cropsFor(
        asking.filter((track) => !isLast(track)),
        crops,
        between,
      );
      return [
        ...first,
        ...cropsFor(asking.filter(isLast), crops - first.length, between),
      ];
    },

    looked: (number: number, look: Look) => {
      const one = of(number);
      if (!one.open) {
        return;
      }
      one.open = false;
      one.lastLook = { at: now, middle: one.middle };
      one.evidence = withLook(one.evidence, look);
      const { strange, views } = one.evidence;
      if (look === STRANGE) {
        if (strange >= STRANGE_LOOKS && strange > views) {
          one.isStrange = true;
          one.hold = STRANGE;
        }
        return;
      }
      one.viewedAt = [...one.viewedAt, one.middle];
      const verdict = verdictFrom(one.evidence, one.verdict);
      one.revised += one.verdict && verdict !== one.verdict ? 1 : 0;
      one.verdict = verdict;
    },

    told: (number: number) => {
      const one = watched.get(number) ?? fresh();
      const { views, sum } = one.evidence;
      return { said: saidOf(one), revised: one.revised, views, sum };
    },

    leave: (ended: readonly number[]): readonly Gone[] =>
      ended.map((number) => {
        const one = of(number);
        watched.delete(number);
        const said: Said = one.verdict
          ? { verdict: one.verdict }
          : { verdict: "HOLD", reason: reasonFor(one) };
        return { number, said, revised: one.revised };
      }),
  };
};
