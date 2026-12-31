import { SURE } from "./quality.ts";
import { seedOf } from "./random.ts";
import { FRAME, type Box } from "./scene.ts";

export type Shift = {
  readonly dx: number | null;
  readonly dy: number | null;
  readonly sure: number | null;
};
export type Speed = readonly [across: number, down: number];

export type Track = {
  readonly number: number;
  readonly began: number;
  readonly box: Box;
  readonly found: boolean;
  readonly speed: Speed | null;
  readonly lot: number;
};

export type Form = {
  readonly guess: "still" | "own" | "others";
  readonly election: "never" | "first" | "always";
  readonly proposed: "by the boxes" | "by the picture" | "by both";
};

export type Tracking = {
  readonly form: Form;
  readonly least: number;
  readonly coast: number;
  readonly begins: 1 | 2;
  readonly speedOver: number;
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
type Size = readonly [width: number | null, height: number | null];
type Sight = { readonly at: number; readonly box: Box };
type Known = {
  number: number | null;
  readonly began: number;
  readonly from: Box;
  readonly lot: number;
  last: Sight;
  seen: readonly Sight[];
  times: number;
  speed: Speed | null;
  size: Size;
};
type Reach = {
  readonly lowFrom: number;
  readonly lowTo: number;
  readonly highFrom: number;
  readonly highTo: number;
  readonly inView: number;
};
type Place = readonly [across: Reach, down: Reach];

const ENDS = [FRAME.width, FRAME.height] as const;
const NOWHERE: Speed = [0, 0];
const FRAME_MS = 1000 / FRAME.fps;
const AT_THE_BORDER = 8;
const TWO_SIDES_APART = 20;
const IN_VIEW = 1 / 4;
const GONE = 1 / 8;
const HELD_WITHIN = 3 / 4;
const FASTEST = 45 / FRAME_MS;
const SHAKEN = 100;
const ASKED = 4;
const FAR_COSTS = 1 / 2;
const PACE_OVER = 5;
const EXACT = 1 - 1e-9;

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

const lotOf = (at: number, [, y, w, h]: Box) => {
  const fromTheMiddle = Math.abs(y + h / 2 - FRAME.height / 2);
  return seedOf(
    [at, fromTheMiddle, w, h].map((value) => value.toFixed(1)).join("/"),
  )[0];
};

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
    return low ?? high;
  }
  if (Math.abs(low - high) <= TWO_SIDES_APART || expected === null) {
    return (low + high) / 2;
  }
  return Math.abs(low - expected) <= Math.abs(high - expected) ? low : high;
};

const reachAfter = (
  box: Box,
  axis: Axis,
  moved: number,
  size: number | null,
): Reach => {
  const end = ENDS[axis];
  const [low, high] = [lowOf(box, axis), highOf(box, axis)];
  const [lowFree, highFree] = [isFree(low, axis), isFree(high, axis)];
  const [lowFrom, lowTo] = lowFree
    ? [low + moved, low + moved]
    : [0, Math.max(0, moved)];
  const [highFrom, highTo] = highFree
    ? [high + moved, high + moved]
    : [Math.min(end, end + moved), end];
  const wholeLow = lowFree || size === null ? lowFrom : highFrom - size;
  const wholeHigh = highFree || size === null ? highTo : lowTo + size;
  const length = wholeHigh - wholeLow;
  return {
    lowFrom: nearestIn(0, end, lowFrom),
    lowTo: nearestIn(0, end, lowTo),
    highFrom: nearestIn(0, end, highFrom),
    highTo: nearestIn(0, end, highTo),
    inView: length > 0 ? lengthIn(wholeLow, wholeHigh, end) / length : 0,
  };
};

const placeAfter = (
  box: Box,
  across: number,
  down: number,
  [width, height]: Size,
): Place => [
  reachAfter(box, 0, across, width),
  reachAfter(box, 1, down, height),
];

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

const liesWithin = (place: Place, [x, y, w, h]: Box) => {
  const [left, top, wide, tall] = boxAt(place);
  const shared =
    Math.max(0, Math.min(left + wide, x + w) - Math.max(left, x)) *
    Math.max(0, Math.min(top + tall, y + h) - Math.max(top, y));
  return shared >= HELD_WITHIN * wide * tall;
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

export const trackerOf = (
  { form, least, coast, begins, speedOver }: Tracking,
  pairing: Pairing = bestFirst,
): Tracker => {
  let known: readonly Known[] = [];
  let numbers = 0;
  let times: readonly number[] = [];

  const commonSpeed = (): Speed => {
    const speeds = known.flatMap(({ speed }) => (speed ? [speed] : []));
    return speeds.length === 0
      ? NOWHERE
      : [
          middleOf(speeds.map(([across]) => across)),
          middleOf(speeds.map(([, down]) => down)),
        ];
  };

  const placesAt = (at: number, common: Speed, [across, down]: Speed) =>
    known.map(({ last, speed, size }) => {
      const own =
        form.guess === "still"
          ? NOWHERE
          : (speed ?? (form.guess === "others" ? common : NOWHERE));
      const passed = at - last.at;
      return placeAfter(
        last.box,
        own[0] * passed + across,
        own[1] * passed + down,
        size,
      );
    });

  const pairsAt = (places: readonly Place[], boxes: readonly Box[]) =>
    places.flatMap((place, track) =>
      boxes.flatMap((box, i) => {
        const score = agreement(place, box);
        return score >= least ? [{ track, box: i, score }] : [];
      }),
    );

  const pointsOf = (
    places: readonly Place[],
    boxes: readonly Box[],
    [across, down]: Speed,
  ) => {
    const explained = boxes.map(() => false);
    let points = 0;
    for (const place of places) {
      if (inViewAt(place) < IN_VIEW) {
        continue;
      }
      let closest = 0;
      boxes.forEach((box, i) => {
        const agreed = agreement(place, box);
        if (agreed >= least) {
          closest = Math.max(closest, agreed);
          explained[i] = true;
        }
      });
      points += closest > 0 ? closest : -1;
    }
    boxes.forEach((box, i) => {
      const [x, y, w, h] = box;
      points -=
        !explained[i] &&
        !isCut(box) &&
        shareInFrame([x - across, y - down, w, h]) >= IN_VIEW
          ? 1
          : 0;
    });
    return points;
  };

  const proposed = (
    places: readonly Place[],
    boxes: readonly Box[],
    picture: Shift | null,
    belt: Speed,
  ): readonly Speed[] => {
    const longestSeen = known
      .map((track, i) => ({ track, place: places[i] }))
      .sort(
        (a, b) =>
          a.track.began - b.track.began || byPlace(a.track.from, b.track.from),
      )
      .slice(0, ASKED);
    const byTheBoxes = longestSeen.flatMap(({ place }) =>
      place
        ? boxes.map((box): Speed => {
            const from = boxAt(place);
            return [
              movedAlong(from, box, 0, 0) ?? 0,
              movedAlong(from, box, 1, 0) ?? 0,
            ];
          })
        : [],
    );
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
    boxes: readonly Box[],
    picture: Shift | null,
    common: Speed,
  ): Speed => {
    const last = times.at(-1);
    if (
      known.length === 0 ||
      last === undefined ||
      form.election === "never" ||
      (form.election === "first" && known.some(({ speed }) => speed !== null))
    ) {
      return NOWHERE;
    }
    const passed = at - last;
    const belt: Speed = [common[0] * passed, common[1] * passed];
    const placesWith = (extra: Speed) => placesAt(at, common, extra);
    const pointsWith = (extra: Speed, places = placesWith(extra)) =>
      pointsOf(places, boxes, [belt[0] + extra[0], belt[1] + extra[1]]);
    const places = placesWith(NOWHERE);
    let best = { shift: NOWHERE, points: pointsWith(NOWHERE, places) };
    if (best.points >= known.length * EXACT) {
      return NOWHERE;
    }
    const lengthOf = ([across, down]: Speed) => Math.hypot(across, down);
    const farthest = Math.max(SHAKEN, FASTEST * passed);
    const shifts = proposed(places, boxes, picture, belt)
      .filter((shift) => lengthOf(shift) <= farthest)
      .sort((a, b) => lengthOf(a) - lengthOf(b) || a[1] - b[1] || a[0] - b[0]);
    for (const shift of shifts) {
      const points =
        pointsWith(shift) - (FAR_COSTS * lengthOf(shift)) / farthest;
      if (points > best.points) {
        best = { shift, points };
      }
    }
    return best.shift;
  };

  const speedOf = (track: Known, now: Sight, common: Speed): Speed | null => {
    const from =
      track.seen.find(({ at }) => at >= now.at - speedOver) ?? track.last;
    const passed = now.at - from.at;
    if (passed <= 0) {
      return track.speed;
    }
    const expected = track.speed ?? (form.guess === "others" ? common : null);
    const along = (axis: Axis) =>
      movedAlong(
        from.box,
        now.box,
        axis,
        expected ? expected[axis] * passed : null,
      );
    const [across, down] = [along(0), along(1)];
    return across === null && down === null
      ? track.speed
      : [
          across === null ? (track.speed?.[0] ?? 0) : across / passed,
          down === null ? (track.speed?.[1] ?? 0) : down / passed,
        ];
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
    seen: [{ at, box }],
    times: 1,
    speed: null,
    size: sizeFrom([null, null], box),
  });

  const see = (track: Known, now: Sight, common: Speed) => {
    track.speed = speedOf(track, now, common);
    track.size = sizeFrom(track.size, now.box);
    track.seen = [
      ...track.seen.filter(({ at }) => at >= now.at - speedOver),
      now,
    ];
    track.last = now;
    track.times += 1;
  };

  const without = (gone: ReadonlySet<Known>) => {
    known = known.filter((track) => !gone.has(track));
    return [...gone].flatMap(({ number }) => (number === null ? [] : [number]));
  };

  return {
    step: (at, given, picture = null) => {
      const boxes = [...given].sort(byPlace);
      const ended = [
        ...without(new Set(known.filter(({ last }) => at - last.at > coast))),
      ];
      const common = commonSpeed();
      const extra = elected(at, boxes, picture, common);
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
        pairing(pairsAt(places, boxes)).map(({ track, box }) => [track, box]),
      );
      if (extra !== NOWHERE) {
        const taken = new Set(met.values());
        pairing(
          pairsAt(placesAt(at, common, NOWHERE), boxes).filter(
            ({ track, box }) => !met.has(track) && !taken.has(box),
          ),
        ).forEach(({ track, box }) => met.set(track, box));
      }
      const found = new Set<Known>();
      const holdsTwo = (track: number, box: Box) =>
        places.every((place, i) => i !== track || liesWithin(place, box)) &&
        places.some(
          (place, i) => i !== track && !met.has(i) && liesWithin(place, box),
        );
      known.forEach((track, i) => {
        const place = places[i];
        const box = boxes[met.get(i) ?? -1];
        if (box && place && holdsTwo(i, box)) {
          track.last = { at, box: boxAt(place) };
        } else if (box) {
          see(track, { at, box }, common);
          found.add(track);
        }
      });
      const boxOf = new Map(
        known.map((track, i) => {
          const place = places[i];
          return [
            track,
            found.has(track) || !place ? track.last.box : boxAt(place),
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
