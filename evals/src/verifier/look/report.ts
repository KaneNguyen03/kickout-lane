import { conditionName } from "@kickout-lane/core";
import { mean } from "../../harness/statistics.ts";
import type { Entry } from "../../sequences/catalogue.ts";
import { readJson } from "../../sequences/system.ts";
import { CLEAN, SPOILED } from "../answered.ts";
import type { Picture } from "../choose.ts";
import {
  LEVELS,
  ofSize,
  partsIn,
  signsByLevel,
  strangeIn,
  sureIn,
  withoutADefectIn,
  type Reader,
} from "../figures.ts";
import { pointedIn, type Look } from "../hits.ts";
import type { Inspected } from "../inspect.ts";
import type { Learned } from "../learned.ts";
import { averaged, overLevels, setAgainst, type At } from "../questions.ts";
import type { Run } from "../runs.ts";
import { verdictsFrom } from "../verdicts.ts";
import type { Readers } from "./readers.ts";

export const PRINTED = [
  "the answer of a category",
  "pointing alone by the backbone and by light",
  "defective parts passed and good parts failed",
  "right about a part",
  "the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops",
  "right about a look that claims 1.5",
  "hits by size",
  "the three comparisons without a defect",
  'looks called "not a known part"',
  "the AUROC of whole pictures beside the background's figure",
] as const;
const BACKGROUND = "cloth not matched on, and the part's own colour";
export const SIZES = [160, 115, 80] as const;

type Readings = Readonly<Record<string, readonly Look[]>>;
export type Read = {
  readonly category: string;
  readonly entries: readonly Entry[];
  readonly set: Entry["set"];
  readonly rows: readonly Inspected[];
  readonly byWhatRuns: Readings;
  readonly byTheOther: Readings;
  readonly sizes: readonly Look[];
};

const EVERY = [CLEAN, ...SPOILED];
const NAMES = EVERY.map(conditionName);

const mustHave = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) {
    throw new Error(`there is no reading of ${what}`);
  }
  return value;
};

const pointing = ({ entries, set }: Read, looks: Readings, { all }: Run) => {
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
        defective.map(({ id }) => mustHave(byId.get(id), `${id}, ${name}`)),
      ] as const;
    }),
  );
  const ofLevel = (level: string) =>
    NAMES.filter((name) => name.endsWith(level)).map((name) =>
      mustHave(at.get(name), name),
    );
  const read: At = (where) => averaged(ofLevel(where));
  const chanceAt = (level: string) =>
    mean(
      ofLevel(level)
        .flat()
        .map(({ chance }) => chance ?? 0),
    ) ?? 0;
  return {
    read,
    chance: (levels: readonly string[]) =>
      defective.length * (mean(levels.map(chanceAt)) ?? 0),
  };
};
type Pointing = ReturnType<typeof pointing>;

const hitsOf = (pictures: readonly Picture[]) =>
  pictures.reduce((sum, { hit }) => sum + Number(hit ?? 0), 0);
const withinOf = (pictures: readonly Picture[]) =>
  mean(pictures.flatMap(({ within }) => (within === null ? [] : [within])));

const sideBySide = (backbone: Pointing, light: Pointing) => {
  const compared = (
    at: (read: At) => readonly Picture[],
    levels: readonly string[],
  ) => {
    const [own, other] = [at(backbone.read), at(light.read)];
    return {
      hits: {
        backbone: hitsOf(own),
        light: hitsOf(other),
        "by chance, the backbone": backbone.chance(levels),
        "by chance, light": light.chance(levels),
        ...setAgainst(own, other, "hit"),
      },
      within:
        withinOf(own) === null
          ? null
          : {
              backbone: withinOf(own),
              light: withinOf(other),
              ...setAgainst(own, other, "within"),
            },
    };
  };
  return {
    clean: compared((read) => read("clean"), ["clean"]),
    "over the three levels": compared(overLevels, LEVELS),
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

type Verdicts = ReturnType<typeof verdictsFrom>;
const partsAt = (counted: Verdicts["parts"], levels: readonly string[]) =>
  Object.fromEntries(
    Object.entries(counted).map(([line, byLevel]) => [
      line,
      Object.fromEntries(
        levels.map((level) => {
          const { parts, reached, calledBad, calledGood, byLeast } = mustHave(
            byLevel[level],
            level,
          );
          return [
            level,
            { parts, reached, calledBad, calledGood, byLeastSide: byLeast },
          ];
        }),
      ),
    ]),
  );

export const reportOf = (read: Read, readers: Readers, learned: Learned) => {
  const { category, entries, set, rows, byWhatRuns, byTheOther, sizes } = read;
  const { runs, light, network } = readers;
  const reader: Reader = { category, run: runs, learned, entries };
  const expected = entries.length * 3 * (EVERY.length + 1);
  if (rows.length !== expected) {
    throw new Error(`${rows.length} verdicts were read of ${expected}`);
  }
  const clean = mustHave(byWhatRuns["clean"], "clean");
  const verdicts = verdictsFrom(rows);
  const bentParts = verdictsFrom(
    rows
      .filter(({ boxes }) => boxes === "bent")
      .map((row) => ({ ...row, boxes: "true" as const })),
  ).parts;
  const [byBackbone, byLight] =
    runs === light ? [byTheOther, byWhatRuns] : [byWhatRuns, byTheOther];
  const perCondition = <T>(count: (looks: readonly Look[]) => T) =>
    Object.fromEntries(
      NAMES.map((name) => [name, count(mustHave(byWhatRuns[name], name))]),
    );
  const found: Readonly<Record<(typeof PRINTED)[number], unknown>> = {
    "the answer of a category": {
      runs: runs === light ? "light" : "the backbone",
      gates: verdicts.gates,
    },
    "pointing alone by the backbone and by light": sideBySide(
      pointing(read, byBackbone, network),
      pointing(read, byLight, light),
    ),
    "defective parts passed and good parts failed": {
      "right boxes": verdicts.words.map(({ condition, line, bad, good }) => ({
        condition,
        line,
        defective: bad,
        good,
      })),
      "bent boxes, clean": verdicts.bent.map(({ line, bad, good }) => ({
        line,
        defective: bad,
        good,
      })),
    },
    "right about a part": {
      "right boxes": partsAt(verdicts.parts, LEVELS),
      "bent boxes": partsAt(bentParts, ["clean"]),
    },
    "the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops":
      signsByLevel(byWhatRuns, reader),
    "right about a look that claims 1.5": perCondition((looks) =>
      sureIn(looks, reader),
    ),
    "hits by size": Object.fromEntries(
      [null, ...SIZES].map((size) => {
        const [pointed] = pointedIn(
          size === null ? clean : ofSize(clean, sizes, size),
          [runs.all],
          set,
          CLEAN,
        );
        const pictures = pointed?.pictures ?? [];
        return [
          size === null ? "the own size" : `${size} px`,
          [pictures.filter(({ hit }) => hit).length, pictures.length],
        ];
      }),
    ),
    "the three comparisons without a defect": withoutADefectIn(
      category,
      partsIn(clean, reader),
    ),
    'looks called "not a known part"': perCondition((looks) =>
      strangeIn(looks, reader),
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
