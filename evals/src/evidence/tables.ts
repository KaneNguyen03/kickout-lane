import { CONDITIONS, conditionName } from "@kickout-lane/core";
import { CATEGORIES } from "../quality/report.ts";
import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import {
  badJudged,
  goodJudged,
  verdictsIn,
  type Between,
  type ByDraw,
  type Counts,
  type Row,
} from "./count.ts";
import { LINES } from "./judge.ts";
import { WITH_EVERY_SCORER, type Report, type Where } from "./report.ts";
import { OF_NOTHING, OF_PARTS, RIGHT } from "./scorers.ts";

export const CALIBRATION = "evals/results/evidence/calibration.json";
export const TIME = "evals/results/evidence/time.json";

type Took = { readonly p50: number; readonly p95: number };
export type Timed = {
  readonly commit: string;
  readonly files: Readonly<Record<string, string>>;
  readonly runners: readonly {
    readonly runner: string;
    readonly processor: string;
    readonly rows: readonly {
      readonly throttle: number;
      readonly parts: number;
      readonly by: number;
      readonly tracker: Took;
      readonly withTheMachine: Took;
    }[];
  }[];
};

const SHOWN = [LINES.phone, LINES.second, LINES.camera];
const BOXES = [
  ["true", "right boxes"],
  ["bent", "bent boxes"],
] as const;
const CALLED: Readonly<Record<string, string>> = {
  clean: "clean",
  "drops-severe": "severe drops",
  "shake-severe": "severe shake",
};

const two = (value: number) => value.toFixed(2);
const share = (held: number, of: number) => (of > 0 ? two(held / of) : "–");
const within = (between: Between) =>
  between ? `${two(between[0])} to ${two(between[1])}` : "–";

const finder = ({ rows }: Report) => {
  const keyOf = (where: Where) => JSON.stringify(Object.entries(where).sort());
  const byKey = new Map(rows.map((row) => [keyOf(row.where), row]));
  return (where: Where): Row<Where> => {
    const row = byKey.get(keyOf(where));
    if (!row) {
      throw new Error(`no row of ${Object.values(where).join(", ")}`);
    }
    return row;
  };
};
type Find = ReturnType<typeof finder>;

const spreadOf = ({ draws }: Row<Where>, byDraw: readonly number[]) =>
  draws === 1 ? "–" : `${Math.min(...byDraw)} to ${Math.max(...byDraw)}`;

const defectiveTable = (find: Find): Table => [
  [
    "Defective parts that were passed, of those with a verdict, clean",
    ...CATEGORIES,
    "all",
    "in one draw",
    "Defective parts without a verdict",
    "Good parts that were failed, of those with a verdict",
    "in one draw",
    "Pictures covered",
  ],
  ...OF_PARTS.flatMap(({ name }) =>
    SHOWN.flatMap((line) =>
      BOXES.map(([boxes, called]) => {
        const own = CATEGORIES.map((category) =>
          find({
            condition: "clean",
            category,
            boxes,
            line: line.name,
            scorer: name,
          }),
        );
        const sum = (of: (counts: Counts) => number) =>
          own.reduce((total, { counts }) => total + of(counts), 0);
        const [first] = own;
        const inOneDraw = (of: keyof ByDraw) =>
          first
            ? spreadOf(
                first,
                first.byDraw[of].map((_, draw) =>
                  own.reduce(
                    (total, { byDraw }) => total + (byDraw[of][draw] ?? 0),
                    0,
                  ),
                ),
              )
            : "–";
        const ofThem = (wrong: number, all: number) =>
          `${wrong} of ${all}: ${all > 0 ? (wrong / all).toFixed(3) : "–"}`;
        return [
          `${name}, ${line.name}, ${called}`,
          ...own.map(
            ({ counts }) => `${counts.passedThoughBad} of ${badJudged(counts)}`,
          ),
          ofThem(
            sum(({ passedThoughBad }) => passedThoughBad),
            sum(badJudged),
          ),
          inOneDraw("passedThoughBad"),
          share(
            sum(({ bad }) => bad) - sum(badJudged),
            sum(({ bad }) => bad),
          ),
          ofThem(
            sum(({ failedThoughGood }) => failedThoughGood),
            sum(goodJudged),
          ),
          inOneDraw("failedThoughGood"),
          share(
            sum(({ covered }) => covered),
            sum(({ pictures }) => pictures),
          ),
        ];
      }),
    ),
  ),
];

const verdictTable = (find: Find): Table => [
  [
    "Who gets a verdict, always right",
    "Parts, right boxes",
    "Good / defective parts, right boxes",
    "Parts, bent boxes",
    "Pictures, right boxes",
    "Pictures, bent boxes",
    "Early, right / bent",
    "Frames to it, p50 / p95",
  ],
  ...WITH_EVERY_SCORER.flatMap((condition) =>
    CATEGORIES.flatMap((category) =>
      [...SHOWN, LINES.laptop].map((line) => {
        const [right, bent] = BOXES.map(([boxes]) =>
          find({
            condition,
            category,
            boxes,
            line: line.name,
            scorer: RIGHT.name,
          }),
        );
        const parts = (row = right) =>
          row
            ? `${share(verdictsIn(row.counts), row.counts.parts)} (${within(row.between.withAVerdict)})`
            : "–";
        const pictures = (row = right) =>
          row
            ? `${share(row.counts.covered, row.counts.pictures)} (${within(row.between.covered)})`
            : "–";
        return [
          `${category}, ${CALLED[condition] ?? condition}, ${line.name}`,
          parts(right),
          right
            ? `${share(goodJudged(right.counts), right.counts.parts - right.counts.bad)} / ${share(badJudged(right.counts), right.counts.bad)}`
            : "–",
          parts(bent),
          pictures(right),
          pictures(bent),
          `${right?.counts.early ?? "–"} / ${bent?.counts.early ?? "–"}`,
          `${right?.time.p50 ?? "–"} / ${right?.time.p95 ?? "–"}`,
        ];
      }),
    ),
  ),
];

const THE_GATES = [
  "too dark",
  "too much glare",
  "too noisy",
  "moving",
  "blurred",
  "too compressed",
] as const;
const REASONS = [
  "partly out of view",
  "too small",
  "not a known part",
  "the gate's word",
  "movement not known",
  "not sure",
  "did not move",
  "not enough looks",
] as const;

const wordsTable = (find: Find): Table => [
  ["With which word the numbers leave", "Numbers", "PASS", "FAIL", ...REASONS],
  ...[RIGHT.name, "right in 0.8 of the looks"].flatMap((scorer) =>
    BOXES.flatMap(([boxes, called]) =>
      CATEGORIES.flatMap((category) =>
        SHOWN.map((line) => {
          const { counts, held, draws } = find({
            condition: "clean",
            category,
            boxes,
            line: line.name,
            scorer,
          });
          return [
            `${category}, clean, ${line.name}, ${called}, ${scorer}${draws > 1 ? `, ${draws} draws` : ""}`,
            ...[counts.numbers, counts.numbersPassed, counts.numbersFailed].map(
              String,
            ),
            ...REASONS.map((reason) =>
              String(
                reason === "the gate's word"
                  ? THE_GATES.reduce((sum, word) => sum + (held[word] ?? 0), 0)
                  : (held[reason] ?? 0),
              ),
            ),
          ];
        }),
      ),
    ),
  ),
];

const numbersTable = (find: Find): Table => [
  [
    "Numbers that lie, bent boxes",
    "Numbers with a verdict",
    "Untrue of one of their parts",
    "Pictures with an early verdict",
    ...OF_NOTHING.map(
      ({ name, draws }) =>
        `${name === "calls nothing good" ? "PASS" : "FAIL"} on nothing: ${name}${draws > 1 ? ", a draw" : ""}`,
    ),
  ],
  ...WITH_EVERY_SCORER.flatMap((condition) =>
    CATEGORIES.flatMap((category) =>
      SHOWN.map((line) => {
        const at = {
          condition,
          category,
          boxes: "bent",
          line: line.name,
        } as const;
        const { counts } = find({ ...at, scorer: RIGHT.name });
        return [
          `${category}, ${CALLED[condition] ?? condition}, ${line.name}, bent`,
          String(counts.numbersPassed + counts.numbersFailed),
          String(counts.untrueOfAPart),
          String(counts.early),
          ...OF_NOTHING.map(({ name }) => {
            const row = find({ ...at, scorer: name });
            const onNothing =
              row.counts.failedOnNothing + row.counts.passedOnNothing;
            return row.draws === 1
              ? String(onNothing)
              : `${(onNothing / row.draws).toFixed(1)} (${spreadOf(row, row.byDraw.failedOnNothing)})`;
          }),
        ];
      }),
    ),
  ),
];

const conditionsTable = (find: Find, { gates }: Report): Table => [
  [
    "Pictures covered, always right, right boxes",
    "Asked at 30",
    ...SHOWN.map(({ name }) => name),
  ],
  ...CONDITIONS.map(conditionName).map((condition) => {
    const gate = gates.find(
      (one) => one.figure === "coverage" && one.condition === condition,
    );
    const at = (line: string) =>
      CATEGORIES.map(
        (category) =>
          find({
            condition,
            category,
            boxes: "true",
            line,
            scorer: RIGHT.name,
          }).counts,
      );
    return [
      condition,
      gate
        ? `${gate.atLeast === undefined ? `at most ${two(gate.atMost ?? NaN)}` : `at least ${two(gate.atLeast)}`}${gate.met ? "" : ", missed"}`
        : "–",
      ...SHOWN.map(({ name }) => {
        const own = at(name);
        const sum = (figure: "covered" | "pictures") =>
          own.reduce((total, counts) => total + counts[figure], 0);
        const each = own.map(({ covered, pictures }) =>
          share(covered, pictures),
        );
        return `${(sum("covered") / sum("pictures")).toFixed(3)} (${each.join(" / ")})`;
      }),
    ];
  }),
];

const gatesTable = ({ gates }: Report): Table => [
  ["Entry 7's other gates, always right", "Asked", "Found", "Met"],
  ...gates
    .filter(({ figure }) => figure !== "coverage")
    .map(({ figure, condition, atMost, value, met }) => [
      `${figure}, ${condition}`,
      `at most ${atMost ?? "–"}`,
      value === null ? "–" : String(Number(value.toPrecision(3))),
      met ? "yes" : "no",
    ]),
];

const timeTable = ({ runners }: Timed): Table => {
  const all = runners.flatMap(({ rows }) => rows);
  const slowest = (
    what: "tracker" | "withTheMachine",
    on: { parts: number; by: number; throttle: number },
    rank: keyof Took,
  ) =>
    Math.max(
      ...all.flatMap((row) =>
        row.parts === on.parts &&
        row.by === on.by &&
        row.throttle === on.throttle
          ? [row[what][rank]]
          : [],
      ),
    );
  return [
    [
      "Slowest of eight runners",
      "Even belt, p50 / p95",
      "Even belt, at 4×",
      "Shaken by up to 25 px, p50 / p95",
      "Shaken by up to 25 px, at 4×",
    ],
    ...[18, 40].flatMap((parts) =>
      (
        [
          ["tracker", "tracker and choice of crops"],
          ["withTheMachine", "tracker, choice of crops and verdicts"],
        ] as const
      ).map(([what, called]) => [
        `${parts} on the belt: ${called}`,
        ...[0, 25].flatMap((by) =>
          [1, 4].map((throttle) =>
            (["p50", "p95"] as const)
              .map((rank) => two(slowest(what, { parts, by, throttle }, rank)))
              .join(" / "),
          ),
        ),
      ]),
    ),
  ];
};

export const tablesOf = (
  report = readJson<Report>(CALIBRATION),
  time = readJson<Timed>(TIME),
): readonly Table[] => {
  const find = finder(report);
  return [
    defectiveTable(find),
    verdictTable(find),
    wordsTable(find),
    numbersTable(find),
    conditionsTable(find, report),
    gatesTable(report),
    timeTable(time),
  ];
};
