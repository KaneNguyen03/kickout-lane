import { conditionName } from "@kickout-lane/core";
import { mean } from "../../harness/statistics.ts";
import type { Entry } from "../../sequences/catalogue.ts";
import { readJson } from "../../sequences/system.ts";
import { CLEAN, SPOILED } from "../answered.ts";
import type { Picture } from "../choose.ts";
import { pointedIn, type Look } from "../hits.ts";
import type { Inspected } from "../inspect.ts";
import type { Learned } from "../learned.ts";
import { against, averaged, overLevels, type At } from "../questions.ts";
import type { Run } from "../runs.ts";
import { verdictsFrom } from "../verdicts.ts";
import { knownOf, strangeIn, sureIn, withoutADefect } from "./figures.ts";
import type { Readers } from "./readers.ts";

export const PRINTED = [
  "the answer of a category",
  "pointing alone by the backbone and by light",
  "defective parts passed and good parts failed",
  "right about a part by least side and number of looks; right about a look",
  "hits by size",
  "the three comparisons without a defect",
  'good and defective parts called "not a known part"',
  "the AUROC of whole pictures beside the background's figure",
] as const;
const BACKGROUND = "cloth not matched on, and the part's own colour";
export const SIZES = [160, 115, 80] as const;

export type Read = {
  readonly category: string;
  readonly entries: readonly Entry[];
  readonly set: Entry["set"];
  readonly rows: readonly Inspected[];
  readonly byWhatRuns: Readonly<Record<string, readonly Look[]>>;
  readonly byTheOther: Readonly<Record<string, readonly Look[]>>;
  readonly bent: readonly Look[];
  readonly sizes: readonly Look[];
};

const EVERY = [CLEAN, ...SPOILED];
const LEVELS = ["clean", "mild", "moderate"] as const;

const mustHave = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) {
    throw new Error(`there is no reading of ${what}`);
  }
  return value;
};

const pointing = (
  { entries, set }: Read,
  looks: Read["byWhatRuns"],
  { all }: Run,
): At => {
  const defective = entries.filter(({ label }) => label === "anomaly");
  const at = new Map(
    EVERY.map((condition) => {
      const name = conditionName(condition);
      const [found] = pointedIn(
        mustHave(looks[name], name),
        [all],
        set,
        condition,
      );
      const byId = new Map(
        found?.pictures.map((picture) => [picture.picture, picture]),
      );
      return [
        name,
        defective.map(({ id }) =>
          mustHave(byId.get(id), `${id}, ${name}`),
        ) as readonly Picture[],
      ];
    }),
  );
  return (where) =>
    averaged(
      EVERY.map(conditionName)
        .filter((name) => name.endsWith(where))
        .map((name) => mustHave(at.get(name), name)),
    );
};

const sumOfHits = (pictures: readonly Picture[]) =>
  pictures.reduce((sum, { hit }) => sum + Number(hit ?? 0), 0);
const withinOf = (pictures: readonly Picture[]) => {
  const own = pictures.flatMap(({ within }) =>
    within === null ? [] : [within],
  );
  return own.length > 0 ? { mean: mean(own), pictures: own.length } : null;
};
const hitsAlone = (pictures: readonly Picture[]) =>
  pictures.map((picture) => ({ ...picture, within: null }));
const withinAlone = (pictures: readonly Picture[]) =>
  pictures.flatMap((picture) =>
    picture.within === null
      ? []
      : [{ ...picture, hit: picture.within, within: null }],
  );

const sideBySide = (backbone: At, light: At) => {
  const compared = (read: (at: At) => readonly Picture[]) => {
    const [own, other] = [read(backbone), read(light)];
    return {
      pictures: own.length,
      hits: { backbone: sumOfHits(own), light: sumOfHits(other) },
      difference: against(hitsAlone(own), hitsAlone(other)),
      within: withinOf(own) && {
        backbone: withinOf(own),
        light: withinOf(other),
        difference: against(withinAlone(own), withinAlone(other)),
      },
    };
  };
  return {
    clean: compared((at) => at("clean")),
    "over the three levels": compared(overLevels),
  };
};

const backgroundOf = (category: string, set: string) => {
  const { rows } = readJson<{
    readonly rows: readonly {
      readonly set: string;
      readonly category: string;
      readonly subset: string;
      readonly auroc: number;
    }[];
  }>("data/background.json");
  return mustHave(
    rows.find(
      (row) =>
        row.set === BACKGROUND &&
        row.category === category &&
        row.subset === `the turns, ${set}`,
    ),
    `the background of ${category}`,
  ).auroc;
};

export const reportOf = (read: Read, readers: Readers, learned: Learned) => {
  const { category, entries, set, rows, byWhatRuns, byTheOther, bent, sizes } =
    read;
  const known = knownOf(entries);
  const { runs, light } = readers;
  const expected = entries.length * 3 * (EVERY.length + 1);
  if (rows.length !== expected) {
    throw new Error(`${rows.length} verdicts were read of ${expected}`);
  }
  const verdicts = verdictsFrom(rows);
  const bentParts = verdictsFrom(
    rows
      .filter(({ boxes }) => boxes === "bent")
      .map((row) => ({ ...row, boxes: "true" as const })),
  ).parts;
  const [backbone, other] =
    runs === light ? [byTheOther, byWhatRuns] : [byWhatRuns, byTheOther];
  const clean = mustHave(byWhatRuns["clean"], "clean");
  const ofParts = (
    counted: (typeof verdicts)["parts"],
    levels: readonly string[],
  ) =>
    Object.fromEntries(
      Object.entries(counted).map(([line, byLevel]) => [
        line,
        Object.fromEntries(
          levels.map((level) => {
            const one = mustHave(byLevel[level], level);
            return [
              level,
              {
                parts: one.parts,
                reached: one.reached,
                calledBad: one.calledBad,
                calledGood: one.calledGood,
                byLeastSide: one.byLeast,
                byLooks: one.byLooks,
              },
            ];
          }),
        ),
      ]),
    );
  const perCondition = <T>(count: (looks: readonly Look[]) => T) =>
    Object.fromEntries(
      EVERY.map(conditionName).map((name) => [
        name,
        count(mustHave(byWhatRuns[name], name)),
      ]),
    );
  const words = ({
    bad,
    good,
  }: Pick<(typeof verdicts)["words"][number], "bad" | "good">) => ({
    defective: bad,
    good,
  });
  const found: Readonly<Record<(typeof PRINTED)[number], unknown>> = {
    "the answer of a category": {
      runs: runs === light ? "light" : "the backbone",
      gates: verdicts.gates,
    },
    "pointing alone by the backbone and by light": sideBySide(
      pointing(read, backbone, readers.network),
      pointing(read, other, readers.light),
    ),
    "defective parts passed and good parts failed": {
      "right boxes": verdicts.words.map(({ condition, line, ...own }) => ({
        condition,
        line,
        ...words(own),
      })),
      "bent boxes, clean": verdicts.bent.map(({ line, ...own }) => ({
        line,
        ...words(own),
      })),
    },
    "right about a part by least side and number of looks; right about a look":
      {
        "parts, right boxes": ofParts(verdicts.parts, LEVELS),
        "parts, bent boxes": ofParts(bentParts, ["clean"]),
        "looks that claim 1.5, right boxes": perCondition((looks) =>
          sureIn(category, looks, known, runs, learned),
        ),
        "looks that claim 1.5, bent boxes": sureIn(
          category,
          bent,
          known,
          runs,
          learned,
        ),
      },
    "hits by size": Object.fromEntries(
      [null, ...SIZES].map((size) => {
        const [found] = pointedIn(
          size === null ? clean : sizes.filter((look) => look.size === size),
          [runs.all],
          set,
          CLEAN,
        );
        const pictures = found?.pictures ?? [];
        return [
          size === null ? "the own size" : `${size} px`,
          [pictures.filter(({ hit }) => hit).length, pictures.length],
        ];
      }),
    ),
    "the three comparisons without a defect": withoutADefect(
      category,
      clean,
      known,
      runs,
      learned,
    ),
    'good and defective parts called "not a known part"': perCondition(
      (looks) => strangeIn(looks, known, runs, learned),
    ),
    "the AUROC of whole pictures beside the background's figure": {
      pictures: verdicts.wholePictures.map(({ value, low, high, of }) => ({
        value,
        low,
        high,
        of,
      })),
      background: backgroundOf(category, set),
    },
  };
  return found;
};
