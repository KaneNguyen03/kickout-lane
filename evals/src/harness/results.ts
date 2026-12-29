import { CONDITIONS, conditionName } from "@kickout-lane/core";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { gated, type Gate, type Gated } from "./gates.ts";
import type { Made } from "./made.ts";
import { figuresOf } from "./score.ts";
import { nearestRank, paired } from "./statistics.ts";
import type { Figure, FigureName, Reading } from "./types.ts";

export const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;

export const OF_THE_PICTURE: readonly FigureName[] = [
  "defect recall",
  "false alarm",
  "committed wrong",
  "picture AUROC",
];

export type Beside = {
  readonly background: number;
  readonly border: number;
  readonly file: number;
};

export type Scored = {
  readonly name: string;
  readonly what: string;
  readonly failsAt: string | null;
  readonly gates: readonly Gated[];
  readonly figures: readonly Figure[];
  readonly calibration: readonly Figure[];
  readonly counted: Readonly<Record<string, number>>;
  readonly boxesOff: number | null;
  readonly held: Readonly<Record<string, Readonly<Record<string, number>>>>;
  readonly verdicts: Readonly<Record<string, string>>;
};

export type Results = {
  readonly format: 1;
  readonly run: string;
  readonly thresholds: string;
  readonly scorer: string;
  readonly sequences: { readonly test: number; readonly calibration: number };
  readonly pictures: readonly string[];
  readonly beside: Readonly<Record<string, Beside>>;
  readonly inspectors: readonly Scored[];
};

type Background = {
  readonly rows: readonly {
    readonly set: string;
    readonly subset: string;
    readonly category: string;
    readonly auroc: number;
  }[];
};

type Reader = {
  readonly label: readonly {
    readonly features: string;
    readonly by_category_clean: readonly {
      readonly category: string;
      readonly auroc: number;
    }[];
  }[];
};

const found = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) {
    throw new Error(`${what} is missing`);
  }
  return value;
};

const SCORER = ["score", "statistics", "gates"].map(
  (name) => `evals/src/harness/${name}.ts`,
);

export const scorerHash = () =>
  sha256(...SCORER.map((path) => files.readFileSync(path)));

export const besideFigures = (): Record<string, Beside> => {
  const { rows } = readJson<Background>("data/background.json");
  const { label } = readJson<Reader>("data/sequence-reader.json");
  return Object.fromEntries(
    CATEGORIES.map((category) => {
      const reads = (features: string) =>
        found(
          label
            .find((row) => row.features === features)
            ?.by_category_clean.find((cell) => cell.category === category),
          `the trivial reader's ${features} for ${category}`,
        ).auroc;
      return [
        category,
        {
          background: found(
            rows.find(
              (row) =>
                row.set === "cloth not matched on, and the part's own colour" &&
                row.subset === "the turns, test" &&
                row.category === category,
            ),
            `the background's figure for ${category}`,
          ).auroc,
          border: reads("the frame's border"),
          file: reads("file size"),
        },
      ];
    }),
  );
};

const short = (value: number | null) =>
  value === null ? null : Number(value.toFixed(4));

const shortened = <T extends { value: number | null; low: number | null }>(
  row: T,
): T => ({
  ...row,
  value: short(row.value),
  low: short(row.low),
  ...("high" in row ? { high: short(row.high as number | null) } : {}),
  ...("coverage" in row ? { coverage: short(row.coverage as number) } : {}),
});

const letters = { PASS: "P", FAIL: "F", HOLD: "H" } as const;

const total = (
  readings: readonly Reading[],
  field: "onNothing" | "doubles" | "switches" | "early" | "revised",
) => readings.reduce((sum, reading) => sum + reading[field], 0);

export const scored = (
  { name, what, failsAt }: Pick<Made, "name" | "what" | "failsAt">,
  gates: readonly Gate[],
  readings: readonly Reading[],
  calibration: readonly Reading[],
  pictures: readonly string[],
): Scored => ({
  name,
  what,
  failsAt,
  gates: gated(gates, readings).map(shortened),
  figures: [
    ...CATEGORIES.flatMap((category) => figuresOf(readings, "clean", category)),
    ...figuresOf(readings, "clean", "all").filter(
      ({ figure }) => !OF_THE_PICTURE.includes(figure),
    ),
    ...CONDITIONS.map(conditionName)
      .filter((condition) => condition !== "clean")
      .flatMap((condition) =>
        figuresOf(readings, condition, "all", "coverage"),
      ),
  ].map(shortened),
  calibration: CATEGORIES.flatMap((category) =>
    (["same photograph", "peak on the defect"] as const).flatMap((figure) =>
      figuresOf(calibration, "clean", category, figure),
    ),
  ).map(shortened),
  counted: {
    "tracks on nothing": total(readings, "onNothing"),
    "parts held twice in one frame": total(readings, "doubles"),
    "parts that changed track": total(readings, "switches"),
    "early verdicts": total(readings, "early"),
    "changed verdicts": total(readings, "revised"),
  },
  boxesOff: short(
    nearestRank(
      readings.flatMap(({ offset }) => (offset === null ? [] : [offset])),
      0.5,
    ),
  ),
  held: Object.fromEntries(
    CONDITIONS.map(conditionName).flatMap((condition) => {
      const reasons = readings.flatMap((reading) =>
        reading.condition === condition && reading.reason
          ? [reading.reason]
          : [],
      );
      return reasons.length > 0
        ? [
            [
              condition,
              Object.fromEntries(
                [...new Set(reasons)].map((reason) => [
                  reason,
                  reasons.filter((other) => other === reason).length,
                ]),
              ),
            ],
          ]
        : [];
    }),
  ),
  verdicts: Object.fromEntries(
    CONDITIONS.map(conditionName).flatMap((condition) => {
      const said = new Map(
        readings
          .filter((reading) => reading.condition === condition)
          .map(({ picture, verdict }) => [picture, letters[verdict]]),
      );
      return said.size > 0
        ? [
            [
              condition,
              pictures.map((picture) => said.get(picture) ?? "-").join(""),
            ],
          ]
        : [];
    }),
  ),
});

type Said = {
  readonly pictures: readonly string[];
  readonly verdicts: Scored["verdicts"];
};

export const compared = (first: Said, second: Said) => {
  if (first.pictures.join() !== second.pictures.join()) {
    throw new Error("the two results are not on the same pictures");
  }
  const judged = (picture: string, letter: string | undefined) => {
    const anomalous = picture.includes("/anomaly/");
    return letter === "H"
      ? "held"
      : (letter === "F") === anomalous
        ? "right"
        : "wrong";
  };
  return Object.keys(first.verdicts)
    .filter((condition) => condition in second.verdicts)
    .flatMap((condition) => {
      const a = first.verdicts[condition] ?? "";
      const b = second.verdicts[condition] ?? "";
      const both = first.pictures.flatMap((picture, i) =>
        a[i] === "-" || b[i] === "-"
          ? []
          : [[judged(picture, a[i]), judged(picture, b[i])] as const],
      );
      return (["wrong", "right", "held"] as const).map((what) => {
        const count = (inFirst: boolean, inSecond: boolean) =>
          both.filter(
            ([x, y]) => (x === what) === inFirst && (y === what) === inSecond,
          ).length;
        return {
          condition,
          what,
          of: both.length,
          first: count(true, true) + count(true, false),
          second: count(true, true) + count(false, true),
          ...paired(count(true, false), count(false, true), both.length),
        };
      });
    });
};
