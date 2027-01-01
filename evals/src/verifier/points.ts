import {
  place,
  planPose,
  scaledSize,
  type Box,
  type Point,
} from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { GROWTH } from "../harness/score.ts";
import { mean, nearestRank } from "../harness/statistics.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { planFor } from "../sequences/make.ts";
import { CLEAN } from "./answered.ts";
import { cellsOf, placeOf, type Look } from "./hits.ts";
import { entryFrom, readOf, type Learned } from "./learned.ts";
import type { Run } from "./runs.ts";

export type Pointing = {
  readonly picture: string;
  readonly category: string;
  readonly part: number;
  readonly at: Point;
  readonly inPart: Point;
  readonly isOnTheBox: boolean;
};

export const backFrom = (
  [x, y]: Point,
  [origin, across, , down]: readonly Point[],
): Point => {
  if (!origin || !across || !down) {
    throw new Error("a photograph has four corners");
  }
  const [ax, ay] = [across[0] - origin[0], across[1] - origin[1]];
  const [dx, dy] = [down[0] - origin[0], down[1] - origin[1]];
  const [px, py] = [x - origin[0], y - origin[1]];
  const size = ax * dy - ay * dx;
  return [(px * dy - py * dx) / size, (ax * py - ay * px) / size];
};

const within = ([x, y]: Point, [left, top, w, h]: Box) =>
  x >= left && x <= left + w && y >= top && y <= top + h;

const grownOf = (parts: readonly Box[], defects: readonly Box[]) => {
  const by =
    (nearestRank(
      parts.map(([, , w, h]) => Math.max(w, h)),
      0.5,
    ) ?? 0) * GROWTH;
  return {
    by,
    boxes: defects.map(([x, y, w, h]): Box => [
      x - by,
      y - by,
      w + 2 * by,
      h + 2 * by,
    ]),
  };
};

export const pointingsFrom = (
  category: string,
  looks: readonly Look[],
  run: Run,
  learned: Learned,
  entries: readonly Entry[] = entriesOf("calibration"),
): readonly Pointing[] => {
  const entryOf = entryFrom(entries);
  const byPicture = new Map<string, { look: Look; value: number }>();
  for (const look of looks) {
    entryOf(look.picture);
    const value = readOf(look, run, learned).found[1];
    if (
      look.of.length === 1 &&
      value > (byPicture.get(look.picture)?.value ?? -Infinity)
    ) {
      byPicture.set(look.picture, { look, value });
    }
  }
  return entries.flatMap((entry) => {
    const best = byPicture.get(entry.id)?.look;
    if (entry.category !== category || entry.label !== "anomaly" || !best) {
      return [];
    }
    const { name, found } = readOf(best, run, learned);
    const plan = planFor(entry, CLEAN);
    const { corners } = place(
      [0, 0, entry.width, entry.height],
      plan.photo,
      scaledSize(plan.photo, plan.path),
      planPose(plan, best.frame),
    );
    const at = backFrom(placeOf(best, found[0], cellsOf(name)), corners);
    const own: Point = [at[0] * entry.width, at[1] * entry.height];
    const part = best.of[0] ?? 0;
    const [x, y, w, h] = entry.parts[part] ?? [0, 0, 1, 1];
    return [
      {
        picture: entry.id,
        category,
        part,
        at,
        inPart: [(own[0] - x) / w, (own[1] - y) / h],
        isOnTheBox: grownOf(entry.parts, entry.defects).boxes.some((box) =>
          within(own, box),
        ),
      },
    ];
  });
};

export const dealtOut = (pointings: readonly Pointing[]) => {
  const byId = new Map(entriesOf("calibration").map((one) => [one.id, one]));
  const hits = pointings.map(({ picture }) => {
    const entry = byId.get(picture);
    if (!entry) {
      throw new Error(`${picture} is not of calibration`);
    }
    const { boxes } = grownOf(entry.parts, entry.defects);
    return (
      mean(
        pointings
          .filter((other) => other.picture !== picture)
          .flatMap(({ inPart: [u, v] }) =>
            entry.parts.map(([x, y, w, h]) =>
              boxes.some((box) => within([x + u * w, y + v * h], box)) ? 1 : 0,
            ),
          ),
      ) ?? 0
    );
  });
  return hits.reduce((sum, hit) => sum + hit, 0);
};
