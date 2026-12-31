import { TRACKING, trackerOf } from "@kickout-lane/core";
import { CATEGORIES } from "../quality/report.ts";
import { readJson } from "../sequences/system.ts";
import type { Compared, Round } from "./choose.ts";
import type { Looks } from "./looks.ts";
import type { LooksOf, NumbersOf, Report } from "./figures.ts";
import { DRAWN, toldOf } from "./films.ts";

export type Table = readonly (readonly string[])[];
export type Timed = {
  readonly runner: string;
  readonly processor: string;
  readonly rows: readonly {
    readonly throttle: number;
    readonly parts: number;
    readonly boxes: number;
    readonly tracker: { readonly p50: number; readonly p95: number };
  }[];
};
export type Choice = { readonly rounds: readonly Round[] };

const CHOICE = "evals/results/tracker/choice.json";
export const CALIBRATION = "evals/results/tracker/calibration.json";
const TIME = "evals/results/tracker/time.json";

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

const numbersTable = ({ numbers }: Report): Table => {
  const find = (where: Partial<NumbersOf>) =>
    numbers.find((row) =>
      Object.entries(where).every(
        ([name, value]) => row.where[name as keyof NumbersOf] === value,
      ),
    );
  return [
    [
      "Part, condition, frames a second",
      "Parts",
      "Kept, true boxes",
      "Kept, bent boxes",
      "Shared",
      "Lost",
      "Exchanged",
      "Found again",
      "Two under one number",
      "Tracks on nothing",
      "Still, kept",
      "Centre, kept",
    ],
    ...CATEGORIES.flatMap((category) =>
      CONDITIONS.flatMap(([condition, name]) =>
        RATES.map((rate) => {
          const [right, bent] = BOXES.map((boxes) =>
            find({ category, condition, rate, boxes, tracker: "chosen" }),
          );
          const simple = (tracker: "still" | "centre") =>
            BOXES.map((boxes) => {
              const row = find({ category, condition, rate, tracker, boxes });
              return two(share(row?.counts.kept ?? 0, row?.counts.parts ?? 0));
            }).join(" / ");
          const kept = (row: typeof right) =>
            row
              ? `${three(share(row.counts.kept, row.counts.parts))} (${three(row.between[0])} to ${three(row.between[1])})`
              : "–";
          const both = (
            figure:
              "shared" | "lost" | "exchanged" | "foundAgain" | "twoUnderOne",
          ) =>
            `${right?.counts[figure] ?? "–"} / ${bent?.counts[figure] ?? "–"}`;
          return [
            `${category}, ${name}, ${rate}`,
            `${right?.counts.parts ?? "–"} / ${bent?.counts.parts ?? "–"}`,
            kept(right),
            kept(bent),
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
    looks.find((row) =>
      Object.entries(where).every(
        ([name, value]) => row.where[name as keyof LooksOf] === value,
      ),
    );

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
        const [low = NaN, high = NaN] = row?.between ?? [];
        return [
          `${category}, ${name}, ${called}`,
          `${shareOf(row, "enough")} (${two(low)} to ${two(high)})`,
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

const forecastTable = (report: Report): Table => {
  const find = looksFinder(report);
  return [
    [
      "The forecast, clean",
      "Crops, true / bent",
      "Spent on parts that then left without enough",
      "Spent on nothing or on two parts",
      "Parts given up that could have made it",
    ],
    ...CATEGORIES.flatMap((category) =>
      LINES.map(([name, at, crops]) => {
        const rows = BOXES.map((boxes) =>
          find({
            category,
            condition: "clean",
            at,
            crops,
            boxes,
            numbers: "the tracker's",
            who: "by the rule",
          }),
        );
        const both = (say: (counts: Looks) => string) =>
          rows.map((row) => (row ? say(row.counts) : "–")).join(" / ");
        return [
          `${category}, ${name}, forecast`,
          both((counts) => String(counts.crops)),
          both(({ spentInVain, crops: all }) => two(share(spentInVain, all))),
          both(({ onNothing, crops: all }) => two(share(onNothing, all))),
          both(({ givenUpWrongly, parts }) => `${givenUpWrongly} of ${parts}`),
        ];
      }),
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

const timeTable = (timed: readonly Timed[]): Table => {
  const parts = [
    ...new Set(timed.flatMap(({ rows }) => rows.map((row) => row.parts))),
  ].sort((a, b) => a - b);
  const worst = (count: number, throttle: number, rank: "p50" | "p95") =>
    Math.max(
      ...timed.flatMap(({ rows }) =>
        rows.flatMap((row) =>
          row.parts === count && row.throttle === throttle
            ? [row.tracker[rank]]
            : [],
        ),
      ),
    );
  return [
    [
      "Parts on the belt",
      "p50 / p95, ms",
      "At 4×, p50 / p95, ms",
      "The runners' p95 at 4×",
    ],
    ...parts.map((count) => [
      `${count} on the belt`,
      ...[1, 4].map((throttle) =>
        [worst(count, throttle, "p50"), worst(count, throttle, "p95")]
          .map(two)
          .join(" / "),
      ),
      timed
        .map(({ rows }) =>
          rows.find((row) => row.parts === count && row.throttle === 4),
        )
        .map((row) => (row ? two(row.tracker.p95) : "–"))
        .join(", "),
    ]),
  ];
};

export const tablesOf = (
  report = readJson<Report>(CALIBRATION),
  choice = readJson<Choice>(CHOICE),
  time = readJson<readonly Timed[]>(TIME),
): readonly Table[] => [
  costsTable(choice),
  numbersTable(report),
  looksTable(report, "clean", "clean"),
  looksTable(report, "drops-severe", "severe drops"),
  readingsTable(report),
  forecastTable(report),
  filmsTable(),
  timeTable(time),
];

export const written = ([head = [], ...body]: Table) =>
  [head, head.map(() => "---"), ...body]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
