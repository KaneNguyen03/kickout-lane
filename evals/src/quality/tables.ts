import { QUALITY_WORDS } from "@kickout-lane/core";
import type { reported } from "./fit.ts";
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
export type Table = readonly (readonly string[])[];

const two = (value: number | null | undefined) =>
  value === null || value === undefined ? "–" : value.toFixed(2);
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
  atThePhonesRate,
}: Fit): Table => {
  const from = (rows: readonly ConditionRow[], condition: string) =>
    two(rows.find((row) => row.condition === condition)?.coverage);
  return [
    [
      "Condition",
      "Covered",
      "Left out of the fit",
      "At 8 frames a second",
      ...CATEGORIES,
      "Held with the right word",
      "Judged without a word on glare",
    ],
    ...inOrder(conditions).map((row) => [
      row.condition,
      two(row.coverage),
      from(leftOut, row.condition),
      from(atThePhonesRate, row.condition),
      ...CATEGORIES.map((category) => two(row.by[category])),
      two(row.rightWord),
      two(row.withoutAWordOnGlare),
    ]),
  ];
};

const labelsTable = ({ conditions }: Fit): Table => [
  [
    "Condition",
    "Held, normal",
    "Held, anomalous",
    "Anomalous less normal, on pairs",
  ],
  ...inOrder(conditions)
    .filter(({ held }) => held > 0)
    .map(({ condition, labels }) => {
      const [value, low, high] = labels.difference;
      return [
        condition,
        two(labels.normal),
        two(labels.anomaly),
        `${two(value)} (${two(low)} to ${two(high)}), ${labels.pairs} pairs`,
      ];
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
    "At 8 frames a second, clean",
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

export const tablesOf = (fit: Fit, time: Time): readonly Table[] => [
  limitsTable(fit),
  spreadTable(fit),
  coverageTable(fit),
  labelsTable(fit),
  otherwiseTable(fit),
  shiftsTable(fit),
  timeTable(time),
];

export const written = ([head = [], ...body]: Table) =>
  [head, head.map(() => "---"), ...body]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
