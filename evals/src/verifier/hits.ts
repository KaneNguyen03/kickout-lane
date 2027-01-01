import { conditionName, type Condition } from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { handedBy } from "../harness/made.ts";
import { sceneOf } from "../harness/scenes.ts";
import { readerOf } from "../harness/score.ts";
import { sightOf } from "../harness/sight.ts";
import type { Entry } from "../sequences/catalogue.ts";
import type { About } from "./sheaf.ts";

export type Found = readonly [
  cell: number,
  value: number,
  middle?: number,
  beside?: number | null,
];
export type Look = Pick<
  About,
  | "picture"
  | "category"
  | "condition"
  | "frame"
  | "at"
  | "of"
  | "fold"
  | "shape"
  | "region"
  | "size"
  | "turned"
  | "turn"
> & { readonly found: Readonly<Record<string, Found>> };

export const placeOf = (
  {
    region: [left, top, w, h],
    turned,
    turn,
  }: Pick<Look, "region" | "turned" | "turn">,
  cell: number,
  cells: number,
): readonly [x: number, y: number] => {
  const column = ((cell % cells) + 0.5) / cells;
  const row = (Math.floor(cell / cells) + 0.5) / cells;
  const [across, down] = turn === 90 ? [row, 1 - column] : [column, row];
  const isUpsideDown = turned !== (turn === 180);
  return [
    left + w * (isUpsideDown ? 1 - across : across),
    top + h * (isUpsideDown ? 1 - down : down),
  ];
};

export const cellsOf = (name: string) => (/14/.test(name) ? 14 : 28);

export type Pointed = {
  readonly picture: string;
  readonly category: string;
  readonly pair: string;
  readonly hit: boolean | null;
  readonly chance: number | null;
  readonly within: number | null;
};

export const pointedBy = (
  name: string,
  looks: readonly Look[],
  entry: Entry,
  condition: Condition,
): Pointed => {
  const cells = cellsOf(name);
  const best = new Map<
    number,
    { frame: number; at: readonly [number, number]; value: number }
  >();
  for (const look of looks) {
    const [cell, value] = look.found[name] ?? [-1, NaN];
    const [part, ...more] = look.of;
    if (part === undefined || more.length > 0 || cell < 0) {
      continue;
    }
    if (value > (best.get(part)?.value ?? -Infinity)) {
      best.set(part, {
        frame: look.frame,
        at: placeOf(look, cell, cells),
        value,
      });
    }
  }
  const scene = sceneOf(entry, condition);
  const reading = readerOf(scene)(
    handedBy(
      {
        name,
        what: "points at one place of each part and fails every part",
        failsAt: null,
        looks: false,
        judge: () =>
          entry.parts.map((_, part) => {
            const peak = best.get(part);
            return {
              word: "FAIL",
              score: peak?.value ?? null,
              ...(peak ? { peak } : {}),
            };
          }),
      },
      sightOf(scene),
      null,
      {},
    ),
  );
  return {
    picture: entry.id,
    category: entry.category,
    pair: entry.pair,
    hit: reading.peak?.hit ?? null,
    chance: reading.peak?.chance ?? null,
    within: entry.label === "anomaly" ? reading.within : null,
  };
};

export const pointedIn = (
  looks: readonly Look[],
  names: readonly string[],
  set: Entry["set"],
  condition: Condition,
) => {
  const byPicture = new Map<string, Look[]>();
  for (const look of looks) {
    if (look.condition === conditionName(condition)) {
      byPicture.set(look.picture, [
        ...(byPicture.get(look.picture) ?? []),
        look,
      ]);
    }
  }
  const entries = entriesOf(set).filter(
    ({ id, label }) => label === "anomaly" && byPicture.has(id),
  );
  return names.map((name) => ({
    name,
    pictures: entries.map((entry) =>
      pointedBy(name, byPicture.get(entry.id) ?? [], entry, condition),
    ),
  }));
};
