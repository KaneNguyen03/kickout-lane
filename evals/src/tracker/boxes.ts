import {
  FRAME,
  planPose,
  streamOf,
  type Box,
  type Plan,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { SHOWN_WHOLE } from "../harness/score.ts";
import { sceneOf } from "../harness/scenes.ts";
import { sightOf } from "../harness/sight.ts";
import { planFor } from "../sequences/make.ts";

export type Handed = { readonly box: Box; readonly of: readonly number[] };
export type Shown = {
  readonly handed: readonly Handed[];
  readonly whole: readonly number[];
  readonly inside: readonly number[];
  readonly inView: readonly number[];
};
export type Kind = "true" | "bent";
export type Belt = {
  readonly category: string;
  readonly pair: string;
  readonly parts: number;
  readonly defective: readonly boolean[];
  readonly plan: Plan;
  readonly frames: ReadonlyMap<number, Shown>;
};

const SEED = "kickout-lane-tracker-bent-1";
const FOUND_FROM = 1 / 4;
const BREATH = 5;
const MISSED = 1 / 10;
const APPEARS = 1 / 50;
const STAYS = 10;
const PAIRS = 2;
const SPAN = 10;

export const cut = ([x, y, w, h]: Box): Box => {
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  return [
    left,
    top,
    Math.max(0, Math.min(FRAME.width, x + w) - left),
    Math.max(0, Math.min(FRAME.height, y + h) - top),
  ];
};
const areaOf = ([, , w, h]: Box) => w * h;
export const roundBoth = (a: Box, b: Box): Box => {
  const left = Math.min(a[0], b[0]);
  const top = Math.min(a[1], b[1]);
  return [
    left,
    top,
    Math.max(a[0] + a[2], b[0] + b[2]) - left,
    Math.max(a[1] + a[3], b[1] + b[3]) - top,
  ];
};
const shared = (a: Box, b: Box) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

export const closestPairs = ({
  parts,
  touching,
}: Pick<Job["entry"], "parts" | "touching">) => {
  const all = parts.flatMap((a, i) =>
    parts.flatMap((b, j) =>
      j > i && !touching[i] && !touching[j] && shared(a, b) > 0
        ? [{ i, j, by: shared(a, b) }]
        : [],
    ),
  );
  const chosen: (readonly [number, number])[] = [];
  for (const { i, j } of all.sort((a, b) => b.by - a.by)) {
    if (
      chosen.length < PAIRS &&
      !chosen.flat().some((k) => k === i || k === j)
    ) {
      chosen.push([i, j]);
    }
  }
  return chosen;
};

const onNothing = ({ entry }: Job, plan: Plan, sizes: readonly Box[]) => {
  const shown = new Map<number, Handed[]>();
  for (let from = 0; from < plan.path.frames; from += 1) {
    const random = streamOf(SEED, entry.id, "nothing", from);
    if (random.uniform() >= APPEARS) {
      continue;
    }
    const [, , w, h] = sizes[random.integer(sizes.length)] ?? [0, 0, 0, 0];
    const x = random.between(0, FRAME.width - w);
    const y = random.between(0, FRAME.height - h);
    const stays = 1 + random.integer(STAYS);
    const travels = random.uniform() < 0.5;
    const then = planPose(plan, from);
    for (let frame = from; frame < from + stays; frame += 1) {
      const now = travels ? planPose(plan, frame) : then;
      const place: Box = [x + now.x - then.x, y + now.y - then.y, w, h];
      const box = cut(place);
      if (areaOf(box) >= FOUND_FROM * areaOf(place)) {
        shown.set(frame, [...(shown.get(frame) ?? []), { box, of: [] }]);
      }
    }
  }
  return shown;
};

export const beltOf = (job: Job, kind: Kind): Belt => {
  const { entry, condition } = job;
  const plan = planFor(entry, condition);
  const { placed } = sightOf(sceneOf(entry, condition, plan));
  const pairs = closestPairs(entry);
  const middle = placed[placed.length >> 1]?.parts.map(({ box }) => box) ?? [];
  const strangers =
    kind === "bent"
      ? onNothing(job, plan, middle)
      : new Map<number, Handed[]>();
  const frames = placed.map(({ frame, parts }) => {
    const random = streamOf(SEED, entry.id, "frame", frame);
    const bends = parts.map(() => ({
      missed: random.uniform() < MISSED,
      by: [0, 1, 2, 3].map(() => random.between(-BREATH, BREATH)),
    }));
    const found = parts.map(({ visible }) => visible >= FOUND_FROM);
    const together = pairs.filter(
      ([i, j], k) =>
        kind === "bent" &&
        found[i] &&
        found[j] &&
        streamOf(
          SEED,
          entry.id,
          "together",
          k,
          Math.floor(frame / SPAN),
        ).uniform() < 0.5,
    );
    const handed = parts.flatMap(({ box }, i): Handed[] => {
      if (!found[i] || together.some(([, second]) => second === i)) {
        return [];
      }
      const other = together.find(([first]) => first === i)?.[1];
      const mate = other === undefined ? undefined : parts[other]?.box;
      const whole = mate ? roundBoth(box, mate) : box;
      const of = other === undefined ? [i] : [i, other];
      if (kind === "true") {
        return [{ box: cut(whole), of }];
      }
      const { missed, by } = bends[i] ?? { missed: false, by: [] };
      const [left = 0, top = 0, right = 0, bottom = 0] = by;
      const [x, y, w, h] = whole;
      return missed
        ? []
        : [
            {
              box: cut([x + left, y + top, w + right - left, h + bottom - top]),
              of,
            },
          ];
    });
    return [
      frame,
      {
        handed: [...handed, ...(strangers.get(frame) ?? [])],
        whole: parts.flatMap(({ visible }, i) =>
          visible >= SHOWN_WHOLE ? [i] : [],
        ),
        inside: parts.flatMap(({ visible }, i) => (visible === 1 ? [i] : [])),
        inView: parts.flatMap((_, i) => (found[i] ? [i] : [])),
      },
    ] as const;
  });
  return {
    category: entry.category,
    pair: entry.pair,
    parts: entry.parts.length,
    defective: entry.defective,
    plan,
    frames: new Map(frames),
  };
};
