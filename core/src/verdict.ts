import { cropsFor, liesInside, looksOf, type LeavingWord } from "./crops.ts";
import {
  NO_EVIDENCE,
  VIEWS_NEEDED,
  verdictFrom,
  viewsNeeded,
  withView,
  type Verdict,
  type View,
} from "./evidence.ts";
import type { Quality } from "./gate.ts";
import type { Box, Point } from "./scene.ts";
import { ROUNDING, type Tracked } from "./track.ts";

const QUARTER = 1 / 4;
const HELD_AFTER = 3000;
const STOOD_FOR = 1000;
const STRANGE_LOOKS = 3;
const STRANGE = "not a known part";

export type Look = View | typeof STRANGE;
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
  strange: 0,
  middle: [0, 0] as Point,
  lastLook: null as { readonly at: number; readonly middle: Point } | null,
  open: false,
  wholeSince: null as number | null,
  couldBeViews: 0,
  notKnown: 0,
  stood: false,
  said: null as Said | null,
  revised: 0,
});
type Watched = ReturnType<typeof fresh>;

const middleOf = ([x, y, w, h]: Box): Point => [x + w / 2, y + h / 2];

const verdictIn = ({ said }: Watched) =>
  said && said.verdict !== "HOLD" ? said.verdict : null;

const isStrange = ({ strange, evidence }: Watched) =>
  strange >= STRANGE_LOOKS && strange > evidence.views;

const needsOf = (one: Watched) =>
  verdictIn(one) || isStrange(one) ? 0 : viewsNeeded(one.evidence);

const reasonFor = (
  { evidence: { views }, strange, couldBeViews, notKnown, stood }: Watched,
  word: LeavingWord,
): HoldReason => {
  if (word === "partly out of view" || word === "too small") {
    return word;
  }
  if (strange > views) {
    return STRANGE;
  }
  if (word !== "not enough looks" && word !== "enough looks") {
    return word;
  }
  if (couldBeViews < VIEWS_NEEDED.PASS && notKnown > 0) {
    return "movement not known";
  }
  if (views >= VIEWS_NEEDED.PASS) {
    return "not sure";
  }
  return stood ? "did not move" : "not enough looks";
};

export const verdictsOf = () => {
  const watched = new Map<number, Watched>();
  const looks = looksOf();
  let now = 0;

  const of = (number: number) => {
    const one = watched.get(number) ?? fresh();
    watched.set(number, one);
    return one;
  };
  const held = (number: number): Said => {
    const [left] = looks.leave([number]);
    const word = left?.word ?? "not enough looks";
    return { verdict: "HOLD", reason: reasonFor(of(number), word) };
  };

  return {
    choose: (
      { tracks, between }: Pick<Tracked, "tracks" | "between">,
      at: number,
      { word, notKnown }: Pick<Quality, "word" | "notKnown">,
      crops: number,
    ): readonly number[] => {
      now = at;
      looks.choose({ tracks, between }, word, 0);
      const canBeView = !word && !notKnown.includes("moving");
      for (const { number, box, found, began } of tracks) {
        const one = of(number);
        const whole = found && liesInside(box);
        one.middle = middleOf(box);
        const moved =
          !one.lastLook ||
          Math.hypot(
            one.middle[0] - one.lastLook.middle[0],
            one.middle[1] - one.lastLook.middle[1],
          ) >=
            QUARTER * box[2];
        one.open = whole && moved && canBeView;
        if (whole) {
          one.wholeSince ??= at;
          one.couldBeViews += canBeView ? 1 : 0;
          one.notKnown += canBeView || word ? 0 : 1;
          one.stood =
            !moved && at - (one.lastLook?.at ?? at) >= STOOD_FOR - ROUNDING;
        }
        if (at - (one.wholeSince ?? began) >= HELD_AFTER - ROUNDING) {
          one.said ??= held(number);
        }
      }
      const asking = tracks
        .filter(({ number }) => of(number).open)
        .map((track) => ({ ...track, needs: needsOf(of(track.number)) }));
      return cropsFor(asking, crops, between);
    },

    looked: (number: number, look: Look) => {
      const one = of(number);
      if (!one.open) {
        return;
      }
      one.open = false;
      one.lastLook = { at: now, middle: one.middle };
      if (look === STRANGE) {
        one.strange += 1;
        if (isStrange(one)) {
          one.said ??= { verdict: "HOLD", reason: STRANGE };
        }
      } else {
        one.evidence = withView(one.evidence, look);
        const before = verdictIn(one);
        const verdict = verdictFrom(one.evidence, before);
        if (verdict && verdict !== before) {
          one.revised += before ? 1 : 0;
          one.said = { verdict };
        }
      }
      const given = one.evidence.views + one.strange;
      looks.looked(number, given + needsOf(one));
    },

    told: (number: number) => {
      const { said, evidence, revised } = watched.get(number) ?? fresh();
      return { said, revised, views: evidence.views, sum: evidence.sum };
    },

    leave: (ended: readonly number[]): readonly Gone[] =>
      ended.map((number) => {
        const atLast = held(number);
        const { said, revised } = of(number);
        watched.delete(number);
        return { number, said: said ?? atLast, revised };
      }),
  };
};
