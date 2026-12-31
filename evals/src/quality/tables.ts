import { QUALITY_WORDS, type QualityLimits } from "@kickout-lane/core";
import { readJson } from "../sequences/system.ts";
import type { reported } from "./fit.ts";
import type { Hashes } from "./frozen.ts";
import type { Gate } from "../harness/gates.ts";
import { EVERY, overAllStarts, rowsAtRates } from "./rates.ts";
import { CATEGORIES, type ConditionRow } from "./report.ts";

export type Fit = ReturnType<typeof reported>;
type Timed = Readonly<
  Record<"pixels" | "gate", { readonly p50: number; readonly p95: number }>
>;
export type Time = {
  readonly runners: readonly {
    readonly runner: string;
    readonly processor: string;
    readonly at1: Timed;
    readonly at4: Timed;
  }[];
};
export type OnTest = {
  readonly run: string;
  readonly commit: string;
  readonly limits: QualityLimits;
  readonly frozen: Hashes;
  readonly gates: readonly string[];
  readonly intervalsByPairs: Readonly<Record<string, readonly number[]>>;
  readonly conditions: readonly ConditionRow[];
};
export type Table = readonly (readonly string[])[];

const two = (value: number | null | undefined) =>
  value === null || value === undefined ? "–" : value.toFixed(2);
const three = (value: number | null | undefined) =>
  value === null || value === undefined ? "–" : value.toFixed(3);
const plain = (value: number | null | undefined) =>
  value === null || value === undefined
    ? "–"
    : String(Number(value.toPrecision(3)));

const LEVELS = ["clean", "mild", "moderate", "severe"];
const KINDS = [
  "clean",
  "dim",
  "glare",
  "noise",
  "shake",
  "motion",
  "defocus",
  "jpeg",
  "drops",
];
const placeOf = (condition: string) => {
  const [kind = "", level = kind] = condition.split("-");
  return KINDS.indexOf(kind) * 10 + LEVELS.indexOf(level);
};
const inOrder = (rows: readonly ConditionRow[]) =>
  [...rows].sort((a, b) => placeOf(a.condition) - placeOf(b.condition));

const limitsTable = ({ alone, limits }: Fit): Table => [
  [
    "Word",
    "Measure",
    "Strictest limit that keeps the wanted coverage",
    "Loosest that holds the severe as wanted",
    "Alone, a limit meets",
    "Limit, all together",
  ],
  ...QUALITY_WORDS.map((word) => {
    const one = alone.find((item) => item.word === word);
    return [
      word,
      one?.measure ?? "none",
      plain(one?.strictest),
      plain(one?.loosest),
      one?.meets ?? "–",
      plain(limits[word]),
    ];
  }),
];

const spreadTable = ({ spreads }: Fit): Table => [
  ["Measure, clean sequences", ...CATEGORIES],
  ...spreads.map((row) => {
    const cells = row as unknown as Record<string, readonly (number | null)[]>;
    return [
      `${row.measure} (${row.word})`,
      ...CATEGORIES.map((category) =>
        (cells[category] ?? []).map(plain).join(" / "),
      ),
    ];
  }),
];

const coverageTable = ({
  conditions,
  leftOut,
  movementNotKnown,
}: Fit): Table => {
  const from = (rows: readonly ConditionRow[], condition: string) =>
    two(rows.find((row) => row.condition === condition)?.coverage);
  return [
    [
      "Condition",
      "Covered",
      "Left out of the fit",
      ...CATEGORIES,
      "Held with the right word",
      "Judged, glare not known",
      "Judged, movement not known",
    ],
    ...inOrder(conditions).map((row) => [
      row.condition,
      two(row.coverage),
      from(leftOut, row.condition),
      ...CATEGORIES.map((category) => two(row.by[category])),
      two(row.rightWord),
      two(row.withoutAWordOnGlare),
      two(movementNotKnown.atEveryFrame[row.condition]),
    ]),
  ];
};

const phoneTable = ({ atThePhonesRate, movementNotKnown }: Fit): Table => [
  [
    "Condition, at 7.5 frames a second",
    "Covered",
    ...CATEGORIES,
    "Judged, glare not known",
    "Judged, movement not known",
  ],
  ...inOrder(atThePhonesRate)
    .filter(({ by }) => CATEGORIES.some((category) => by[category] !== 1))
    .map((row) => [
      `${row.condition}, at 7.5 a second`,
      two(row.coverage),
      ...CATEGORIES.map((category) => two(row.by[category])),
      two(row.withoutAWordOnGlare),
      two(movementNotKnown.atThePhonesRate[row.condition]),
    ]),
];

const CAMERA = 30;
const ratesTable = (
  rows: ReturnType<typeof rowsAtRates>,
  gates: readonly Gate[],
): Table => [
  [
    "Condition, by frames a second",
    ...EVERY.map((every) => String(CAMERA / every)),
    `Candles alone, at ${CAMERA / 5}`,
    "Asked",
  ],
  ...inOrder(rows.get(1)?.[0] ?? []).map(({ condition }) => {
    const { atLeast, atMost } =
      gates.find(
        (gate) => gate.figure === "coverage" && gate.condition === condition,
      ) ?? {};
    return [
      `${condition}, by rate`,
      ...EVERY.map((every) =>
        two(overAllStarts(rows, every, condition, ({ coverage }) => coverage)),
      ),
      two(overAllStarts(rows, 5, condition, ({ by }) => by["candle"])),
      atMost === undefined
        ? `at least ${two(atLeast)}`
        : `at most ${two(atMost)}`,
    ];
  }),
];

const testTable = (
  { conditions, intervalsByPairs }: OnTest,
  calibration: Fit,
): Table => [
  [
    "Condition, on test",
    "Covered",
    "Interval, by pairs",
    "On calibration",
    ...CATEGORIES,
    "Held with the right word",
    "Judged, glare not known",
  ],
  ...inOrder(conditions).map((row) => {
    const [, interval = []] =
      Object.entries(intervalsByPairs).find(([name]) =>
        name.endsWith(`: ${row.condition}`),
      ) ?? [];
    return [
      `${row.condition}, on test`,
      three(row.coverage),
      interval.map((end) => three(Math.min(1, end))).join(" to "),
      three(
        calibration.conditions.find(
          ({ condition }) => condition === row.condition,
        )?.coverage,
      ),
      ...CATEGORIES.map((category) => two(row.by[category])),
      two(row.rightWord),
      two(row.withoutAWordOnGlare),
    ];
  }),
];

const apart = ({ labels: { difference, pairs } }: ConditionRow) => {
  const [value, low, high] = difference;
  return `${two(value)} (${two(low)} to ${two(high)}), ${pairs} pairs`;
};

const labelsTable = (
  { conditions }: Fit,
  { conditions: onTest }: OnTest,
): Table => [
  [
    "Condition",
    "Held, normal",
    "Held, anomalous",
    "Anomalous less normal, on pairs",
    "The same on test",
  ],
  ...inOrder(conditions).flatMap((row) => {
    const test = onTest.find(({ condition }) => condition === row.condition);
    return test && (row.held > 0 || test.held > 0)
      ? [
          [
            row.condition,
            two(row.labels.normal),
            two(row.labels.anomaly),
            apart(row),
            apart(test),
          ],
        ]
      : [];
  }),
];

const otherwiseTable = ({ otherwise }: Fit): Table => [
  [
    "Made in another way, 40 pictures each",
    "Held",
    "With the right word",
    "Words",
  ],
  ...[...otherwise]
    .sort((a, b) => (a.condition < b.condition ? -1 : 1))
    .map(({ condition, held, of, rightWord, words }) => [
      condition,
      `${held} of ${of}`,
      two(rightWord),
      Object.entries(words)
        .map(([word, count]) => `${word} ${count}`)
        .join(", ") || "–",
    ]),
];

const shiftsTable = ({ shifts }: Fit): Table => [
  [
    "At 7.5 frames a second, clean",
    "Shifts",
    "Moved, median px",
    "Not known",
    "Wrong by over 8 px though sure",
  ],
  ...shifts.map(
    ({ category, shifts: of, movedMedian, notKnown, wrongThoughSure }) => [
      category,
      String(of),
      plain(movedMedian),
      two(notKnown),
      wrongThoughSure?.toFixed(4) ?? "–",
    ],
  ),
];

const timeTable = ({ runners }: Time): Table => [
  [
    "Runner",
    "Processor",
    "Gate, p50 / p95",
    "Gate at 4×, p50 / p95",
    "Reading the pixels at 4×, p50 / p95",
  ],
  ...runners.map(({ runner, processor, at1, at4 }) => [
    runner,
    processor,
    ...[at1.gate, at4.gate, at4.pixels].map(
      ({ p50, p95 }) => `${p50.toFixed(1)} / ${p95.toFixed(1)}`,
    ),
  ]),
];

const FITTED = "evals/results/quality/calibration.json";
const TIMED = "evals/results/quality/time.json";
const ASKED = "evals/src/harness/thresholds.json";
export const ON_TEST = "evals/results/quality/test.json";

export const tablesOf = (
  fit = readJson<Fit>(FITTED),
  time = readJson<Time>(TIMED),
  test = readJson<OnTest>(ON_TEST),
  { gates } = readJson<{ gates: Gate[] }>(ASKED),
): readonly Table[] => [
  limitsTable(fit),
  spreadTable(fit),
  testTable(test, fit),
  coverageTable(fit),
  phoneTable(fit),
  ratesTable(rowsAtRates(), gates),
  labelsTable(fit, test),
  otherwiseTable(fit),
  shiftsTable(fit),
  timeTable(time),
];

export const written = ([head = [], ...body]: Table) =>
  [head, head.map(() => "---"), ...body]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
