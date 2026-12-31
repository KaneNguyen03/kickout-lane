import {
  trackerOf,
  type Box,
  type Form,
  type Pairing,
  type Tracker,
  type Tracking,
} from "@kickout-lane/core";

export type Numbers = Omit<Tracking, "form"> & { readonly reach: number };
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
  reach: 100,
};
export const GRID = {
  least: [0.1, 0.2, 0.3, 0.4, 0.5],
  coast: [200, 333, 500, 750, 1000],
  begins: [1, 2],
  speedOver: [133, 267, 533],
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
                  speed: null,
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

const NEVER = 1e6;

export const greatestSum: Pairing = (pairs) => {
  const tracks = [...new Set(pairs.map(({ track }) => track))];
  const boxes = [...new Set(pairs.map(({ box }) => box))];
  const scoreOf = new Map(
    pairs.map(({ track, box, score }) => [`${track}/${box}`, score]),
  );
  const size = Math.max(tracks.length, boxes.length);
  const price = (row: number, column: number) => {
    const score = scoreOf.get(`${tracks[row]}/${boxes[column]}`);
    return score === undefined ? 0 : -score;
  };
  const u = Array.from({ length: size + 1 }, () => 0);
  const v = Array.from({ length: size + 1 }, () => 0);
  const rowAt = Array.from({ length: size + 1 }, () => 0);
  for (let row = 1; row <= size; row += 1) {
    const way = Array.from({ length: size + 1 }, () => 0);
    const least = Array.from({ length: size + 1 }, () => NEVER);
    const used = Array.from({ length: size + 1 }, () => false);
    rowAt[0] = row;
    let column = 0;
    do {
      used[column] = true;
      const at = rowAt[column] ?? 0;
      let delta = NEVER;
      let next = 0;
      for (let j = 1; j <= size; j += 1) {
        if (used[j]) {
          continue;
        }
        const now = price(at - 1, j - 1) - (u[at] ?? 0) - (v[j] ?? 0);
        if (now < (least[j] ?? NEVER)) {
          least[j] = now;
          way[j] = column;
        }
        if ((least[j] ?? NEVER) < delta) {
          delta = least[j] ?? NEVER;
          next = j;
        }
      }
      for (let j = 0; j <= size; j += 1) {
        if (used[j]) {
          const own = rowAt[j] ?? 0;
          u[own] = (u[own] ?? 0) + delta;
          v[j] = (v[j] ?? 0) - delta;
        } else {
          least[j] = (least[j] ?? NEVER) - delta;
        }
      }
      column = next;
    } while (rowAt[column] !== 0);
    do {
      const from = way[column] ?? 0;
      rowAt[column] = rowAt[from] ?? 0;
      column = from;
    } while (column !== 0);
  }
  return pairs.filter(
    ({ track, box }) =>
      rowAt[boxes.indexOf(box) + 1] === tracks.indexOf(track) + 1,
  );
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
        pairing === "greatest sum" ? greatestSum : undefined,
      );
};

export const nameOf = ({
  form: name,
  pairing,
  numbers: { least, reach, coast, begins, speedOver },
}: Candidate) =>
  [
    name,
    name === CENTRE ? `reach ${reach}` : `least ${least}`,
    `coast ${coast}`,
    `begins ${begins}`,
    ...(name === CENTRE || name === STILL ? [] : [`speed over ${speedOver}`]),
    ...(pairing === "greatest sum" ? [pairing] : []),
  ].join(", ");
