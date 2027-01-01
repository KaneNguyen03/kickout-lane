import { greatestSum } from "./greatest.ts";
import { SURE } from "./quality.ts";
import { seedOf } from "./random.ts";
import { FRAME, type Box } from "./scene.ts";

export type Shift = {
  readonly dx: number | null;
  readonly dy: number | null;
  readonly sure: number | null;
};
export type Speed = readonly [across: number, down: number];
export type KnownSpeed = readonly [across: number | null, down: number | null];

export type Track = {
  readonly number: number;
  readonly began: number;
  readonly box: Box;
  readonly found: boolean;
  readonly speed: KnownSpeed;
  readonly lot: number;
};

export type Form = {
  readonly guess: "still" | "own" | "others";
  readonly election: "never" | "first" | "always";
  readonly proposed: "by the boxes" | "by the picture" | "by both";
};

export type Tracking = {
  readonly form: Form;
  readonly pairing: "best first" | "greatest sum";
  readonly least: number;
  readonly coast: number;
  readonly begins: 1 | 2;
  readonly speedOver: number;
  readonly ownSpeed: "at once" | "after half the window" | "after the longest";
  readonly carries: boolean;
};

export type Tracked = {
  readonly tracks: readonly Track[];
  readonly between: number | null;
  readonly ended: readonly number[];
};

export type Tracker = {
  readonly step: (
    at: number,
    boxes: readonly Box[],
    picture?: Shift | null,
  ) => Tracked;
  readonly end: () => readonly number[];
};

export type Pair = {
  readonly track: number;
  readonly box: number;
  readonly score: number;
};
export type Pairing = (pairs: readonly Pair[]) => readonly Pair[];

type Axis = 0 | 1;
type Times = readonly [across: number, down: number];
type Common = { readonly speed: KnownSpeed; readonly ownFrom: Times };
type Size = readonly [width: number | null, height: number | null];
type Sight = { readonly at: number; readonly box: Box };
type Known = {
  number: number | null;
  readonly began: number;
  readonly from: Box;
  readonly lot: number;
  last: Sight;
  lately: number;
  seen: readonly Sight[];
  times: number;
  speed: KnownSpeed;
  readOver: Times;
  carried: Speed;
  size: Size;
};
type Reach = {
  lowFrom: number;
  lowTo: number;
  highFrom: number;
  highTo: number;
  inView: number;
};
type Place = readonly [across: Reach, down: Reach];

const ENDS = [FRAME.width, FRAME.height] as const;
const NOWHERE: Speed = [0, 0];
const FRAME_MS = 1000 / FRAME.fps;
const AT_THE_BORDER = 8;
const TWO_SIDES_APART = 20;
const SURELY_SEEN = 1 / 2;
const GONE = 1 / 8;
const HELD_WITHIN = 3 / 4;
const FASTEST = 45 / FRAME_MS;
const SHAKEN = 100;
const ASKED = 4;
const FAR_COSTS = 1 / 2;
const PACE_OVER = 5;
const EXACT = 1 - 1e-9;
export const ROUNDING = 1e-3;

const lowOf = (box: Box, axis: Axis) => box[axis];
const highOf = (box: Box, axis: Axis) => box[axis] + box[axis === 0 ? 2 : 3];
const isFree = (at: number, axis: Axis) =>
  at > AT_THE_BORDER && at < ENDS[axis] - AT_THE_BORDER;
const isCut = (box: Box) =>
  !isFree(lowOf(box, 0), 0) ||
  !isFree(highOf(box, 0), 0) ||
  !isFree(lowOf(box, 1), 1) ||
  !isFree(highOf(box, 1), 1);
const nearestIn = (from: number, to: number, value: number) =>
  Math.min(to, Math.max(from, value));
const lengthIn = (low: number, high: number, end: number) =>
  Math.max(0, Math.min(end, high) - Math.max(0, low));

const shareInFrame = ([x, y, w, h]: Box) =>
  w * h > 0
    ? (lengthIn(x, x + w, ENDS[0]) * lengthIn(y, y + h, ENDS[1])) / (w * h)
    : 0;

const middleOf = (values: readonly number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 === 1
    ? (sorted[half] ?? 0)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
};

const byPlace = (a: Box, b: Box) =>
  a[1] - b[1] || a[3] - b[3] || a[2] - b[2] || a[0] - b[0];

const fromTheMiddle = (box: Box, axis: Axis) =>
  Math.abs((lowOf(box, axis) + highOf(box, axis) - ENDS[axis]) / 2);

const byTheMiddle = (a: Box, b: Box) =>
  fromTheMiddle(a, 1) - fromTheMiddle(b, 1) ||
  a[3] - b[3] ||
  a[2] - b[2] ||
  fromTheMiddle(a, 0) - fromTheMiddle(b, 0) ||
  byPlace(a, b);

const lotOf = (at: number, box: Box) =>
  seedOf(
    [at, fromTheMiddle(box, 1), box[2], box[3]]
      .map((value) => value.toFixed(1))
      .join("/"),
  )[0];

const movedAlong = (
  from: Box,
  to: Box,
  axis: Axis,
  expected: number | null,
) => {
  const [a, b, c, d] = [
    lowOf(from, axis),
    lowOf(to, axis),
    highOf(from, axis),
    highOf(to, axis),
  ];
  const low = isFree(a, axis) && isFree(b, axis) ? b - a : null;
  const high = isFree(c, axis) && isFree(d, axis) ? d - c : null;
  if (low === null || high === null) {
    const only = low ?? high;
    return only !== null &&
      expected !== null &&
      Math.abs(only - expected) > TWO_SIDES_APART
      ? null
      : only;
  }
  if (Math.abs(low - high) <= TWO_SIDES_APART || expected === null) {
    return (low + high) / 2;
  }
  return Math.abs(low - expected) <= Math.abs(high - expected) ? low : high;
};

const nowhere = (): Place => [
  { lowFrom: 0, lowTo: 0, highFrom: 0, highTo: 0, inView: 0 },
  { lowFrom: 0, lowTo: 0, highFrom: 0, highTo: 0, inView: 0 },
];

const reachInto = (
  reach: Reach,
  box: Box,
  axis: Axis,
  moved: number,
  size: number | null,
) => {
  const end = ENDS[axis];
  const low = lowOf(box, axis);
  const high = highOf(box, axis);
  const lowFree = isFree(low, axis);
  const highFree = isFree(high, axis);
  let lowFrom = low + moved;
  let lowTo = lowFrom;
  let highFrom = high + moved;
  let highTo = highFrom;
  if (!lowFree && highFree && size !== null) {
    lowFrom = lowTo = highFrom - size;
  } else if (!lowFree) {
    lowFrom = 0;
    lowTo = Math.max(0, moved);
  }
  if (!highFree && lowFree && size !== null) {
    highFrom = highTo = low + moved + size;
  } else if (!highFree) {
    highFrom = Math.min(end, end + moved);
    highTo = end;
  }
  const wholeLow = lowFree || size === null ? lowFrom : highFrom - size;
  const wholeHigh = highFree || size === null ? highTo : lowTo + size;
  const length = wholeHigh - wholeLow;
  reach.lowFrom = nearestIn(0, end, lowFrom);
  reach.lowTo = nearestIn(0, end, lowTo);
  reach.highFrom = nearestIn(0, end, highFrom);
  reach.highTo = nearestIn(0, end, highTo);
  reach.inView = length > 0 ? lengthIn(wholeLow, wholeHigh, end) / length : 0;
};

const placeInto = (
  place: Place,
  box: Box,
  across: number,
  down: number,
  [width, height]: Size,
): Place => {
  reachInto(place[0], box, 0, across, width);
  reachInto(place[1], box, 1, down, height);
  return place;
};

const inViewAt = ([across, down]: Place) => across.inView * down.inView;

const boxAt = ([across, down]: Place): Box => [
  across.lowFrom,
  down.lowFrom,
  across.highTo - across.lowFrom,
  down.highTo - down.lowFrom,
];

const lowLike = (
  { lowFrom, lowTo, highFrom, highTo }: Reach,
  low: number,
  length: number,
) => nearestIn(lowFrom, lowTo, highFrom === highTo ? highFrom - length : low);
const highLike = (
  { lowFrom, lowTo, highFrom, highTo }: Reach,
  high: number,
  length: number,
) => nearestIn(highFrom, highTo, lowFrom === lowTo ? lowFrom + length : high);

const agreement = ([across, down]: Place, [x, y, w, h]: Box) => {
  const top = lowLike(down, y, h);
  const bottom = highLike(down, y + h, h);
  const tall = Math.min(bottom, y + h) - Math.max(top, y);
  if (tall <= 0) {
    return 0;
  }
  const left = lowLike(across, x, w);
  const right = highLike(across, x + w, w);
  const wide = Math.min(right, x + w) - Math.max(left, x);
  if (wide <= 0) {
    return 0;
  }
  const shared = wide * tall;
  return shared / ((right - left) * (bottom - top) + w * h - shared);
};

const sharedBy = (a: Box, b: Box) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
const areaOf = ([, , w, h]: Box) => w * h;

const overlapOf = (a: Box, b: Box) => {
  const shared = sharedBy(a, b);
  return shared / (areaOf(a) + areaOf(b) - shared);
};

const roundBoth = (a: Box, b: Box): Box => {
  const left = Math.min(a[0], b[0]);
  const top = Math.min(a[1], b[1]);
  return [
    left,
    top,
    Math.max(a[0] + a[2], b[0] + b[2]) - left,
    Math.max(a[1] + a[3], b[1] + b[3]) - top,
  ];
};

const awayFrom = ([across, down]: Place, [x, y, w, h]: Box) =>
  Math.hypot(
    lowLike(across, x, w) + highLike(across, x + w, w) - 2 * x - w,
    lowLike(down, y, h) + highLike(down, y + h, h) - 2 * y - h,
  ) / 2;

const farthestIn = (ms: number) => Math.max(SHAKEN, FASTEST * ms);

const couldBe = ([across, down]: Place, [x, y, w, h]: Box): Box => {
  const left = nearestIn(across.lowFrom, across.lowTo, x);
  const top = nearestIn(down.lowFrom, down.lowTo, y);
  return [
    left,
    top,
    nearestIn(across.highFrom, across.highTo, x + w) - left,
    nearestIn(down.highFrom, down.highTo, y + h) - top,
  ];
};

const atLeastAt = ([across, down]: Place): Box => [
  across.lowTo,
  down.lowTo,
  Math.max(0, across.highFrom - across.lowTo),
  Math.max(0, down.highFrom - down.lowTo),
];

type Lined = {
  readonly boxes: readonly Box[];
  readonly order: readonly number[];
  readonly lefts: readonly number[];
  readonly widest: number;
};

const linedUp = (boxes: readonly Box[]): Lined => {
  const leftOf = (i: number) => boxes[i]?.[0] ?? Infinity;
  const order = boxes.map((_, i) => i).sort((a, b) => leftOf(a) - leftOf(b));
  return {
    boxes,
    order,
    lefts: order.map(leftOf),
    widest: Math.max(0, ...boxes.map(([, , w]) => w)),
  };
};

const acrossFrom = (
  [{ lowFrom, highTo }]: Place,
  { boxes, order, lefts, widest }: Lined,
  meet: (box: Box, index: number) => void,
) => {
  let from = 0;
  let to = order.length;
  while (from < to) {
    const half = (from + to) >> 1;
    if ((lefts[half] ?? Infinity) <= lowFrom - widest) {
      from = half + 1;
    } else {
      to = half;
    }
  }
  for (let at = from; (lefts[at] ?? Infinity) < highTo; at += 1) {
    const index = order[at] ?? -1;
    const box = boxes[index];
    if (box) {
      meet(box, index);
    }
  }
};

export const bestFirst: Pairing = (pairs) => {
  const tracks = new Set<number>();
  const boxes = new Set<number>();
  return [...pairs]
    .sort((a, b) => b.score - a.score || a.track - b.track || a.box - b.box)
    .filter(({ track, box }) => {
      if (tracks.has(track) || boxes.has(box)) {
        return false;
      }
      tracks.add(track);
      boxes.add(box);
      return true;
    });
};

export const trackerOf = ({
  form,
  pairing,
  least,
  coast,
  begins,
  speedOver,
  ownSpeed,
  carries,
}: Tracking): Tracker => {
  const paired: Pairing = pairing === "greatest sum" ? greatestSum : bestFirst;
  let known: readonly Known[] = [];
  let numbers = 0;
  let times: readonly number[] = [];
  const voting = nowhere();

  const commonSpeed = (): Common => {
    const ownFrom = (axis: Axis) => {
      const longest = Math.max(
        0,
        ...known.map(({ readOver }) => readOver[axis]),
      );
      return {
        "at once": 0,
        "after half the window": Math.min(speedOver / 2, longest),
        "after the longest": longest,
      }[ownSpeed];
    };
    const from: Times = [ownFrom(0), ownFrom(1)];
    const along = (axis: Axis) => {
      const speeds = known.flatMap(({ speed, readOver }) =>
        readOver[axis] >= from[axis] - ROUNDING ? (speed[axis] ?? []) : [],
      );
      return speeds.length === 0 ? null : middleOf(speeds);
    };
    return { speed: [along(0), along(1)], ownFrom: from };
  };

  const expectedOf = (
    { speed, readOver }: Known,
    common: Common,
    axis: Axis,
  ) => {
    const own =
      readOver[axis] >= common.ownFrom[axis] - ROUNDING ? speed[axis] : null;
    return own ?? (form.guess === "others" ? common.speed[axis] : null);
  };

  const placeOf = (
    track: Known,
    at: number,
    common: Common,
    [across, down]: Speed,
    into = nowhere(),
  ) => {
    const { last, size, carried } = track;
    const passed = at - last.at;
    const moved = (axis: Axis) =>
      (form.guess === "still" ? 0 : (expectedOf(track, common, axis) ?? 0)) *
        passed +
      carried[axis];
    return placeInto(into, last.box, moved(0) + across, moved(1) + down, size);
  };

  const placesAt = (at: number, common: Common, extra: Speed) =>
    known.map((track) => placeOf(track, at, common, extra));

  const pairsAt = (at: number, places: readonly Place[], lined: Lined) => {
    const pairs: Pair[] = [];
    places.forEach((place, track) => {
      const farthest = farthestIn(at - (known[track]?.last.at ?? at));
      acrossFrom(place, lined, (box, index) => {
        const score = agreement(place, box);
        if (score >= least && awayFrom(place, box) <= farthest) {
          pairs.push({ track, box: index, score });
        }
      });
    });
    return pairs;
  };

  const pointsWith = (
    shift: Speed,
    at: number,
    lined: Lined,
    common: Common,
    belt: Speed,
    voters: readonly Known[],
    toBeat: number,
  ) => {
    const { boxes } = lined;
    const explained = new Uint8Array(boxes.length);
    let points = 0;
    let left = voters.length;
    for (const track of voters) {
      if (points + left <= toBeat) {
        return -Infinity;
      }
      left -= 1;
      const place = placeOf(track, at, common, shift, voting);
      let closest = -1;
      let most = 0;
      acrossFrom(place, lined, (box, index) => {
        const agreed = agreement(place, box);
        if (
          agreed >= least &&
          (agreed > most || (agreed === most && index < closest))
        ) {
          closest = index;
          most = agreed;
        }
      });
      if (closest >= 0) {
        points += most;
        explained[closest] = 1;
      }
    }
    boxes.forEach((box, i) => {
      const [x, y, w, h] = box;
      const before: Box = [
        x - belt[0] - shift[0],
        y - belt[1] - shift[1],
        w,
        h,
      ];
      points -=
        explained[i] === 0 && !isCut(box) && shareInFrame(before) >= SURELY_SEEN
          ? 1
          : 0;
    });
    return points;
  };

  const proposed = (
    at: number,
    voters: readonly Known[],
    boxes: readonly Box[],
    picture: Shift | null,
    common: Common,
    belt: Speed,
  ): readonly Speed[] => {
    const longestSeen = [...voters]
      .sort((a, b) => a.began - b.began || byTheMiddle(a.from, b.from))
      .slice(0, ASKED);
    const byTheBoxes = longestSeen.flatMap((track) => {
      const from = boxAt(placeOf(track, at, common, NOWHERE));
      return boxes.map((box): Speed => [
        movedAlong(from, box, 0, null) ?? 0,
        movedAlong(from, box, 1, null) ?? 0,
      ]);
    });
    const { dx, dy, sure } = picture ?? { dx: null, dy: null, sure: null };
    const byThePicture: readonly Speed[] =
      dx === null || dy === null || sure === null || sure < SURE
        ? []
        : [[dx - belt[0], dy - belt[1]]];
    return [
      ...(form.proposed === "by the picture" ? [] : byTheBoxes),
      ...(form.proposed === "by the boxes" ? [] : byThePicture),
    ];
  };

  const elected = (
    at: number,
    lined: Lined,
    picture: Shift | null,
    common: Common,
  ): Speed => {
    const last = times.at(-1);
    if (
      known.length === 0 ||
      last === undefined ||
      form.election === "never" ||
      (form.election === "first" && !common.speed.includes(null))
    ) {
      return NOWHERE;
    }
    const passed = at - last;
    const belt: Speed = [
      (common.speed[0] ?? 0) * passed,
      (common.speed[1] ?? 0) * passed,
    ];
    const voters = known.filter(
      (track) => inViewAt(placeOf(track, at, common, NOWHERE)) >= SURELY_SEEN,
    );
    const weighed = (shift: Speed, toBeat: number) =>
      pointsWith(shift, at, lined, common, belt, voters, toBeat);
    let best = { shift: NOWHERE, points: weighed(NOWHERE, -Infinity) };
    if (best.points >= voters.length * EXACT) {
      return NOWHERE;
    }
    const lengthOf = (shift: Speed) => Math.hypot(shift[0], shift[1]);
    const farthest = farthestIn(passed);
    const shifts = proposed(at, voters, lined.boxes, picture, common, belt)
      .filter((shift) => lengthOf(shift) <= farthest)
      .sort((a, b) => lengthOf(a) - lengthOf(b) || a[1] - b[1] || a[0] - b[0]);
    for (const shift of shifts) {
      const costs = (FAR_COSTS * lengthOf(shift)) / farthest;
      const points = weighed(shift, best.points + costs - 1e-9) - costs;
      if (points > best.points) {
        best = { shift, points };
      }
    }
    return best.shift;
  };

  const speedOf = (
    track: Known,
    now: Sight,
    common: Common,
  ): Pick<Known, "speed" | "readOver"> => {
    const from =
      track.seen.find(({ at }) => at >= now.at - speedOver) ?? track.last;
    const passed = now.at - from.at;
    if (passed <= 0) {
      return track;
    }
    const along = (axis: Axis) => {
      const expected = expectedOf(track, common, axis);
      const moved = movedAlong(
        from.box,
        now.box,
        axis,
        expected === null ? null : expected * passed,
      );
      return moved === null
        ? ([track.speed[axis], track.readOver[axis]] as const)
        : ([moved / passed, passed] as const);
    };
    const [across, down] = [along(0), along(1)];
    return { speed: [across[0], down[0]], readOver: [across[1], down[1]] };
  };

  const sizeFrom = (size: Size, box: Box): Size => {
    const along = (axis: Axis) =>
      isFree(lowOf(box, axis), axis) && isFree(highOf(box, axis), axis)
        ? highOf(box, axis) - lowOf(box, axis)
        : size[axis];
    return [along(0), along(1)];
  };

  const begun = (at: number, box: Box): Known => ({
    number: null,
    began: at,
    from: box,
    lot: lotOf(at, box),
    last: { at, box },
    lately: at,
    seen: [{ at, box }],
    times: 1,
    speed: [null, null],
    readOver: [0, 0],
    carried: NOWHERE,
    size: sizeFrom([null, null], box),
  });

  const see = (track: Known, now: Sight, common: Common) => {
    const { speed, readOver } = speedOf(track, now, common);
    track.speed = speed;
    track.readOver = readOver;
    track.size = sizeFrom(track.size, now.box);
    track.seen = [
      ...track.seen.filter(({ at }) => at >= now.at - speedOver),
      now,
    ];
    track.last = now;
    track.lately = now.at;
    track.carried = NOWHERE;
    track.times += 1;
  };

  const without = (gone: ReadonlySet<Known>) => {
    known = known.filter((track) => !gone.has(track));
    return [...gone].flatMap(({ number }) => (number === null ? [] : [number]));
  };

  return {
    step: (at, given, picture = null) => {
      const boxes = [...given].sort(byPlace);
      const lined = linedUp(boxes);
      const ended = [
        ...without(
          new Set(known.filter(({ lately }) => at - lately > coast + ROUNDING)),
        ),
      ];
      const common = commonSpeed();
      const extra = elected(at, lined, picture, common);
      const leaving = placesAt(at, common, extra);
      ended.push(
        ...without(
          new Set(
            known.filter((_, i) => {
              const place = leaving[i];
              return !place || inViewAt(place) < GONE;
            }),
          ),
        ),
      );
      const places = placesAt(at, common, extra);
      const met = new Map(
        paired(pairsAt(at, places, lined)).map(({ track, box }) => [
          track,
          box,
        ]),
      );
      if (extra !== NOWHERE) {
        const taken = new Set(met.values());
        paired(
          pairsAt(at, placesAt(at, common, NOWHERE), lined).filter(
            ({ track, box }) => !met.has(track) && !taken.has(box),
          ),
        ).forEach(({ track, box }) => met.set(track, box));
      }
      const found = new Set<Known>();
      const liesWithin = (own: Box, box: Box) =>
        sharedBy(own, box) >= HELD_WITHIN * areaOf(own);
      const holdsTwo = (track: number, place: Place, box: Box) =>
        liesWithin(couldBe(place, box), box) &&
        places.some((other, i) => {
          if (i === track || met.has(i)) {
            return false;
          }
          const theirs = couldBe(other, box);
          return (
            liesWithin(theirs, box) &&
            overlapOf(roundBoth(couldBe(place, box), theirs), box) * EXACT >
              agreement(place, box)
          );
        });
      known.forEach((track, i) => {
        const place = places[i];
        const box = boxes[met.get(i) ?? -1];
        if (box && place && holdsTwo(i, place, box)) {
          track.lately = at;
        } else if (box) {
          see(track, { at, box }, common);
          found.add(track);
        }
        if (carries && !found.has(track)) {
          track.carried = [
            track.carried[0] + extra[0],
            track.carried[1] + extra[1],
          ];
        }
      });
      const boxOf = new Map(
        known.map((track, i) => {
          const place = places[i];
          return [
            track,
            found.has(track) || !place ? track.last.box : atLeastAt(place),
          ];
        }),
      );
      const used = new Set(met.values());
      const fresh = boxes.flatMap((box, i) =>
        used.has(i) ? [] : [begun(at, box)],
      );
      fresh.forEach((track) => found.add(track));
      known = [...known, ...fresh];
      known.forEach((track) => {
        if (track.number === null && track.times >= begins) {
          numbers += 1;
          track.number = numbers;
        }
      });
      times = [...times, at].slice(-PACE_OVER - 1);
      return {
        tracks: known.flatMap((track) => {
          const { number, began, speed, lot, last } = track;
          return number === null
            ? []
            : [
                {
                  number,
                  began,
                  speed,
                  lot,
                  found: found.has(track),
                  box: boxOf.get(track) ?? last.box,
                },
              ];
        }),
        between:
          times.length > 1
            ? (at - (times[0] ?? at)) / (times.length - 1)
            : null,
        ended,
      };
    },
    end: () => without(new Set(known)),
  };
};
