import { CONDITIONS, conditionName, type Condition } from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { mean } from "../harness/statistics.ts";
import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import { foldOf, numberOf, type Picture, type choiceOf } from "./choose.ts";
import {
  agreedOn,
  allAnswers,
  askedAgain,
  averaged,
  lettersOf,
  overLevels,
  runsWhere,
  setAgainst,
  type Answers,
  type At,
  type Difference,
  type Where,
} from "./questions.ts";

export const QUESTIONS = "evals/results/verifier/questions.json";
export const LIGHT_AGAIN = "evals/results/verifier/light-again.json";
const SECOND_LIST = "evals/results/verifier/second-list.json";
export const CLEAN: Condition = { kind: "clean" };
export const SPOILED = CONDITIONS.filter(
  (one) => one.kind !== "clean" && one.level !== "severe",
);
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;
const LIGHT = "light";

export type Row = {
  readonly hits: string;
  readonly within: readonly (number | null)[];
};
type Rows = Readonly<Record<string, Row>>;
export type Questions = {
  readonly run: number;
  readonly read: Readonly<Record<string, Rows>>;
};
export type Point = {
  readonly condition: string;
  readonly far: boolean;
  readonly name: string;
  readonly pictures: readonly {
    readonly picture: string;
    readonly hit: boolean | null;
    readonly within: number | null;
  }[];
};

const keyOf = (name: string, condition: string, far: boolean) =>
  `${name}, ${condition}${far ? ", far" : ""}`;
const conditionsAt = (where: Where) =>
  where === "clean" || where === "far"
    ? [CLEAN]
    : SPOILED.filter(
        (one) =>
          where === "spoiled" || (one.kind !== "clean" && one.level === where),
      );
const keysFor = (name: string, where: Where) =>
  conditionsAt(where).map((condition) =>
    keyOf(name, conditionName(condition), where === "far"),
  );
const defective = (category: string) =>
  entriesOf("calibration").filter(
    (entry) => entry.category === category && entry.label === "anomaly",
  );

export const rowsFrom = (points: readonly Point[], category: string): Rows => {
  const entries = defective(category);
  const byKey = new Map<string, Map<string, Point["pictures"][number]>>();
  for (const { name, condition, far, pictures } of points) {
    const key = keyOf(name, condition, far);
    const own = byKey.get(key) ?? new Map<string, Point["pictures"][number]>();
    byKey.set(key, own);
    for (const one of pictures) {
      if (one.picture.startsWith(`${category}/`)) {
        own.set(one.picture, one);
      }
    }
  }
  return Object.fromEntries(
    [...byKey]
      .filter(([, own]) => own.size > 0)
      .map(([key, own]) => {
        const read = entries.map(({ id }) => {
          const one = own.get(id);
          if (!one) {
            throw new Error(`${id} was not read: ${key}`);
          }
          return one;
        });
        return [
          key,
          {
            hits: read.map(({ hit }) => (hit ? "1" : "0")).join(""),
            within: read.some(({ within }) => within !== null)
              ? read.map(({ within }) =>
                  within === null ? null : Number(within.toFixed(4)),
                )
              : [],
          },
        ];
      }),
  );
};

const readerOf = (rows: Rows, category: string) => {
  const pairs = defective(category).map(({ pair }) => pair);
  const kept = new Map<string, readonly Picture[]>();
  return (name: string, where: Where): readonly Picture[] => {
    const known =
      kept.get(`${name} ${where}`) ??
      averaged(
        keysFor(name, where).map((key) => {
          const row = rows[key];
          if (!row) {
            throw new Error(`${category} has no reading ${key}`);
          }
          return pairs.map((pair, i) => ({
            pair,
            hit: Number(row.hits[i]),
            within: row.within[i] ?? null,
          }));
        }),
      );
    kept.set(`${name} ${where}`, known);
    return known;
  };
};

export const answeredIn = (rows: Rows, category: string) => {
  const choice = readJson<{
    readonly choice: Readonly<Record<string, ReturnType<typeof choiceOf>>>;
  }>(SECOND_LIST).choice[category];
  if (!choice) {
    throw new Error(`no setting was chosen for ${category}`);
  }
  const read = readerOf(rows, category);
  const used = new Set<string>();
  const answers = allAnswers(
    (setting, asked, where) => {
      const name = `${setting} ${lettersOf(asked)}`;
      keysFor(name, where).forEach((key) => used.add(key));
      return read(name, where);
    },
    choice.folds.map(({ taken }) => taken),
    choice.taken,
  );
  const taken = `${answers.taken.setting} ${lettersOf(answers.taken.answers)}`;
  for (const name of [taken, LIGHT]) {
    for (const where of ["clean", "spoiled"] as const) {
      keysFor(name, where).forEach((key) => used.add(key));
    }
  }
  return { answers, taken, used };
};

const ARMS = { clean: "light n", spoiled: "light y" } as const;

const settle = (rows: Rows, lightRows: Rows, category: string) => {
  const { answers } = answeredIn(rows, category);
  const [read, readLight] = [
    readerOf(rows, category),
    readerOf(lightRows, category),
  ];
  const used = new Set<string>();
  const deepAt =
    (setting: string, own: Answers, spoiled: boolean): At =>
    (where) => {
      const name = `${setting} ${lettersOf({ ...own, spoiled })}`;
      keysFor(name, where).forEach((key) => used.add(key));
      return read(name, where);
    };
  const lightAt =
    (spoiled: boolean): At =>
    (where) =>
      readLight(spoiled ? ARMS.spoiled : ARMS.clean, where);
  const folds = answers.folds.map(({ setting, answers: own }, fold) => {
    const keep = (pair: string) => foldOf(pair) !== fold;
    return {
      setting,
      answers: own,
      deep: askedAgain(
        deepAt(setting, own, false),
        deepAt(setting, own, true),
        keep,
      ),
      light: askedAgain(lightAt(false), lightAt(true), keep),
    };
  });
  const heldOut = (at: (fold: number) => At | null): At => {
    const ofFold = folds.map((_, fold) => at(fold));
    return (where) =>
      defective(category).map(({ id, pair }, i) => {
        const one = ofFold[foldOf(pair)]?.(where)[i];
        if (!one) {
          throw new Error(`no fold reads ${id}`);
        }
        return one;
      });
  };
  const backbone = heldOut((fold) => {
    const own = folds[fold];
    return own ? deepAt(own.setting, own.answers, own.deep.spoiled) : null;
  });
  const light = heldOut((fold) => lightAt(folds[fold]?.light.spoiled === true));
  const spoiled = {
    backbone: agreedOn(folds.map(({ deep }) => deep.spoiled)),
    light: agreedOn(folds.map((one) => one.light.spoiled)),
  };
  const taken = { ...answers.taken.answers, spoiled: spoiled.backbone };
  deepAt(answers.taken.setting, taken, spoiled.backbone)("spoiled");
  return {
    folds,
    backbone,
    light,
    frozen: deepAt(answers.taken.setting, taken, spoiled.backbone),
    spoiled,
    taken: { setting: answers.taken.setting, answers: taken },
    used,
    ...runsWhere(overLevels(backbone), overLevels(light)),
  };
};

const settled = new Map<string, ReturnType<typeof settle>>();
export const settledIn = (
  rows: Rows,
  lightRows: Rows,
  category: string,
): ReturnType<typeof settle> => {
  const key = JSON.stringify([category, rows, lightRows]);
  const known = settled.get(key) ?? settle(rows, lightRows, category);
  settled.set(key, known);
  return known;
};

const shown = ({ gain, error }: Difference) =>
  `${gain > 0 ? "+" : ""}${gain.toFixed(3)} (${error.toFixed(3)})`;
const word = (answer: boolean, yes: string, no: string) => (answer ? yes : no);

export const questionTable = (
  read = readJson<Questions>(QUESTIONS).read,
): Table => [
  [
    "Fold: its setting",
    "1. spoiled frames too: under the 16 conditions",
    "clean",
    "2. the own size alone",
    "3. light beside the features",
    "Its answers",
  ],
  ...CATEGORIES.flatMap((category) => {
    const { answers } = answeredIn(read[category] ?? {}, category);
    const said = ({
      spoiled,
      bothSizes,
      light,
    }: (typeof answers)["taken"]["answers"]) =>
      `${word(spoiled, "clean and spoiled", "clean")}; ${word(bothSizes, "both sizes", "own size")}; ${word(light, "with light", "features alone")}`;
    return [
      ...answers.folds.map(({ setting, answers: own, told }, fold) => [
        `${category} ${fold + 1}: ${setting}`,
        shown(told.noisy),
        shown(told.clean),
        shown(told.sizes),
        shown(told.light),
        said(own),
      ]),
      [
        `**${category}, taken: ${answers.taken.setting}**`,
        "",
        "",
        "",
        "",
        `**${said(answers.taken.answers)}**`,
      ],
    ];
  }),
];

const paired = (own: readonly number[], other: readonly number[]) => {
  const each = own.map((value, i) => value - (other[i] ?? 0));
  const gain = mean(each) ?? 0;
  const error =
    Math.sqrt(each.reduce((sum, value) => sum + (value - gain) ** 2, 0)) /
    each.length;
  return shown({ gain, error });
};

export const lightTable = (
  read = readJson<Questions>(QUESTIONS).read,
): Table => [
  [
    "The setting that was taken, beside the light pointer",
    "Hits of 50",
    "Light's",
    "Paired difference (standard error)",
    "Within the photograph",
    "Light's",
    "Paired difference (standard error)",
  ],
  ...CATEGORIES.flatMap((category) => {
    const rows = read[category] ?? {};
    const { taken } = answeredIn(rows, category);
    const at = readerOf(rows, category);
    return (["clean", "spoiled"] as const).map((where) => {
      const [own, light] = [at(taken, where), at(LIGHT, where)];
      const hits = (pictures: readonly Picture[]) =>
        pictures.map(({ hit }) => Number(hit));
      const sum = (values: readonly number[]) =>
        values.reduce((total, value) => total + value, 0);
      const pairs = own.flatMap(({ within }, i) => {
        const other = light[i]?.within ?? null;
        return within === null || other === null
          ? []
          : [[within, other] as const];
      });
      const [inside, beside] = [0, 1].map((side) =>
        pairs.map((pair) => pair[side] ?? 0),
      ) as [number[], number[]];
      return [
        `${category}, ${where === "clean" ? "clean" : "mean of the 16 conditions"}`,
        sum(hits(own)).toFixed(where === "clean" ? 0 : 1),
        sum(hits(light)).toFixed(where === "clean" ? 0 : 1),
        paired(hits(own), hits(light)),
        ...(pairs.length === 0
          ? ["", "", ""]
          : [
              `${(mean(inside) ?? 0).toFixed(3)} of ${pairs.length}`,
              (mean(beside) ?? 0).toFixed(3),
              paired(inside, beside),
            ]),
      ];
    });
  }),
];

export const conditionTable = (
  read = readJson<Questions>(QUESTIONS).read,
): Table => [
  [
    "Hits of 50: as taken / the same from clean and spoiled frames / light",
    ...CATEGORIES,
  ],
  ...[CLEAN, ...SPOILED].map((condition) => [
    conditionName(condition),
    ...CATEGORIES.map((category) => {
      const rows = read[category] ?? {};
      const { answers, taken } = answeredIn(rows, category);
      const spoiled = `${answers.taken.setting} ${lettersOf({ ...answers.taken.answers, spoiled: true, bothSizes: true })}`;
      return [taken, spoiled, LIGHT]
        .map((name) => {
          const row = rows[keyOf(name, conditionName(condition), false)];
          if (!row) {
            throw new Error(`${category} has no reading ${name}`);
          }
          return [...row.hits].filter((hit) => hit === "1").length;
        })
        .join(" / ");
    }),
  ]),
];

type List = {
  readonly pictures: readonly string[];
  readonly every: Readonly<Record<string, Row>>;
  readonly choice: Readonly<Record<string, ReturnType<typeof choiceOf>>>;
};

export const secondListTable = (list = readJson<List>(SECOND_LIST)): Table => [
  ["Hits of 50 (within the photograph)", ...CATEGORIES],
  ...Object.entries(list.every).map(([name, { hits, within }]) => [
    name,
    ...CATEGORIES.map((category) => {
      const own = list.pictures.flatMap((picture, i) =>
        picture.startsWith(`${category}/`) ? [i] : [],
      );
      const count = own.filter((i) => hits[i] === "1").length;
      const inside = mean(
        own.flatMap((i) => {
          const value = within[i] ?? null;
          return value === null ? [] : [value];
        }),
      );
      const text = `${count}${inside === null ? "" : ` (${inside.toFixed(3)})`}`;
      return list.choice[category]?.taken === name ? `**${text}**` : text;
    }),
  ]),
  [
    "what the five folds took",
    ...CATEGORIES.map((category) =>
      (list.choice[category]?.folds ?? []).map(({ taken }) => taken).join(", "),
    ),
  ],
];

const readBoth = () => ({
  deep: readJson<Questions>(QUESTIONS).read,
  light: readJson<Questions>(LIGHT_AGAIN).read,
});

export const againTable = ({ deep, light } = readBoth()): Table => [
  [
    "Fold: its setting",
    "The backbone with spoiled frames, over three levels",
    "Light with spoiled frames",
    "Its answers",
  ],
  ...CATEGORIES.flatMap((category) => {
    const { folds, spoiled, taken } = settledIn(
      deep[category] ?? {},
      light[category] ?? {},
      category,
    );
    const said = (backbone: boolean, other: boolean) =>
      `the backbone ${word(backbone, "from clean and spoiled", "from clean")}, light ${word(other, "from clean and spoiled", "from clean")}`;
    return [
      ...folds.map((one, fold) => [
        `${category} ${fold + 1}: ${one.setting}`,
        shown(one.deep.told),
        shown(one.light.told),
        said(one.deep.spoiled, one.light.spoiled),
      ]),
      [
        `**${category}, taken: ${taken.setting}**`,
        "",
        "",
        `**${said(spoiled.backbone, spoiled.light)}**`,
      ],
    ];
  }),
];

export const runsTable = ({ deep, light } = readBoth()): Table => [
  ["On the held-out folds: the backbone / light", ...CATEGORIES],
  ...(() => {
    const settled = CATEGORIES.map((category) =>
      settledIn(deep[category] ?? {}, light[category] ?? {}, category),
    );
    const hits = (pictures: readonly Picture[]) =>
      pictures.reduce((sum, { hit }) => sum + Number(hit), 0).toFixed(1);
    const within = (pictures: readonly Picture[]) =>
      mean(
        pictures.flatMap((one) => (one.within === null ? [] : [one.within])),
      )?.toFixed(3);
    const both = (
      name: string,
      figure: (pictures: readonly Picture[]) => string | undefined,
      at: (read: At) => readonly Picture[],
    ) => [
      name,
      ...settled.map(({ backbone, light: other }) => {
        const own = figure(at(backbone));
        return own === undefined ? "" : `${own} / ${figure(at(other)) ?? ""}`;
      }),
    ];
    const differs = (
      name: string,
      by: "hit" | "within",
      at: (read: At) => readonly Picture[],
    ) => [
      `${name} [95%]`,
      ...settled.map(({ backbone, light: other }) => {
        const { difference, between } = setAgainst(at(backbone), at(other), by);
        const signed = (value: number) =>
          `${value > 0 ? "+" : ""}${value.toFixed(3)}`;
        return difference === null || !between
          ? ""
          : `${signed(difference)} [${between.map(signed).join(", ")}]`;
      }),
    ];
    return [
      both("hits of 50, clean", hits, (read) => read("clean")),
      both("the eight mild conditions", hits, (read) => read("mild")),
      both("the eight moderate ones", hits, (read) => read("moderate")),
      both("within the photograph, clean", within, (read) => read("clean")),
      both("the eight mild conditions", within, (read) => read("mild")),
      both("the eight moderate ones", within, (read) => read("moderate")),
      both(
        "the number over three levels",
        (own) => numberOf(own).toFixed(3),
        overLevels,
      ),
      [
        "the paired difference (standard error)",
        ...settled.map(({ told }) => shown(told)),
      ],
      differs("hits, clean: the paired difference", "hit", (read) =>
        read("clean"),
      ),
      differs("within the photograph, clean", "within", (read) =>
        read("clean"),
      ),
      differs("hits, over three levels", "hit", overLevels),
      differs("within the photograph, over three levels", "within", overLevels),
      [
        "the backbone as it is frozen: hits clean, mild and moderate",
        ...settled.map(({ frozen }) =>
          (["clean", "mild", "moderate"] as const)
            .map((where) => hits(frozen(where)))
            .join(", "),
        ),
      ],
      ["**what runs**", ...settled.map(({ runs }) => `**${runs}**`)],
    ];
  })(),
];
