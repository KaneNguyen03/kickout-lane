import { CATEGORIES } from "../quality/report.ts";
import type { LooksOf, NumbersOf, Report, Row } from "./figures.ts";

export type Table = readonly (readonly string[])[];

const LIKELY = 0.025;

export const mostThatCouldBeLost = (pairs: number) => 1 - LIKELY ** (1 / pairs);

export const shareWithin = (
  row: Row<unknown, { readonly parts: number }> | undefined,
  figure: string,
  digits = 3,
): string => {
  const between = row?.between[figure];
  const held = (row?.counts as Readonly<Record<string, number>> | undefined)?.[
    figure
  ];
  if (!row || !between || held === undefined) {
    return "–";
  }
  const [low, high] = between;
  const share = (held / row.counts.parts).toFixed(digits);
  return low === high
    ? `${share} (no spread)`
    : `${share} (${low.toFixed(digits)} to ${high.toFixed(digits)})`;
};

export const rowOf = <Where extends object, Of>(
  rows: readonly Row<Where, Of>[],
  where: Partial<Where>,
) =>
  rows.find((row) =>
    Object.entries(where).every(
      ([name, value]) => row.where[name as keyof Where] === value,
    ),
  );

type Asked = {
  readonly says: string;
  readonly figure: string;
} & (
  | { readonly numbers: Partial<NumbersOf> }
  | { readonly looks: Partial<LooksOf> }
);

const BOXES = [
  ["true", "right boxes"],
  ["bent", "bent boxes"],
] as const;
const PHONE: Partial<LooksOf> = {
  condition: "clean",
  boxes: "true",
  numbers: "the tracker's",
};

export const ASKED: readonly Asked[] = [
  ...CATEGORIES.flatMap((category) =>
    BOXES.map(([boxes, called]) => ({
      says: `1. Kept, clean, 6 a second, ${called}: ${category}`,
      figure: "kept",
      numbers: {
        category,
        boxes,
        condition: "clean",
        rate: "6",
        tracker: "chosen" as const,
      },
    })),
  ),
  ...(["kept", "shared"] as const).flatMap((figure) =>
    ["7.5", "6"].flatMap((rate) =>
      BOXES.map(([boxes, called]) => ({
        says: `2. Capsules, severe shake, ${rate} a second, ${called}: ${figure}`,
        figure,
        numbers: {
          category: "capsules",
          boxes,
          condition: "shake-severe",
          rate,
          tracker: "chosen" as const,
        },
      })),
    ),
  ),
  ...CATEGORIES.map((category) => ({
    says: `3. Enough looks at the phone's sum, one crop: ${category}`,
    figure: "enough",
    looks: {
      ...PHONE,
      category,
      at: "173 ms",
      crops: 1,
      who: "by the rule",
    },
  })),
  ...["candle", "capsules"].map((category) => ({
    says: `3. Enough looks with a second crop, 223 ms: ${category}`,
    figure: "enough",
    looks: {
      ...PHONE,
      category,
      at: "223 ms",
      crops: 2,
      who: "by the rule",
    },
  })),
  {
    says: "4. Enough looks at the phone's sum by fair turns: capsules",
    figure: "enough",
    looks: {
      ...PHONE,
      category: "capsules",
      at: "173 ms",
      crops: 1,
      who: "fair turns",
    },
  },
];

const THREE_ERRORS = 0.77;
const HALF = 1 / 2;

const printed = (value: number) => Number(value.toFixed(3));

export const beyondWhich = (
  ...sets: readonly (readonly [low: number, high: number] | undefined)[]
): number | null => {
  const widths = sets.map((between) =>
    between ? printed(between[1]) - printed(between[0]) : 0,
  );
  return widths.some((width) => width <= 0)
    ? null
    : printed(THREE_ERRORS * Math.hypot(...widths));
};

const wordFor = (less: number, bound: number | null) => {
  if (bound === null) {
    return "only reported";
  }
  return Math.abs(printed(less)) > bound
    ? "different"
    : "agree within their spread";
};

const shareIn = (
  row: Row<unknown, { readonly parts: number }> | undefined,
  figure: string,
) =>
  row
    ? ((row.counts as Readonly<Record<string, number>>)[figure] ?? NaN) /
      row.counts.parts
    : NaN;

export const testBeside = (calibration: Report, test: Report): Table => [
  [
    "Calibration and test side by side",
    "On calibration",
    "On test",
    "Test less calibration",
    "Different beyond",
    "So the two",
  ],
  ...ASKED.map((asked) => {
    const [ours, theirs] = [calibration, test].map((report) =>
      "numbers" in asked
        ? rowOf(report.numbers, asked.numbers)
        : rowOf(report.looks, asked.looks),
    );
    const { figure, says } = asked;
    const less = shareIn(theirs, figure) - shareIn(ours, figure);
    const bound = beyondWhich(ours?.between[figure], theirs?.between[figure]);
    return [
      says,
      shareWithin(ours, figure),
      shareWithin(theirs, figure),
      less.toFixed(3),
      bound?.toFixed(3) ?? "no spread",
      wordFor(less, bound),
    ];
  }),
];

const LINES_ASKED = [
  ["30", 1],
  ["30", 2],
  ["74 ms", 2],
  ["125 ms", 1],
  ["173 ms", 1],
  ["223 ms", 2],
] as const;
const RATES_ASKED = ["30", "7.5", "6"];
const PHONE_SUMS = ["173 ms", "223 ms"];

const looksAt = (
  { looks }: Report,
  category: string,
  [at, crops]: readonly [string, number],
  other: Partial<LooksOf> = {},
) =>
  rowOf(looks, { ...PHONE, category, at, crops, who: "by the rule", ...other });

const keptOf = (
  { numbers }: Report,
  category: string,
  rate: string,
  boxes: NumbersOf["boxes"],
  tracker: NumbersOf["tracker"] = "chosen",
) =>
  shareIn(
    rowOf(numbers, { category, rate, boxes, tracker, condition: "clean" }),
    "kept",
  );

const lowestAndHighest = (report: Report, boxes: NumbersOf["boxes"]) => {
  const all = CATEGORIES.flatMap((category) =>
    RATES_ASKED.map((rate) => ({
      where: `${category} at ${rate}`,
      kept: keptOf(report, category, rate, boxes),
    })),
  ).sort((a, b) => a.kept - b.kept);
  const [low, high] = [all[0], all.at(-1)];
  return `${low?.kept.toFixed(3) ?? "–"} (${low?.where ?? "–"}) to ${high?.kept.toFixed(3) ?? "–"}`;
};

const largestGap = (report: Report, other: Partial<LooksOf>) => {
  const all = CATEGORIES.flatMap((category) =>
    LINES_ASKED.map((line) => {
      const row = looksAt(report, category, line, other);
      return {
        where: `${category}, ${line[0]}${line[0] === "30" ? " a second" : ""}, ${line[1] === 1 ? "one crop" : "two crops"}`,
        gap: shareIn(row, "bound") - shareIn(row, "enough"),
      };
    }),
  ).sort((a, b) => b.gap - a.gap);
  return `${all[0]?.gap.toFixed(3) ?? "–"} (${all[0]?.where ?? "–"})`;
};

type Told = readonly [says: string, (report: Report) => string];

const atThePhonesSums = (
  says: (sum: string) => string,
  figure: "kept" | "shared",
  where: Partial<NumbersOf>,
): readonly Told[] =>
  PHONE_SUMS.map((rate) => [
    says(rate),
    ({ numbers }) =>
      shareWithin(
        rowOf(numbers, { ...where, rate, tracker: "chosen" }),
        figure,
      ),
  ]);

export const ALSO_ASKED: readonly Told[] = [
  ...RATES_ASKED.map(
    (rate) =>
      [
        `1. Lowest share kept of the four categories, clean, ${rate} a second, right boxes`,
        (report: Report) =>
          Math.min(
            ...CATEGORIES.map((name) => keptOf(report, name, rate, "true")),
          ).toFixed(3),
      ] as const,
  ),
  [
    "1. Kept, clean, bent boxes, lowest and highest at 30, 7.5 and 6 a second",
    (report) => lowestAndHighest(report, "bent"),
  ],
  ...(["still", "centre"] as const).flatMap((tracker) =>
    BOXES.map(
      ([boxes, called]) =>
        [
          `1. Capsules kept by "${tracker}", clean, 6 a second, ${called}`,
          (report: Report) =>
            keptOf(report, "capsules", "6", boxes, tracker).toFixed(3),
        ] as const,
    ),
  ),
  ...CATEGORIES.flatMap((category) =>
    atThePhonesSums(
      (sum) => `1. Kept, clean, ${sum}, bent boxes: ${category}`,
      "kept",
      { category, condition: "clean", boxes: "bent" },
    ),
  ),
  ...(["kept", "shared"] as const).flatMap((figure) =>
    BOXES.flatMap(([boxes, called]) =>
      atThePhonesSums(
        (sum) => `2. Capsules, severe shake, ${sum}, ${called}: ${figure}`,
        figure,
        { category: "capsules", condition: "shake-severe", boxes },
      ),
    ),
  ),
  ...atThePhonesSums(
    (sum) => `3. Candles that share a number, clean, ${sum}, bent boxes`,
    "shared",
    { category: "candle", condition: "clean", boxes: "bent" },
  ),
  ...(
    [
      ["the phone's sum, one crop", ["173 ms", 1]],
      ["223 ms, two crops", ["223 ms", 2]],
    ] as const
  ).map(
    ([called, line]) =>
      [
        `3. Most capsules that any choice could give enough looks, ${called}`,
        (report: Report) =>
          shareIn(looksAt(report, "capsules", line), "bound").toFixed(3),
      ] as const,
  ),
  [
    "3. Lowest share of cashews and boards with enough looks, 223 ms, two crops",
    (report) =>
      Math.min(
        ...["cashew", "pcb1"].map((name) =>
          shareIn(looksAt(report, name, ["223 ms", 2]), "enough"),
        ),
      ).toFixed(3),
  ],
  [
    "3. Capsules with enough looks at 125 ms, as the plan counted",
    (report) =>
      shareIn(looksAt(report, "capsules", ["125 ms", 1]), "enough").toFixed(3),
  ],
  [
    "3. Fewer than half get enough looks at the phone's sum, so a phone does not inspect",
    (report) =>
      CATEGORIES.filter(
        (name) =>
          shareIn(looksAt(report, name, ["173 ms", 1]), "enough") < HALF,
      ).join(", ") || "none",
  ],
  [
    "4. Largest gap to what no choice can pass, clean, right boxes",
    (report) => largestGap(report, {}),
  ],
  [
    "4. Largest gap to what no choice can pass, severe drops, right boxes",
    (report) => largestGap(report, { condition: "drops-severe" }),
  ],
  ...(["clean", "drops-severe"] as const).map(
    (condition) =>
      [
        `4. Largest gap to what no choice can pass, ${condition === "clean" ? "clean" : "severe drops"}, bent boxes`,
        (report: Report) => largestGap(report, { condition, boxes: "bent" }),
      ] as const,
  ),
  [
    "4. Candles' gap to what no choice can pass, 223 ms, two crops, severe drops, bent boxes, with the true numbers",
    (report) => {
      const row = looksAt(report, "candle", ["223 ms", 2], {
        condition: "drops-severe",
        boxes: "bent",
        numbers: "the true ones",
      });
      return (shareIn(row, "bound") - shareIn(row, "enough")).toFixed(3);
    },
  ],
  ...(
    [
      ["the tracker's numbers", "the tracker's"],
      ["the true numbers", "the true ones"],
    ] as const
  ).map(([called, numbers]): Told => [
    `4. Capsules with enough looks at the phone's sum, one crop, bent boxes, with ${called}`,
    (report) =>
      shareWithin(
        looksAt(report, "capsules", ["173 ms", 1], { boxes: "bent", numbers }),
        "enough",
      ),
  ]),
];

export const alsoBeside = (calibration: Report, test: Report): Table => [
  ["The other numbers of answers 1 to 4", "On calibration", "On test"],
  ...ALSO_ASKED.map(([says, told]) => [says, told(calibration), told(test)]),
];
