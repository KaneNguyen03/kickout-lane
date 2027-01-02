import { mean } from "../harness/statistics.ts";
import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";

export const WALK = "evals/results/verifier/light-walk.json";
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;

type Walked = {
  readonly pictures: readonly string[];
  readonly every: Readonly<
    Record<
      string,
      { readonly hits: string; readonly within: readonly (number | null)[] }
    >
  >;
};

const STEPS: readonly (readonly [
  name: string,
  what: string,
  before: string | null,
])[] = [
  ["1 as it was chosen", "the plainest reading, as it was chosen", null],
  ["2 folds", "partners left out", "1 as it was chosen"],
  ["3 on the belt", "frames of the belt for tilted stills", "2 folds"],
  ["4 from the fit", "the fit for calibration's normals", "3 on the belt"],
  ["5 and smaller", "smaller sizes too", "4 from the fit"],
  ["6 covariance", "the full covariance", "5 and smaller"],
  ["7 smoothed", "smoothed", "6 covariance"],
  ["8 square crop", "the square crop", "7 smoothed"],
  ["4b from both", "both sources, pooled, after 3", "3 on the belt"],
  ["square first", "the square crop, straight after 4", "4 from the fit"],
  ["square, covariance", "and then the full covariance", "square first"],
  ["end, from normals", "8 from calibration's normals", "8 square crop"],
  ["end, from both", "8 from both, pooled", "8 square crop"],
  ["end, alike", "8 from both, alike", "8 square crop"],
  ["end, own size", "8 at the own size alone", "8 square crop"],
  ["end, spread alone", "8 with each number's spread", "8 square crop"],
  ["end, not smoothed", "8 not smoothed", "8 square crop"],
  ["alike, spread", "both sources, alike, in place of 4", "4 from the fit"],
  ["normals, covariance", "6 from calibration's normals", "6 covariance"],
  ["alike, covariance", "6 from both, alike", "6 covariance"],
  ["alike, smoothed", "and then smoothed", "alike, covariance"],
];

export const hitsIn = (
  step: string,
  category: string,
  read = readJson<Walked>(WALK),
) =>
  read.pictures.filter(
    (picture, i) =>
      picture.startsWith(`${category}/`) && read.every[step]?.hits[i] === "1",
  ).length;

export const walkTable = (read = readJson<Walked>(WALK)): Table => {
  const hitsOf = (name: string, category: string) =>
    read.pictures.flatMap((picture, i) =>
      picture.startsWith(`${category}/`)
        ? [read.every[name]?.hits[i] === "1" ? 1 : 0]
        : [],
    );
  const against = (own: readonly number[], other: readonly number[]) => {
    const each = own.map((value, i) => value - (other[i] ?? 0));
    const middle = mean(each) ?? 0;
    const error = Math.sqrt(
      each.reduce((sum, value) => sum + (value - middle) ** 2, 0),
    );
    const change = each.reduce((sum, value) => sum + value, 0);
    return `${change > 0 ? "+" : ""}${change} (${error.toFixed(1)})`;
  };
  return [
    [
      "Light alone: hits of 50, the change by this step and its standard error",
      ...CATEGORIES,
    ],
    ...STEPS.map(([name, what, before]) => [
      what,
      ...CATEGORIES.map((category) => {
        const own = hitsOf(name, category);
        const count = own.reduce((sum, value) => sum + value, 0);
        return before === null
          ? String(count)
          : `${count}: ${against(own, hitsOf(before, category))}`;
      }),
    ]),
  ];
};
