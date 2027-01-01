import {
  bestFirst,
  trackerOf,
  type Box,
  type Form,
  type Tracker,
  type Tracking,
} from "@kickout-lane/core";
import { greatestSum } from "./greatest.ts";

export type Numbers = Omit<Tracking, "form"> & {
  readonly reach: number;
};
export type Candidate = {
  readonly form: string;
  readonly pairing: "best first" | "greatest sum";
  readonly numbers: Numbers;
};

export const START: Numbers = {
  least: 0.3,
  coast: 333,
  begins: 1,
  speedOver: 267,
  ownSpeed: "at once",
  carries: false,
  reach: 100,
};
export const GRID = {
  least: [0.1, 0.2, 0.3, 0.4, 0.5],
  coast: [200, 333, 500, 750, 1000],
  begins: [1, 2],
  speedOver: [133, 267, 533],
  ownSpeed: ["at once", "after half the window", "after the longest"],
  reach: [50, 100, 150, 200, 300],
} as const;

const form = (
  guess: Form["guess"],
  election: Form["election"] = "never",
  proposed: Form["proposed"] = "by the boxes",
): Form => ({ guess, election, proposed });

export const CENTRE = "centre";
export const STILL = "still";
export const FORMS: Readonly<Record<string, Form | null>> = {
  [CENTRE]: null,
  [STILL]: form("still"),
  own: form("own"),
  others: form("others"),
  "first by boxes": form("others", "first"),
  "always by boxes": form("others", "always"),
  "first by picture": form("others", "first", "by the picture"),
  "always by picture": form("others", "always", "by the picture"),
  "always by both": form("others", "always", "by both"),
};
export const SIMPLEST_FIRST = Object.keys(FORMS);

const centreOf = ([x, y, w, h]: Box) => [x + w / 2, y + h / 2] as const;

export const nearestCentre = ({
  coast,
  begins,
  reach,
}: Pick<Numbers, "coast" | "begins" | "reach">): Tracker => {
  type One = {
    number: number | null;
    readonly began: number;
    at: number;
    box: Box;
    times: number;
  };
  let known: One[] = [];
  let numbers = 0;
  return {
    step: (at, given) => {
      const old = known.filter((one) => at - one.at > coast);
      known = known.filter((one) => at - one.at <= coast);
      const pairs = known
        .flatMap((one) =>
          given.map((box) => {
            const [a, b] = [centreOf(one.box), centreOf(box)];
            return { one, box, away: Math.hypot(a[0] - b[0], a[1] - b[1]) };
          }),
        )
        .filter(({ away }) => away <= reach)
        .sort((a, b) => a.away - b.away);
      const found = new Set<One>();
      const taken = new Set<Box>();
      for (const { one, box } of pairs) {
        if (!found.has(one) && !taken.has(box)) {
          found.add(one);
          taken.add(box);
          Object.assign(one, { at, box, times: one.times + 1 });
        }
      }
      for (const box of given.filter((one) => !taken.has(one))) {
        const one: One = { number: null, began: at, at, box, times: 1 };
        known.push(one);
        found.add(one);
      }
      known.forEach((one) => {
        if (one.number === null && one.times >= begins) {
          numbers += 1;
          one.number = numbers;
        }
      });
      return {
        tracks: known.flatMap((one) =>
          one.number === null
            ? []
            : [
                {
                  number: one.number,
                  began: one.began,
                  box: one.box,
                  found: found.has(one),
                  speed: [null, null],
                  lot: 0,
                },
              ],
        ),
        between: null,
        ended: old.flatMap(({ number }) => (number === null ? [] : [number])),
      };
    },
    end: () => known.flatMap(({ number }) => (number === null ? [] : [number])),
  };
};

export const trackerFor = ({
  form: name,
  numbers,
  pairing,
}: Candidate): Tracker => {
  const chosen = FORMS[name];
  if (chosen === undefined) {
    throw new Error(`no candidate is called ${name}`);
  }
  return chosen === null
    ? nearestCentre(numbers)
    : trackerOf(
        { form: chosen, ...numbers },
        pairing === "greatest sum" ? greatestSum : bestFirst,
      );
};

export const nameOf = ({
  form: name,
  pairing,
  numbers: { least, reach, coast, begins, speedOver, ownSpeed, carries },
}: Candidate) =>
  [
    name,
    name === CENTRE ? `reach ${reach}` : `least ${least}`,
    `coast ${coast}`,
    `begins ${begins}`,
    ...(name === CENTRE || name === STILL ? [] : [`speed over ${speedOver}`]),
    ...(ownSpeed === "at once" ? [] : [`own speed ${ownSpeed}`]),
    ...(pairing === "greatest sum" ? [pairing] : []),
    ...(carries ? ["carries the shift"] : []),
  ].join(", ");
