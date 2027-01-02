import { files, sha256 } from "../sequences/system.ts";
import type { Kind } from "../tracker/boxes.ts";
import { isGreen, together, type Tally } from "./compare.ts";
import { LIGHT, pathOf } from "./files.ts";
import type { Row } from "./rows.ts";
import type { Words } from "./words.ts";

const FEWEST = 3000;
const READ_BY = [
  "core/src/crop.ts",
  "core/src/evidence.ts",
  "core/src/heat.ts",
  "core/src/image.ts",
  "core/src/lab.ts",
  "core/src/light.ts",
  "core/src/shrink.ts",
  "core/src/turn.ts",
  "core/src/verifier.ts",
  ...LIGHT.map(pathOf),
];

export const readBy = () =>
  Object.fromEntries(
    READ_BY.map((path) => [path, sha256(files.readFileSync(path))]),
  );

export type Part = {
  readonly row: Row;
  readonly category: string;
  readonly condition: string;
  readonly boxes: Kind;
  readonly processor: string;
  readonly tally: Tally;
  readonly words: Words;
};
export const NAMES = [
  "right boxes, clean",
  "right boxes, 16 conditions",
  "bent boxes, clean",
  "small pictures",
  "at the edge, and tiny",
] as const;
export type Name = (typeof NAMES)[number];

export const nameOf = ({
  row,
  boxes,
  condition,
}: Pick<Part, "row" | "boxes" | "condition">): Name =>
  row === "small"
    ? "small pictures"
    : row === "edge"
      ? "at the edge, and tiny"
      : boxes === "bent"
        ? "bent boxes, clean"
        : condition === "clean"
          ? "right boxes, clean"
          : "right boxes, 16 conditions";

export const reportFrom = (
  parts: readonly Part[],
  commit: string,
  run: string,
  fewest = FEWEST,
) => {
  const rows = NAMES.flatMap((name) =>
    LIGHT.flatMap((category) => {
      const own = parts.filter(
        (part) => part.category === category && nameOf(part) === name,
      );
      return own.length === 0
        ? []
        : [
            {
              name,
              category,
              conditions: new Set(own.map(({ condition }) => condition)).size,
              ...together(own.map(({ tally }) => tally)),
              numbers: own.reduce((sum, { words }) => sum + words.numbers, 0),
              looks: own.reduce((sum, { words }) => sum + words.looks, 0),
              changed: own.flatMap(({ words }) => words.changed),
            },
          ];
    }),
  );
  const red = rows.flatMap((row) => [
    ...(isGreen(row) ? [] : [`${row.name}, ${row.category}: a reading`]),
    ...(row.changed.length === 0
      ? []
      : [`${row.name}, ${row.category}: ${row.changed.length} words`]),
    ...(row.crops >= fewest
      ? []
      : [`${row.name}, ${row.category}: only ${row.crops} crops`]),
  ]);
  const missing = NAMES.flatMap((name) =>
    LIGHT.filter(
      (category) =>
        !rows.some((row) => row.name === name && row.category === category),
    ).map((category) => `${name}, ${category}: missing`),
  );
  return {
    run,
    commit,
    readBy: readBy(),
    processors: [...new Set(parts.map(({ processor }) => processor))].sort(),
    red: [...red, ...missing],
    rows,
  };
};
export type Report = ReturnType<typeof reportFrom>;
