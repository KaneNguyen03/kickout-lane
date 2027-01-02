import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import {
  LIGHT_AGAIN,
  QUESTIONS,
  settledIn,
  type Questions,
} from "./answered.ts";
import type { Picture } from "./choose.ts";
import { SUMS } from "./inspect.ts";
import { RESULT } from "./look/frozen.ts";
import { overLevels, setAgainst, type At } from "./questions.ts";
import {
  barTable,
  bentTable,
  leastTable,
  nothingTable,
  partTable,
  readReport,
  signsTable,
  strangeTable,
  sumTable,
  sureTable,
  wholeTable,
  wordTable,
  type Told,
} from "./report.ts";
import { CATEGORIES } from "./runs.ts";
import { barOf } from "./verdicts.ts";

type Of<T> = Readonly<Record<string, T>>;
type Figures = Told["figures"][string];
type Verdicts = Told["verdicts"][string];
type Words = {
  readonly line: string;
  readonly condition: string;
  readonly defective: Verdicts["words"][number]["bad"];
  readonly good: Verdicts["words"][number]["good"];
};
type Compared = Pick<
  ReturnType<typeof setAgainst>,
  "difference" | "between"
> & { readonly backbone: number | null; readonly light: number | null };
type Pointing = { readonly hits: Compared; readonly within: Compared | null };
type Counted = Pick<
  Verdicts["parts"][string][string],
  "parts" | "reached" | "calledBad" | "calledGood"
> & { readonly byLeastSide: Verdicts["parts"][string][string]["byLeast"] };
type Came = {
  readonly "the answer of a category": {
    readonly runs: string;
    readonly gates: Verdicts["gates"];
  };
  readonly "pointing alone by the backbone and by light": Of<Pointing>;
  readonly "defective parts passed and good parts failed": {
    readonly "right boxes": readonly Words[];
    readonly "bent boxes, clean": readonly Omit<Words, "condition">[];
  };
  readonly "right about a part": Of<Of<Of<Counted>>>;
  readonly "the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops": Figures["signs"];
  readonly "right about a look that claims 1.5": Figures["sure"];
  readonly "hits by size": Of<readonly [number, number]>;
  readonly "the three comparisons without a defect": Figures["withoutADefect"];
  readonly 'looks called "not a known part"': Of<
    Readonly<Record<"good" | "bad", readonly [number, number]>>
  >;
  readonly "the AUROC of whole pictures beside the background's figure": {
    readonly pictures: Verdicts["wholePictures"];
    readonly background: number;
  };
};

export const readCame = () =>
  readJson<{
    readonly set: string;
    readonly commit: string;
    readonly scores: { readonly run: string; readonly sha256: string };
    readonly categories: Of<Came>;
  }>(RESULT);

const cameOf = (category: string) => {
  const found = readCame().categories[category];
  if (!found) {
    throw new Error(`test has nothing of ${category}`);
  }
  return found;
};

const figuresOf = (came: Came): Figures => {
  const strange = Object.entries(came['looks called "not a known part"']);
  const sideOf = (side: "good" | "bad") =>
    Object.fromEntries(strange.map(([name, counts]) => [name, counts[side]]));
  return {
    sure: came["right about a look that claims 1.5"],
    signs:
      came[
        "the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops"
      ],
    withoutADefect: came["the three comparisons without a defect"],
    theHole: null,
    painted: null,
    strange: { good: sideOf("good"), bad: sideOf("bad"), of: {} },
  };
};

const verdictsOf = (came: Came): Verdicts => {
  const said = came["defective parts passed and good parts failed"];
  const words = said["right boxes"].map(({ defective, ...one }) => ({
    ...one,
    bad: defective,
  }));
  return {
    gates: came["the answer of a category"].gates,
    words,
    bent: said["bent boxes, clean"].map(({ defective, ...one }) => ({
      ...one,
      bad: defective,
    })),
    bar: barOf(words),
    wholePictures:
      came["the AUROC of whole pictures beside the background's figure"]
        .pictures,
    parts: Object.fromEntries(
      Object.entries(came["right about a part"]["right boxes"] ?? {}).map(
        ([line, byLevel]) => [
          line,
          Object.fromEntries(
            Object.entries(byLevel).map(
              ([level, { byLeastSide, ...counted }]) => [
                level,
                { ...counted, byLeast: byLeastSide },
              ],
            ),
          ),
        ],
      ),
    ),
  };
};

const ofEach = <T>(read: (came: Came) => T): Of<T> =>
  Object.fromEntries(
    CATEGORIES.map((category) => [category, read(cameOf(category))]),
  );
export const toldOfTest = (): Told => ({
  figures: ofEach(figuresOf),
  verdicts: ofEach(verdictsOf),
});

const NONE = "–";
const fixed = (value: number | null | undefined, digits: number) =>
  value === null || value === undefined ? NONE : value.toFixed(digits);
const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(3)}`;

const PLACES = ["clean", "over the three levels"] as const;
type Place = (typeof PLACES)[number];

const calibrationAt = (category: string, place: Place): Pointing => {
  const [deep, light] = [QUESTIONS, LIGHT_AGAIN].map(
    (path) => readJson<Questions>(path).read[category] ?? {},
  );
  const settled = settledIn(deep ?? {}, light ?? {}, category);
  const at = (read: At) =>
    place === "clean" ? read("clean") : overLevels(read);
  const [own, other] = [at(settled.backbone), at(settled.light)];
  const hitsOf = (pictures: readonly Picture[]) =>
    pictures.reduce((sum, { hit }) => sum + Number(hit ?? 0), 0);
  const withinOf = (pictures: readonly Picture[]) => {
    const known = pictures.flatMap(({ within }) =>
      within === null ? [] : [within],
    );
    return known.length === 0
      ? null
      : known.reduce((sum, one) => sum + one, 0) / known.length;
  };
  return {
    hits: {
      backbone: hitsOf(own),
      light: hitsOf(other),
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
const testAt = (category: string, place: Place) => {
  const found =
    cameOf(category)["pointing alone by the backbone and by light"][place];
  if (!found) {
    throw new Error(`test has no hits of ${category}, ${place}`);
  }
  return found;
};

const pointingTable = (
  at: (category: string, place: Place) => Pointing,
): Table => {
  const both = (found: Compared | null, digits: number) =>
    found
      ? `${fixed(found.backbone, digits)} / ${fixed(found.light, digits)}`
      : NONE;
  const differs = (found: Compared | null) =>
    found?.between && found.difference !== null
      ? `${signed(found.difference)} [${found.between.map(signed).join(", ")}]`
      : NONE;
  return [
    ["Pointing alone, 173 ms: the backbone / light", ...CATEGORIES],
    ...PLACES.flatMap((place) => {
      const found = CATEGORIES.map((category) => at(category, place));
      const row = (name: string, cell: (one: Pointing) => string) => [
        `${name}, ${place}`,
        ...found.map(cell),
      ];
      return [
        row("hits of 50", ({ hits }) => both(hits, 1)),
        row("hits, the backbone's share less light's [95%]", ({ hits }) =>
          differs(hits),
        ),
        row("within the photograph", ({ within }) => both(within, 3)),
        row("within the photograph, the difference [95%]", ({ within }) =>
          differs(within),
        ),
      ];
    }),
  ];
};

const gateIn = (told: Told, category: string, name: string) => {
  const found = told.verdicts[category]?.gates.find(
    ({ gate }) => gate === name,
  );
  return found
    ? `${fixed(found.value, 2)} (low end ${fixed(found.low, 2)}) of ${found.of}, ${found.met ? "met" : "missed"}`
    : NONE;
};
const claimsTable = (
  told: Told,
  hits: (category: string, size: "own" | "160" | "115" | "80") => number,
): Table => {
  const row = (name: string, cell: (category: string) => string) => [
    name,
    ...CATEGORIES.map(cell),
  ];
  return [
    ["Clean belts, right boxes", ...CATEGORIES],
    row(
      "gate of the peak, with the machine's word: low end above 0.30",
      (one) => gateIn(told, one, "peak on the defect"),
    ),
    row("gate within the photograph: low end above 0.85", (one) =>
      gateIn(told, one, "same photograph"),
    ),
    row("its one point lies on the defect, whatever the word, of 50", (one) =>
      String(hits(one, "own")),
    ),
    ...(["160", "115", "80"] as const).map((size) =>
      row(`the same with the part at ${size} px`, (one) =>
        String(hits(one, size)),
      ),
    ),
    row("a look that claims 1.5 is right, both sides weighed alike", (one) =>
      fixed(told.figures[one]?.sure["clean"]?.share, 2),
    ),
    row("under the bar for PASS in all of 51 counts", (one) =>
      told.verdicts[one]?.bar.says ? "yes" : "no",
    ),
  ];
};

/** Lays two tables of one form into each other, test's row above calibration's. */
export const beside = (test: Table, calibration: Table): Table => {
  const [[name = "", ...columns] = [], ...rows] = test;
  return [
    [name, "set", ...columns],
    ...rows
      .filter(([, ...cells]) => cells.some((cell) => cell !== NONE))
      .flatMap(([label = "", ...cells]) => {
        const other = calibration.find(([own]) => own === label);
        if (other?.length !== cells.length + 1) {
          throw new Error(`calibration has no row "${label}"`);
        }
        return [
          [label, "test", ...cells],
          [label, "calibration", ...other.slice(1)],
        ];
      }),
  ];
};

const claimsBeside = (): readonly Table[] => {
  const report = readReport();
  return [
    beside(
      claimsTable(
        toldOfTest(),
        (category, size) =>
          cameOf(category)["hits by size"][
            size === "own" ? "the own size" : `${size} px`
          ]?.[0] ?? Number.NaN,
      ),
      claimsTable(
        report,
        (category, size) =>
          report.figures[category]?.hits[size]?.hits ?? Number.NaN,
      ),
    ),
    beside(pointingTable(testAt), pointingTable(calibrationAt)),
  ];
};

export const everyTableBeside = (): readonly Table[] => {
  const [test, calibration] = [toldOfTest(), readReport()];
  const both = (table: (told: Told) => Table) =>
    beside(table(test), table(calibration));
  return [
    ...claimsBeside(),
    both(partTable),
    both(sumTable),
    both(leastTable),
    both(signsTable),
    ...SUMS.map(({ name }) => both((told) => wordTable(told, name))),
    both(bentTable),
    both(barTable),
    both(sureTable),
    both(nothingTable),
    both(strangeTable),
    beside(wholeTable(test, "test"), wholeTable(calibration)),
  ];
};
