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
const PHONE = { condition: "clean", boxes: "true", numbers: "the tracker's" };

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
    } as Partial<LooksOf>,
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
    } as Partial<LooksOf>,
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
    } as Partial<LooksOf>,
  },
];

export const testBeside = (calibration: Report, test: Report): Table => [
  [
    "Calibration and test side by side",
    "On calibration",
    "On test",
    "Test less calibration",
  ],
  ...ASKED.map((asked) => {
    const [ours, theirs] = [calibration, test].map((report) =>
      "numbers" in asked
        ? rowOf(report.numbers, asked.numbers)
        : rowOf(report.looks, asked.looks),
    );
    const shareOf = (row: typeof ours) =>
      row
        ? ((row.counts as Readonly<Record<string, number>>)[asked.figure] ??
            NaN) / row.counts.parts
        : NaN;
    return [
      asked.says,
      shareWithin(ours, asked.figure),
      shareWithin(theirs, asked.figure),
      (shareOf(theirs) - shareOf(ours)).toFixed(3),
    ];
  }),
];
