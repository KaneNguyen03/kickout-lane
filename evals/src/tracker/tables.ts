import { TRACKING, trackerOf } from "@kickout-lane/core";
import { CATEGORIES } from "../quality/report.ts";
import { readJson } from "../sequences/system.ts";
import type { Chosen, Compared } from "./choose.ts";
import type { Looks } from "./looks.ts";
import type { LooksOf, NumbersOf, Report } from "./figures.ts";
import { DRAWN, toldOf } from "./films.ts";
import { rowOf, shareWithin, type Table } from "./against.ts";
import { PLAYED } from "./worked.ts";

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
      readonly boxes: number;
      readonly tracker: { readonly p50: number; readonly p95: number };
    }[];
  }[];
};
export type Choice = Chosen;

const CHOICE = "evals/results/tracker/choice.json";
export const CALIBRATION = "evals/results/tracker/calibration.json";
export const TEST = "evals/results/tracker/test.json";
export const TIME = "evals/results/tracker/time.json";

const CONDITIONS = [
  ["clean", "clean"],
  ["drops-severe", "severe drops"],
  ["shake-severe", "severe shake"],
  ["motion-severe", "severe motion"],
] as const;
const RATES = ["30", "7.5", "6"];
const BOXES = ["true", "bent"] as const;

const two = (value: number) => value.toFixed(2);
const three = (value: number) => value.toFixed(3);
const share = (held: number, of: number) => (of > 0 ? held / of : NaN);

const costsTable = ({ rounds }: Choice): Table => {
  const form = rounds.find(({ step }) => step === "the form");
  const say = ({ name, cost, more, low, high, tied }: Compared) => [
    name,
    three(cost),
    more === 0 ? "–" : `${three(more)} (${three(low)} to ${three(high)})`,
    form && name in form.dropped
      ? "dropped"
      : name === form?.taken
        ? "taken"
        : tied
          ? "tied"
          : "",
  ];
  return [
    ["Form, at its own best numbers", "Cost", "More than the best", ""],
    ...(form?.rows ?? []).map(say),
  ];
};

const numbersTable = (
  { numbers }: Report,
  head = "Part, condition, frames a second",
  rates: readonly string[] = RATES,
): Table => {
  const find = (where: Partial<NumbersOf>) => rowOf(numbers, where);
  return [
    [
      head,
      "Parts",
      "Kept, true boxes",
      "Kept, bent boxes",
      "Shared",
      "Lost",
      "Exchanged, times",
      "Found again",
      "Two under one number",
      "Tracks on nothing",
      "Still, kept",
      "Centre, kept",
    ],
    ...CATEGORIES.flatMap((category) =>
      CONDITIONS.flatMap(([condition, name]) =>
        rates.map((rate) => {
          const [right, bent] = BOXES.map((boxes) =>
            find({ category, condition, rate, boxes, tracker: "chosen" }),
          );
          const simple = (tracker: "still" | "centre") =>
            BOXES.map((boxes) => {
              const row = find({ category, condition, rate, tracker, boxes });
              return two(share(row?.counts.kept ?? 0, row?.counts.parts ?? 0));
            }).join(" / ");
          const both = (
            figure:
              "shared" | "lost" | "exchanged" | "foundAgain" | "twoUnderOne",
          ) =>
            `${right?.counts[figure] ?? "–"} / ${bent?.counts[figure] ?? "–"}`;
          return [
            `${category}, ${name}, ${rate}`,
            `${right?.counts.parts ?? "–"} / ${bent?.counts.parts ?? "–"}`,
            shareWithin(right, "kept"),
            shareWithin(bent, "kept"),
            both("shared"),
            both("lost"),
            both("exchanged"),
            both("foundAgain"),
            both("twoUnderOne"),
            `${bent?.counts.onNothing ?? "–"} of ${bent?.counts.tracks ?? "–"}`,
            simple("still"),
            simple("centre"),
          ];
        }),
      ),
    ),
  ];
};

const LINES = [
  ["30 a second, one crop", "30", 1],
  ["30 a second, two crops", "30", 2],
  ["74 ms, two crops: the laptop's sum", "74 ms", 2],
  ["125 ms, one crop: as the plan counted", "125 ms", 1],
  ["173 ms, one crop: the phone's sum", "173 ms", 1],
  ["223 ms, two crops: the phone with a second", "223 ms", 2],
] as const;

const looksFinder =
  ({ looks }: Report) =>
  (where: Partial<LooksOf>) =>
    rowOf(looks, where);

const shareOf = (
  row: { readonly counts: Looks } | undefined,
  figure: "three" | "four" | "enough" | "bound",
) => (row ? two(share(row.counts[figure], row.counts.parts)) : "–");

const looksTable = (
  report: Report,
  condition: string,
  called: string,
): Table => {
  const find = looksFinder(report);
  return [
    [
      `Part, worked frames and crops, ${called}`,
      "Enough for its verdict",
      "Three looks",
      "Four looks",
      "On bent boxes, enough",
      "With the true numbers",
      "Fair turns",
      "No choice passes",
    ],
    ...CATEGORIES.flatMap((category) =>
      LINES.map(([name, at, crops]) => {
        const where = { category, condition, at, crops };
        const own = {
          ...where,
          boxes: "true",
          numbers: "the tracker's",
          who: "by the rule",
        } as const;
        const row = find(own);
        return [
          `${category}, ${name}, ${called}`,
          shareWithin(row, "enough", 2),
          shareOf(row, "three"),
          shareOf(row, "four"),
          shareOf(find({ ...own, boxes: "bent" }), "enough"),
          shareOf(find({ ...own, numbers: "the true ones" }), "enough"),
          shareOf(find({ ...own, who: "fair turns" }), "enough"),
          shareOf(row, "bound"),
        ];
      }),
    ),
  ];
};

const readingsTable = (report: Report): Table => {
  const find = looksFinder(report);
  const lines = LINES.filter(([, at, crops]) =>
    [
      ["30", 1],
      ["30", 2],
      ["74 ms", 2],
      ["173 ms", 1],
    ].some(([when, how]) => when === at && how === crops),
  );
  const enough = (category: string, at: string, crops: 1 | 2, who: string) =>
    shareOf(
      find({
        category,
        condition: "clean",
        at,
        crops,
        boxes: "true",
        numbers: "the tracker's",
        who,
      }),
      "enough",
    );
  return [
    [
      "Enough looks, clean, by the other readings",
      "As above",
      "Narrow parts too",
      "A look only after a quarter of the width",
    ],
    ...CATEGORIES.flatMap((category) =>
      lines.map(([name, at, crops]) => [
        `${category}, ${name}, read otherwise`,
        enough(category, at, crops, "by the rule"),
        enough(category, at, crops, "by the rule, narrow parts too"),
        enough(
          category,
          at,
          crops,
          "by the rule, a look only after a quarter of the width",
        ),
      ]),
    ),
  ];
};

const forecastTable = (
  report: Report,
  condition: string,
  called: string,
  categories: readonly string[],
): Table => {
  const find = looksFinder(report);
  return [
    [
      `The forecast, ${called}`,
      "Crops, true / bent",
      "For parts that then left without enough",
      "Of these spare: the forecast had given the part up",
      "Of these on a forecast that was too long",
      "On nothing or on two parts",
      "Parts given up that could have made it",
    ],
    ...categories.flatMap((category) =>
      LINES.map(([name, at, crops]) => {
        const rows = BOXES.map((boxes) =>
          find({
            category,
            condition,
            at,
            crops,
            boxes,
            numbers: "the tracker's",
            who: "by the rule",
          }),
        );
        const both = (figure: keyof Looks) =>
          rows.map((row) => row?.counts[figure] ?? "–").join(" / ");
        return [
          `${category}, ${name}, forecast, ${called}`,
          both("crops"),
          both("spentInVain"),
          both("spare"),
          both("forecastTooLong"),
          both("onNothing"),
          both("givenUpWrongly"),
        ];
      }),
    ),
  ];
};

const otherMiddleTable = (report: Report, choice: Choice): Table => {
  const { taken, otherMiddle } = choice;
  if (!otherMiddle) {
    return [];
  }
  const find = (
    category: string,
    condition: string,
    rate: string,
    boxes: "true" | "bent",
    tracker: NumbersOf["tracker"],
  ) => rowOf(report.numbers, { category, condition, rate, boxes, tracker });
  return [
    [
      "Kept, by the two middle values",
      `Least IoU ${taken.numbers.least}, taken`,
      `Least IoU ${otherMiddle.numbers.least}`,
    ],
    ...["candle", "capsules"].flatMap((category) =>
      RATES.flatMap((rate) =>
        BOXES.map((boxes) => [
          `${category}, severe shake, ${rate} a second, ${boxes} boxes, either middle`,
          ...(["chosen", "the other middle"] as const).map((tracker) =>
            shareWithin(
              find(category, "shake-severe", rate, boxes, tracker),
              "kept",
            ),
          ),
        ]),
      ),
    ),
  ];
};

const filmsTable = (): Table => [
  [
    "Drawn film",
    "Parts",
    "Kept at 30, 7.5 and 6 a second",
    "Kept, without the picture's shift",
    "Numbers given",
    "Parts that share a number",
  ],
  ...DRAWN.map((film) => {
    const [seen, blind] = [true, false].map((withPicture) =>
      [1, 4, 5].map((apart) =>
        toldOf(film, apart, trackerOf(TRACKING), withPicture),
      ),
    );
    const each = (told: typeof seen, figure: "kept" | "numbers" | "shared") =>
      (told ?? []).map((one) => one[figure]).join(", ");
    return [
      film.name,
      String(film.film.parts.length),
      each(seen, "kept"),
      each(blind, "kept"),
      each(seen, "numbers"),
      each(seen, "shared"),
    ];
  }),
];

const timeTable = ({ runners }: Timed): Table => {
  const all = runners.flatMap(({ rows }) => rows);
  const sorted = (values: readonly number[]) =>
    [...new Set(values)].sort((a, b) => a - b);
  const worst = (
    parts: number,
    throttle: number,
    by: number,
    rank: "p50" | "p95",
  ) =>
    Math.max(
      ...all.flatMap((row) =>
        row.parts === parts && row.throttle === throttle && row.by === by
          ? [row.tracker[rank]]
          : [],
      ),
    );
  const belts = sorted(all.map(({ by }) => by));
  return [
    [
      "Parts on the belt",
      ...belts.flatMap((by) => {
        const belt = by === 0 ? "Even belt" : `Shaken by up to ${by} px`;
        return [`${belt}, p50 / p95`, `${belt}, at 4×`];
      }),
    ],
    ...sorted(all.map(({ parts }) => parts)).map((parts) => [
      `${parts} on the belt`,
      ...belts.flatMap((by) =>
        [1, 4].map((throttle) =>
          (["p50", "p95"] as const)
            .map((rank) => two(worst(parts, throttle, by, rank)))
            .join(" / "),
        ),
      ),
    ]),
  ];
};

export const reportTables = (report: Report): readonly Table[] => [
  numbersTable(report),
  numbersTable(
    report,
    "Part, condition, the phone's own sum",
    [PLAYED.phone, PLAYED.phoneWithTwo].map(({ name }) => name),
  ),
  looksTable(report, "clean", "clean"),
  looksTable(report, "drops-severe", "severe drops"),
  readingsTable(report),
  forecastTable(report, "clean", "clean", CATEGORIES),
  forecastTable(report, "drops-severe", "severe drops", ["candle", "capsules"]),
];

export const tablesOf = (
  report = readJson<Report>(CALIBRATION),
  choice = readJson<Choice>(CHOICE),
  time = readJson<Timed>(TIME),
): readonly Table[] =>
  [
    costsTable(choice),
    ...reportTables(report),
    otherMiddleTable(report, choice),
    filmsTable(),
    timeTable(time),
  ].filter((table) => table.length > 0);

export const written = ([head = [], ...body]: Table) =>
  [head, head.map(() => "---"), ...body]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
