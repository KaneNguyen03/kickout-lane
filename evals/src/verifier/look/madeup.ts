import {
  NARROWEST,
  conditionName,
  liesInside,
  place,
  streamOf,
  type Box,
  type Condition,
} from "@kickout-lane/core";
import { LINES } from "../../evidence/judge.ts";
import { sceneOf } from "../../harness/scenes.ts";
import type { Entry } from "../../sequences/catalogue.ts";
import { planFor } from "../../sequences/make.ts";
import { pointedBy, type Look } from "../hits.ts";

const SEED = "kickout-lane-made-up-looks-1";
const NAMES = ["light", "network c14-box"] as const;

export type MadeUp = {
  readonly entry: Pick<
    Entry,
    "id" | "category" | "label" | "parts" | "touching" | "defective" | "defects"
  > & { readonly size: readonly [number, number] };
  readonly name: string;
  readonly belt: {
    readonly scaled: readonly [number, number];
    readonly frames: Readonly<
      Record<string, readonly [x: number, y: number, angle: number]>
    >;
  };
  readonly looks: readonly Look[];
  readonly first: {
    readonly hit: boolean;
    readonly within: number | null;
    readonly chance: number;
  };
};

const short = (value: number, steps: number) =>
  Math.round(value * steps) / steps;

export const madeUp = async (
  entry: Entry,
  part: number,
  condition: Condition,
): Promise<MadeUp> => {
  const random = streamOf(SEED, entry.id, part, conditionName(condition));
  const [x, y, w, h] = entry.parts[part] ?? [0, 0, 1, 1];
  const [dw, dh] = [random.between(0.05, 0.5), random.between(0.05, 0.5)];
  const defect: Box = [
    x + random.between(0, 1 - dw) * w,
    y + random.between(0, 1 - dh) * h,
    dw * w,
    dh * h,
  ];
  const own: Entry = {
    ...entry,
    label: "anomaly",
    defective: entry.parts.map((_, i) => i === part),
    defects: [defect],
  };
  const plan = planFor(own, condition);
  const scene = sceneOf(own, condition, plan);
  const poses = new Map(scene.frames.map(({ frame, pose }) => [frame, pose]));
  const name = NAMES[random.integer(NAMES.length)] ?? "light";
  const cells = name === "light" ? 28 : 14;
  const steps = random.uniform() < 0.3 ? 2 : 10000;
  const aims = random.uniform();
  const looks = (await LINES.phone.at.worked(plan)).flatMap((frame) => {
    const pose = poses.get(frame);
    if (!pose) {
      return [];
    }
    const at = (box: Box) => place(box, scene.photo, scene.scaled, pose);
    const [dx, dy, dX, dY] = at(defect).box;
    return own.parts.flatMap((box, i): readonly Look[] => {
      const [left, top, width, height] = at(box).box;
      const region: Box = [left, top, width, height];
      if (!liesInside(region) || width < NARROWEST) {
        return [];
      }
      const aimed = [
        Math.floor(((dx + dX / 2 - left) / width) * cells),
        Math.floor(((dy + dY / 2 - top) / height) * cells),
      ] as const;
      const isAimed =
        random.uniform() < aims &&
        aimed.every((value) => value >= 0 && value < cells);
      const turned = random.uniform() < 0.3;
      const [column, row] = isAimed
        ? aimed
        : ([random.integer(cells), random.integer(cells)] as const);
      const cell = row * cells + column;
      return [
        {
          picture: entry.id,
          category: entry.category,
          condition: conditionName(condition),
          frame,
          at: i,
          of: [i],
          fold: null,
          shape: "plain",
          region,
          size: null,
          turned,
          turn: 0,
          found: {
            [name]: [
              turned ? cells * cells - 1 - cell : cell,
              short(random.between(0, 10), steps),
              1,
              null,
            ],
          },
        },
      ];
    });
  });
  const { hit, within, chance } = pointedBy(name, looks, own, condition);
  return {
    entry: {
      id: own.id,
      category: own.category,
      label: own.label,
      size: [own.width, own.height],
      parts: own.parts,
      touching: own.touching,
      defective: own.defective,
      defects: own.defects,
    },
    name,
    belt: {
      scaled: [scene.scaled.width, scene.scaled.height],
      frames: Object.fromEntries(
        scene.frames.map(({ frame, pose }) => [
          frame,
          [pose.x, pose.y, pose.angle],
        ]),
      ),
    },
    looks,
    first: { hit: hit === true, within, chance: chance ?? 0 },
  };
};
