import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import {
  LIGHT_AGAIN,
  QUESTIONS,
  settledIn,
  type Questions,
} from "./answered.ts";
import { AFTER, LEVELS, type Figures } from "./figures.ts";
import { SUMS } from "./inspect.ts";
import { LEARNED, type Learned } from "./learned.ts";
import { CATEGORIES, RUNS, runOf, type Runs } from "./runs.ts";
import { MOST_LOOKS, type Verdicts } from "./verdicts.ts";

export const FIGURES = "evals/results/verifier/figures.json";
export const VERDICTS = "evals/results/verifier/verdicts.json";
export const CHECKS = "evals/results/verifier/checks.json";

export type Checks = {
  readonly dealtOut: Readonly<Record<string, number>>;
  readonly masks: Readonly<
    Record<
      string,
      {
        readonly pictures: number;
        readonly box: number;
        readonly grown: number;
        readonly mask: number;
      }
    >
  >;
  readonly bare: Readonly<Record<string, Figures["hits"]["own"]>>;
  readonly time: readonly string[];
  readonly turnsOfBoards: Readonly<Record<string, readonly [number, number]>>;
};
type Of<T> = Readonly<Record<string, T>>;

export const readReport = () => ({
  figures: readJson<Of<Figures>>(FIGURES),
  verdicts: readJson<Of<Verdicts>>(VERDICTS),
  checks: readJson<Checks>(CHECKS),
  learned: readJson<Of<Learned>>(LEARNED),
});
type Report = ReturnType<typeof readReport>;
type Words = Pick<Verdicts["words"][number], "good" | "bad" | "line">;
type Sides = Pick<
  Verdicts["parts"][string][string],
  "parts" | "reached" | "calledBad" | "calledGood" | "byLeast"
>;
/** What both sets have: calibration's report holds more, the look at test printed this. */
export type Told = {
  readonly figures: Of<
    Pick<
      Figures,
      "sure" | "signs" | "withoutADefect" | "theHole" | "painted"
    > & {
      readonly strange: Pick<Figures["strange"], "good" | "bad"> & {
        readonly of: Of<readonly [number, number]>;
      };
    }
  >;
  readonly verdicts: Of<
    Pick<Verdicts, "gates" | "bar" | "wholePictures"> & {
      readonly parts: Of<Of<Sides>>;
      readonly words: readonly (Words & { readonly condition: string })[];
      readonly bent: readonly Words[];
    }
  >;
};

const NONE = "–";
const two = (value: number | null | undefined) =>
  value === null || value === undefined ? NONE : value.toFixed(2);
const three = (value: number | null | undefined) =>
  value === null || value === undefined ? NONE : value.toFixed(3);
const share = ([count, of]: readonly [number, number] | readonly number[]) =>
  of ? `${count} of ${of}` : NONE;
const own = <T>(every: Of<T>, category: string): T => {
  const one = every[category];
  if (one === undefined) {
    throw new Error(`nothing was counted of ${category}`);
  }
  return one;
};
const inAll = (row: (category: string) => string) => CATEGORIES.map(row);

export const answerTable = ({ figures, verdicts }: Report): Table => {
  const [deep, light] = [QUESTIONS, LIGHT_AGAIN].map(
    (path) => readJson<Questions>(path).read,
  );
  const hits = (pictures: readonly { readonly hit: unknown }[]) =>
    pictures.filter(({ hit }) => Number(hit) === 1).length;
  const runs = readJson<Runs>(RUNS);
  const gate = (category: string, name: string) => {
    const found = own(verdicts, category).gates.find(
      (one) => one.gate === name,
    );
    return found
      ? `${two(found.value)} (low end ${two(found.low)}) of ${found.of}`
      : NONE;
  };
  return [
    ["On calibration, clean belts", ...CATEGORIES],
    ["what runs", ...inAll((category) => runOf(category, runs).what)],
    [
      "its one point lies on the defect, whatever the word, of 50 pictures",
      ...inAll((category) => String(own(figures, category).hits.own.hits)),
    ],
    [
      "the other's does, of 50",
      ...inAll((category) => {
        const settled = settledIn(
          deep?.[category] ?? {},
          light?.[category] ?? {},
          category,
        );
        return runOf(category, runs).what === "light"
          ? `the backbone ${hits(settled.backbone("clean"))}`
          : `light ${hits(settled.light("clean"))}`;
      }),
    ],
    [
      "gate of the peak, with the machine's word: low end above 0.30",
      ...inAll((category) => gate(category, "peak on the defect")),
    ],
    [
      "gate within the photograph: low end above 0.85",
      ...inAll((category) => gate(category, "same photograph")),
    ],
    [
      "a look that claims 1.5 is right, both sides weighed alike",
      ...inAll((category) => two(own(figures, category).sure["clean"]?.share)),
    ],
    [
      "may say PASS",
      ...inAll((category) => (own(verdicts, category).bar.says ? "yes" : "no")),
    ],
  ];
};

const levels = <T>(
  verdicts: Of<{ readonly parts: Of<Of<T>> }>,
  line: string,
  cells: (counted: T) => readonly string[],
) =>
  CATEGORIES.flatMap((category) =>
    LEVELS.map((level) => {
      const counted = own(verdicts, category).parts[line]?.[level];
      if (!counted) {
        throw new Error(`${category} was not counted at ${line}`);
      }
      return [`${category}, ${level}`, ...cells(counted)];
    }),
  );
const PHONE = SUMS[0]?.name ?? "";

export const partTable = (report: Told): Table => [
  [
    "Parts at 173 ms",
    "Looked at, each at one part",
    "Sum reached a side",
    "Was what it said",
    "Of those called bad",
    "Of those called good",
  ],
  ...levels(
    report.verdicts,
    PHONE,
    ({ parts, reached, calledBad, calledGood }) => [
      String(parts),
      String(reached[1]),
      share(reached),
      share(calledBad),
      share(calledGood),
    ],
  ),
];

export const sumTable = (report: Told): Table => [
  [
    "Was what its sum said, of the parts that reached a side",
    ...SUMS.map(({ name }) => name),
  ],
  ...CATEGORIES.flatMap((category) =>
    LEVELS.map((level) => [
      `${category}, ${level}`,
      ...SUMS.map(({ name }) => {
        const counted = own(report.verdicts, category).parts[name]?.[level];
        return share(counted?.reached ?? []);
      }),
    ]),
  ),
];

export const leastTable = (report: Told): Table => [
  [
    "Defective parts whose sum reached a side, right, by the defect's least side as a share of the part's",
    "to 0.05",
    "to 0.1",
    "to 0.2",
    "more",
  ],
  ...levels(report.verdicts, PHONE, ({ byLeast }) => byLeast.map(share)),
];

export const looksTable = (report: Report): Table => [
  [
    "Parts whose sum reached a side, right, by the number of looks",
    ...Array.from({ length: MOST_LOOKS - 1 }, (_, i) =>
      i + 2 === MOST_LOOKS ? `${MOST_LOOKS} or more` : String(i + 2),
    ),
  ],
  ...levels(report.verdicts, PHONE, ({ byLooks }) => byLooks.map(share)),
];

export const signsTable = ({ figures }: Pick<Told, "figures">): Table => [
  [
    "Sums with the right sign when nothing stops, of the same parts",
    "Parts",
    ...AFTER.map((looks) => `after ${looks} looks`),
  ],
  ...CATEGORIES.flatMap((category) =>
    LEVELS.flatMap((level) => {
      const signs = own(figures, category).signs[level];
      if (!signs) {
        throw new Error(`${category} has no signs on ${level} belts`);
      }
      return (["good", "defective"] as const).map((side) => [
        `${category}, ${level}, ${side}`,
        String(signs[side].parts),
        ...signs[side].right.map(String),
      ]);
    }),
  ),
];

export const wholeTable = (
  { verdicts }: Told,
  set: "calibration" | "test" = "calibration",
): Table => {
  const { rows } = readJson<{
    rows: { set: string; category: string; subset: string; auroc: number }[];
  }>("data/background.json");
  return [
    [
      "AUROC of whole pictures, clean, 30 a second, 100 pictures",
      ...CATEGORIES,
    ],
    [
      "each by its highest part [95%]",
      ...inAll((category) => {
        const [found] = own(verdicts, category).wholePictures;
        return found
          ? `${two(found.value)} [${two(found.low)}, ${two(found.high)}]`
          : NONE;
      }),
    ],
    [
      "the background's figure: the cloth and the part's own colour, outside the defect's box",
      ...inAll((category) =>
        two(
          rows.find(
            (row) =>
              row.category === category &&
              row.subset === `the turns, ${set}` &&
              row.set === "cloth not matched on, and the part's own colour",
          )?.auroc,
        ),
      ),
    ],
  ];
};

export const wordTable = ({ verdicts }: Told, line: string): Table => {
  const conditions = own(verdicts, CATEGORIES[0]).words.filter(
    (one) => one.line === line,
  );
  return [
    [
      `${line}: good parts failed / with a verdict / all; defective parts passed / with a verdict / all`,
      ...CATEGORIES,
    ],
    ...conditions.map(({ condition }) => [
      condition,
      ...inAll((category) => {
        const found = own(verdicts, category).words.find(
          (one) => one.line === line && one.condition === condition,
        );
        if (!found) {
          throw new Error(`${category} was not counted under ${condition}`);
        }
        const { good, bad } = found;
        const said = (one: typeof good) => one.passed + one.failed;
        return `${good.failed} / ${said(good)} / ${said(good) + good.held}; ${bad.passed} / ${said(bad)} / ${said(bad) + bad.held}`;
      }),
    ]),
  ];
};

export const bentTable = ({ verdicts }: Told): Table => [
  [
    "Bent boxes, clean: good parts failed / with a verdict / all; defective parts passed / with a verdict / all",
    ...CATEGORIES,
  ],
  ...SUMS.map(({ name }) => [
    name,
    ...inAll((category) => {
      const found = own(verdicts, category).bent.find(
        ({ line }) => line === name,
      );
      if (!found) {
        throw new Error(`${category} was not counted on bent boxes`);
      }
      const { good, bad } = found;
      const said = (one: typeof good) => one.passed + one.failed;
      return `${good.failed} / ${said(good)} / ${said(good) + good.held}; ${bad.passed} / ${said(bad)} / ${said(bad) + bad.held}`;
    }),
  ]),
];

export const barTable = ({ verdicts }: Told): Table => [
  ["The bar for PASS: at most 0.10 of 51 counts", ...CATEGORIES],
  [
    "worst count: defective parts passed, of those with a verdict",
    ...inAll((category) => {
      const { worst } = own(verdicts, category).bar;
      return worst
        ? `${worst.passed} of ${worst.said} (${two(worst.share)})`
        : NONE;
    }),
  ],
  [
    "its coverage: with a verdict, of all defective parts",
    ...inAll((category) => {
      const { worst } = own(verdicts, category).bar;
      return worst ? `${worst.said} of ${worst.of}` : NONE;
    }),
  ],
  [
    "where",
    ...inAll((category) => {
      const { worst } = own(verdicts, category).bar;
      return worst ? `${worst.condition}, ${worst.line}` : NONE;
    }),
  ],
  [
    "counts over the bar",
    ...inAll((category) => String(own(verdicts, category).bar.over)),
  ],
  [
    "counts with no verdict on a defective part",
    ...inAll((category) => String(own(verdicts, category).bar.withNoVerdict)),
  ],
];

export const sureTable = ({ figures }: Pick<Told, "figures">): Table => [
  [
    "Looks that claim 1.5: right, both sides weighed alike (looks that claim it)",
    ...CATEGORIES,
  ],
  ...Object.keys(own(figures, CATEGORIES[0]).sure).map((condition) => [
    condition,
    ...inAll((category) => {
      const found = own(figures, category).sure[condition];
      return `${two(found?.share)} (${found?.sure ?? 0} of ${found?.looks ?? 0})`;
    }),
  ]),
];

export const ratioTable = ({ learned }: Report): Table => [
  ["The ratio: slope × score + height", ...CATEGORIES],
  ["slope", ...inAll((category) => three(own(learned, category).all.slope))],
  ["height", ...inAll((category) => three(own(learned, category).all.height))],
  [
    "slope in the five folds",
    ...inAll((category) => {
      const slopes = own(learned, category).folds.map(({ slope }) => slope);
      return `${three(Math.min(...slopes))} to ${three(Math.max(...slopes))}`;
    }),
  ],
  [
    "limit of the median cell",
    ...inAll((category) => two(own(learned, category).all.limit)),
  ],
];

export const nothingTable = ({ figures }: Pick<Told, "figures">): Table => {
  const ranked = (
    found:
      | {
          readonly auroc: number | null;
          readonly between: readonly [number, number] | null;
          readonly of: readonly number[];
        }
      | undefined,
  ) =>
    found
      ? `${two(found.auroc)} [${(found.between ?? []).map(two).join(", ")}] (${found.of.join(" and ")})`
      : NONE;
  const names = [
    "good parts of defective pictures against those of normal ones",
    "defective pictures without their defect against normal ones",
    "normal ones of the rare session against the others",
  ] as const;
  return [
    [
      "AUROC by the part, clean [95%, drawn by pictures] (parts)",
      ...CATEGORIES,
    ],
    ...names.map((name) => [
      `no defect: ${name}`,
      ...inAll((category) =>
        ranked(
          (
            own(figures, category).withoutADefect as Of<
              Parameters<typeof ranked>[0]
            >
          )[name],
        ),
      ),
    ]),
    [
      "the same photograph with its defect against itself without",
      ...inAll((category) =>
        ranked(own(figures, category).theHole?.withTheDefect),
      ),
    ],
    [
      "the hole alone: a normal part against itself with the same hole",
      ...inAll((category) => ranked(own(figures, category).theHole?.alone)),
    ],
    [
      "mean ratio of a normal part, which knows no hole",
      ...inAll((category) => two(own(figures, category).theHole?.claimed)),
    ],
    [
      "defect painted over: the highest other cell moves by, median and p95",
      ...inAll((category) => {
        const found = own(figures, category).painted;
        return found ? `${two(found.moved)} and ${two(found.most)}` : NONE;
      }),
    ],
    [
      "its spread over the looks",
      ...inAll((category) => two(own(figures, category).painted?.spread)),
    ],
    [
      "AUROC by the look with the defect's own cells as they were, and painted over",
      ...inAll((category) => {
        const found = own(figures, category).painted;
        return found
          ? `${two(found.auroc)} and ${two(found.aurocPainted)}`
          : NONE;
      }),
    ],
  ];
};

export const sizeTable = ({ figures, checks }: Report): Table => {
  const said = (found: Figures["hits"]["own"] | undefined) =>
    found
      ? `${found.hits}${found.within === null ? "" : ` (${two(found.within)})`}; ${share(found.goodCalledBad)}`
      : NONE;
  return [
    [
      "Hits of 50 (within the photograph); good parts called bad by their mean ratio",
      ...CATEGORIES,
    ],
    ...(["own", "160", "115", "80"] as const).map((size) => [
      size === "own" ? "the own size" : `${size} px`,
      ...inAll((category) => said(own(figures, category).hits[size])),
    ]),
    ...["90", "180"].map((turn) => [
      `turned by ${turn} degrees`,
      ...inAll((category) => said(own(figures, category).turned?.[turn])),
    ]),
    [
      "ground outside the box painted in its middle colour",
      ...inAll((category) => {
        const found = checks.bare[category];
        return found ? `${found.hits} (${two(found.within)})` : NONE;
      }),
    ],
  ];
};

export const worthTable = ({ figures, checks }: Report): Table => [
  ["The one point of each of 50 pictures", ...CATEGORIES],
  [
    "on the defect, by entry 7's rule",
    ...inAll((category) => String(own(figures, category).hits.own.hits)),
  ],
  [
    "by chance",
    ...inAll((category) =>
      (50 * (own(figures, category).hits.own.chance ?? 0)).toFixed(1),
    ),
  ],
  [
    "the same points dealt out among the other pictures",
    ...inAll((category) => own(checks.dealtOut, category).toFixed(1)),
  ],
  [
    "in the grown box, whichever part it was pointed at from",
    ...inAll((category) => String(own(checks.masks, category).box)),
  ],
  [
    "within the same margin of VisA's mask",
    ...inAll((category) => String(own(checks.masks, category).grown)),
  ],
  [
    "on the mask itself",
    ...inAll((category) => String(own(checks.masks, category).mask)),
  ],
];

export const strangeTable = ({ figures }: Pick<Told, "figures">): Table => {
  const level = (counts: Of<readonly [number, number]>, name: string) =>
    Object.entries(counts)
      .filter(([condition]) => condition.endsWith(name))
      .reduce<[number, number]>(
        ([a, b], [, [count, of]]) => [a + count, b + of],
        [0, 0],
      );
  const kinds = [
    ...new Set(
      CATEGORIES.flatMap((category) =>
        Object.keys(own(figures, category).strange.of),
      ),
    ),
  ];
  return [
    ['Looks called "not a known part"', ...CATEGORIES],
    ...(["good", "bad"] as const).flatMap((side) =>
      LEVELS.map((name) => [
        `${side === "good" ? "good" : "defective"} parts, ${name}`,
        ...inAll((category) =>
          share(level(own(figures, category).strange[side], name)),
        ),
      ]),
    ),
    ...kinds.map((kind) => [
      kind,
      ...inAll((category) =>
        share(
          (own(figures, category).strange.of as Of<readonly [number, number]>)[
            kind
          ] ?? [],
        ),
      ),
    ]),
  ];
};

export const wrongTable = ({ figures, verdicts }: Report): Table => [
  ["At 173 ms, clean, every look", ...CATEGORIES],
  ...["to 0.05", "to 0.1", "to 0.2", "more"].map((name, group) => [
    `defective parts called good in every look, least side ${name}`,
    ...inAll((category) =>
      share(own(figures, category).wrongInAll[group] ?? []),
    ),
  ]),
  [
    "good parts called bad in every look",
    ...inAll((category) => share(own(figures, category).goodWrongInAll)),
  ],
  [
    "of the ratio's spread, between parts: defective and good",
    ...inAll((category) => {
      const { bad, good } = own(figures, category).between;
      return `${two(bad)} and ${two(good)}`;
    }),
  ],
  [
    "good parts of three looks or more: three places agree",
    ...inAll((category) =>
      share(
        own(verdicts, category).parts[PHONE]?.["clean"]
          ?.goodWithThreeAgreeing ?? [],
      ),
    ),
  ],
  [
    "and all three are called bad",
    ...inAll((category) =>
      share(
        own(verdicts, category).parts[PHONE]?.["clean"]
          ?.goodWithThreeAgreeingAndBad ?? [],
      ),
    ),
  ],
];

export const everyTable = (report = readReport()): readonly Table[] => [
  answerTable(report),
  partTable(report),
  sumTable(report),
  leastTable(report),
  looksTable(report),
  signsTable(report),
  ...SUMS.map(({ name }) => wordTable(report, name)),
  bentTable(report),
  barTable(report),
  ratioTable(report),
  sureTable(report),
  wrongTable(report),
  nothingTable(report),
  worthTable(report),
  sizeTable(report),
  strangeTable(report),
  wholeTable(report),
];
