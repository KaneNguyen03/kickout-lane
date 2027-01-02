import { describe, expect, it } from "vitest";
import { truthOf } from "../evidence/scorers.ts";
import { entriesOf } from "../harness/choice.ts";
import { files, readJson, sha256 } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import { runsTable } from "./answered.ts";
import { beside, everyTableBeside, readCame, toldOfTest } from "./came.ts";
import { SUMS } from "./inspect.ts";
import { groupOf, leastOf } from "./figures.ts";
import { RESULT } from "./look/frozen.ts";
import { readReport, wholeTable, type Told } from "./report.ts";
import { CATEGORIES } from "./runs.ts";

const answer = files.readFileSync("docs/verifier.md", "utf8");
const every = files.readFileSync("docs/verifier-test.md", "utf8");
const plan = files.readFileSync("docs/plan.md", "utf8");
const readme = files.readFileSync("README.md", "utf8");
const evidence = files.readFileSync("docs/evidence.md", "utf8");
const harness = files.readFileSync("docs/evals/harness.md", "utf8");

const rowsOf = (text: string) =>
  text
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim())
        .join("|"),
    );
const missing = (page: string, tables: readonly Table[]) => {
  const rows = rowsOf(page);
  return tables
    .flat()
    .map((row) => row.join("|"))
    .filter((row) => !rows.includes(row));
};
const notSaid = (page: string, phrases: readonly string[]) =>
  phrases.filter((phrase) => !page.includes(phrase));

const chances = (n: number, share: number) =>
  Array.from({ length: n }).reduce<readonly number[]>(
    (so) =>
      [...so, 0].map((one, k) => one * (1 - share) + (so[k - 1] ?? 0) * share),
    [1],
  );
const wrongOfTen = (passed: number, failed: number) => {
  const [broken, whole] = [chances(10, passed), chances(10, failed)];
  const atMostTwo = broken
    .slice(0, 3)
    .flatMap((one, i) => whole.slice(0, 3 - i).map((other) => one * other))
    .reduce((sum, one) => sum + one, 0);
  return { mean: 10 * (passed + failed), overTwo: 1 - atMostTwo };
};
const PHONE = SUMS[0]?.name ?? "";
const CAMERA = SUMS[2]?.name ?? "";
const [test, calibration, { categories }] = [
  toldOfTest(),
  readReport(),
  readCame(),
];
type Category = "candle" | "capsules" | "cashew" | "pcb1";
const must = <T>(value: T | null | undefined): T => {
  if (value === null || value === undefined) {
    throw new Error("the report has no such figure");
  }
  return value;
};
const wordsOf = (
  told: Told,
  category: Category,
  line: string,
  condition = "clean",
) =>
  must(
    told.verdicts[category]?.words.find(
      (one) => one.line === line && one.condition === condition,
    ),
  );
type Said = { readonly passed: number; readonly failed: number };
const passedOf = ({ passed, failed }: Said, by = " of ") =>
  `${passed}${by}${passed + failed}`;
const failedOf = ({ passed, failed }: Said) =>
  `${failed} of ${passed + failed}`;
const gateOf = (told: Told, category: Category, name: string) =>
  must(told.verdicts[category]?.gates.find(({ gate }) => gate === name));
const PEAK = "peak on the defect";
const WITHIN = "same photograph";
const two = (value: number | null | undefined) => must(value).toFixed(2);
const hitsAtGate = (told: Told, category: Category) => {
  const { value, of } = gateOf(told, category, PEAK);
  return Math.round(must(value) * of);
};
const came = (category: Category) => must(categories[category]);
const pointing = (category: Category, place: string) =>
  must(came(category)["pointing alone by the backbone and by light"][place]);
const LEVELS = "over the three levels";
const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(3)}`;
const shown = ({
  difference,
  between,
}: {
  readonly difference: number | null;
  readonly between: readonly number[] | null;
}) => `${signed(must(difference))} [${must(between).map(signed).join(", ")}]`;
const ownHits = (category: Category) =>
  must(came(category)["hits by size"]["the own size"])[0];
const signs = (
  category: Category,
  level: string,
  side: "good" | "defective",
) => {
  const found = must(test.figures[category]?.signs[level])[side];
  return [must(found.right[0]), must(found.right.at(-1)), found.parts] as const;
};
const told = ([first, last, parts]: readonly [number, number, number]) =>
  [first, last].map((one) => one.toLocaleString("en")).join(" and ") +
  ` of ${parts.toLocaleString("en")}`;
const sure = (report: Told, category: Category, condition = "clean") =>
  must(report.figures[category]?.sure[condition]);
const strange = (report: Told, category: Category, side: "good" | "bad") =>
  must(report.figures[category]?.strange[side]["clean"]).join(" of ");
const inTurn = (values: readonly (string | number)[]) =>
  `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`;
const inEach = (read: (category: Category) => string | number) =>
  inTurn((CATEGORIES as readonly Category[]).map(read));

describe("what is written of the one look at test", () => {
  it("both pages hold the report's tables, test's row above calibration's", () => {
    const tables = everyTableBeside();
    expect(missing(answer, tables.slice(0, 2))).toEqual([]);
    expect(missing(every, tables)).toEqual([]);
    expect(tables).toHaveLength(15);
    for (const table of tables) {
      const sets = table.slice(1).map(([, set]) => set);
      expect(sets.filter((set) => set === "test")).toHaveLength(
        sets.length / 2,
      );
    }
  });

  it("the report is the file that the log of looks names", () => {
    const log = files.readFileSync("docs/qa/entry-13-verifier.md", "utf8");
    expect(log).toContain(sha256(files.readFileSync(RESULT)));
  });

  it("a row that calibration does not have stops the tables", () => {
    const head = ["what", "candle"];
    expect(beside([head, ["a", "1"], ["b", "–"]], [head, ["a", "2"]])).toEqual([
      ["what", "set", "candle"],
      ["a", "test", "1"],
      ["a", "calibration", "2"],
    ]);
    expect(() => beside([head, ["b", "1"]], [head, ["a", "2"]])).toThrow(
      'calibration has no row "b"',
    );
  });

  it("every claim has the word of its own gate", () => {
    const met = (category: Category, name: string) =>
      gateOf(test, category, name).met;
    expect(
      (CATEGORIES as readonly Category[]).map((one) => met(one, PEAK)),
    ).toEqual([true, false, false, false]);
    expect([met("candle", WITHIN), met("capsules", WITHIN)]).toEqual([
      true,
      false,
    ]);
    const gate = (category: Category, name: string, join: string) => {
      const { value, low } = gateOf(test, category, name);
      return `${two(value)}${join}low end ${join.startsWith(" (") ? "" : "of "}${two(low)}`;
    };
    const peak = (category: Category) => hitsAtGate(test, category);
    expect(
      notSaid(answer, [
        `missed with ${peak("cashew")} of 50 pictures, ${gate("cashew", PEAK, " with a ")}, and ${hitsAtGate(calibration, "cashew")} of 50 would have met it`,
        `missed with ${peak("pcb1")} of 50 (${gate("pcb1", PEAK, ", ")}`.replace(
          "low end of",
          "low end",
        ),
        `the peak's with ${peak("capsules")} of 50 (${two(gateOf(test, "capsules", PEAK).value)}, low end ${two(gateOf(test, "capsules", PEAK).low)})`,
        `with ${gate("capsules", WITHIN, " (")}) in ${gateOf(test, "capsules", WITHIN).of} pictures`,
        `**It points at the defect:** ${peak("candle")} of 50 at the gate, ${gate("candle", PEAK, " with a ")}`,
        `**It tells the defective part from its neighbours:** ${gate("candle", WITHIN, " with a ")}, in ${gateOf(test, "candle", WITHIN).of} pictures`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(plan, [
        `missed with ${peak("cashew")} of 50, ${gate("cashew", PEAK, " with a ")}`,
        `${peak("candle")} of 50, ${gate("candle", PEAK, " with a ")}`,
        `its neighbours: ${gate("candle", WITHIN, " with a ")}`,
        `${peak("pcb1")} of 50 boards (${two(gateOf(test, "pcb1", PEAK).value)}, low end ${two(gateOf(test, "pcb1", PEAK).low)}) and ${peak("capsules")} of 50 capsules (${two(gateOf(test, "capsules", PEAK).value)}, low end ${two(gateOf(test, "capsules", PEAK).low)})`,
        `with ${gate("capsules", WITHIN, " (")}) in ${gateOf(test, "capsules", WITHIN).of} pictures of capsules`,
      ]),
    ).toEqual([]);
  });

  it("the paragraph of each category has the report's counts", () => {
    const dim = (category: Category) =>
      wordsOf(test, category, CAMERA, "dim-moderate").bad;
    const bad = (category: Category, line: string) =>
      wordsOf(test, category, line).bad;
    const boards = wordsOf(test, "pcb1", PHONE);
    const capsules = wordsOf(test, "capsules", PHONE);
    const noise = wordsOf(test, "capsules", CAMERA, "noise-moderate").good;
    const all = (one: Said & { readonly held: number }) =>
      one.passed + one.failed + one.held;
    const within = must(pointing("capsules", LEVELS).within);
    const clean = pointing("candle", "clean").hits;
    expect(
      notSaid(answer, [
        `${passedOf(dim("cashew"), " of the ")} defective cashews that got a verdict were passed`,
        `it was ${passedOf(bad("cashew", CAMERA))}, and ${passedOf(bad("cashew", PHONE))} at 173 ms`,
        `all ${dim("pcb1").passed} defective boards that got a verdict were passed`,
        `${boards.bad.passed + boards.bad.failed + boards.good.passed + boards.good.failed} of 100 boards get a verdict at all at 173 ms`,
        `${bad("pcb1", CAMERA).failed} of ${all(bad("pcb1", CAMERA))} defective ones are failed`,
        `none of ${all(capsules.bad)} defective capsules gets a verdict, and ${capsules.good.failed} good ones are failed`,
        `${passedOf(bad("capsules", CAMERA), " of the ")} defective ones with a verdict are passed`,
        `all ${noise.failed} good ones with a verdict are failed`,
        `${passedOf(dim("candle"), " of the ")} defective candles that got a verdict were passed`,
        `it was ${passedOf(bad("candle", CAMERA))}, and ${passedOf(bad("candle", PHONE))} at 173 ms`,
        `Over clean, mild and moderate belts together no difference to the network was shown: the network's share of hits less light's is ${shown(pointing("cashew", LEVELS).hits)}`,
        `Over clean, mild and moderate belts together no difference to the network was shown: ${shown(pointing("pcb1", LEVELS).hits)}`,
        `decides over clean, mild and moderate belts together, and there no difference was shown (${shown(pointing("candle", LEVELS).hits)})`,
        `${must(within.backbone).toFixed(3)} against ${must(within.light).toFixed(3)}, ${shown(within)}`,
        `points at more defects than light (${shown(pointing("capsules", LEVELS).hits)})`,
        `in ${ownHits("capsules")} of 50 pictures, whatever the word, and light's in ${pointing("capsules", "clean").hits.light}`,
        `On clean belts the network's does in ${clean.backbone}, and the interval of that difference lies above nought (${shown(clean)}`,
        `happen to have the same ${ownHits("candle")}`,
        `400 candles, ${(all(capsules.bad) + all(capsules.good)).toLocaleString("en")} capsules, 100 cashews and 100 boards, of which ${inEach((one) => all(bad(one, CAMERA)))} are defective`,
      ]),
    ).toEqual([]);
    expect(dim("pcb1").failed).toBe(0);
    expect(noise.passed).toBe(0);
    expect(passedOf(capsules.bad)).toBe("0 of 0");
    expect(
      new Set([ownHits("candle"), ownHits("cashew"), ownHits("pcb1")]),
    ).toHaveProperty("size", 1);
    for (const category of ["candle", "cashew", "pcb1"] as const) {
      const [low = 0, high = 0] = must(pointing(category, LEVELS).hits.between);
      expect([low < 0, high > 0], category).toEqual([true, true]);
    }
  });

  it("each category's own paragraph has its hits, and the head has the run and the bars", () => {
    const names = {
      candle: "Candles",
      capsules: "Capsules",
      cashew: "Cashews",
      pcb1: "Boards",
    } as const;
    for (const category of CATEGORIES as readonly Category[]) {
      const paragraph = answer
        .split("\n")
        .find((line) => line.startsWith(`- **${names[category]}: `));
      expect(paragraph, category).toContain(
        `Its one point lies on the defect in ${ownHits(category)} of 50 pictures, whatever the word`,
      );
      const { passed, failed } = wordsOf(
        test,
        category,
        CAMERA,
        category === "capsules" ? "clean" : "dim-moderate",
      ).bad;
      expect(paragraph, category).toContain(
        category === "pcb1"
          ? `all ${passed} defective`
          : `${passed} of the ${passed + failed} defective`,
      );
    }
    const { scores, commit } = readCame();
    const before = gateOf(calibration, "cashew", PEAK);
    expect(before.met).toBe(true);
    expect(hitsAtGate(calibration, "cashew")).toBe(
      hitsAtGate(test, "cashew") + 1,
    );
    expect(
      notSaid(answer, [
        `by run ${scores.run} at \`${commit.slice(0, 7)}\``,
        `fails that part as well; its bar is ${two(before.lowEndAbove)}`,
        `is ranked above; its bar is ${two(gateOf(test, "candle", WITHIN).lowEndAbove)}`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(every, [`by run ${scores.run}`, commit.slice(0, 7)]),
    ).toEqual([]);
    expect(notSaid(plan, [`by run ${scores.run} at`])).toEqual([]);
  });

  it("each statement of calibration is held against every row that it covers", () => {
    const pair = (category: Category, good: string) =>
      `${told(signs(category, "clean", "good"))} good ${good} and ${told(signs(category, "clean", "defective"))} defective ones`;
    for (const category of ["candle", "cashew", "pcb1"] as const) {
      for (const side of ["good", "defective"] as const) {
        const [first, last] = signs(category, "clean", side);
        expect(Math.abs(first - last), category).toBeLessThanOrEqual(1);
      }
    }
    const bar = (report: Told, category: Category) =>
      must(report.verdicts[category]?.bar);
    const counts = (report: Told, category: Category) =>
      must(report.verdicts[category])
        .words.map(({ bad: { passed, failed } }) => ({
          passed,
          said: passed + failed,
        }))
        .filter(({ said }) => said > 0);
    const worst = (report: Told, category: Category) => {
      const [first] = counts(report, category).sort(
        (a, b) => b.passed / b.said - a.passed / a.said || b.said - a.said,
      );
      const { passed, said } = must(first);
      expect(passed / said).toBeCloseTo(
        must(bar(report, category).worst?.share),
        5,
      );
      return `${passed} of ${said}`;
    };
    const words = (report: Told) => ({
      mild: passedOf(wordsOf(report, "candle", CAMERA, "dim-mild").bad),
      boards: wordsOf(report, "pcb1", CAMERA, "dim-moderate").bad.passed,
      jpeg: failedOf(wordsOf(report, "candle", CAMERA, "jpeg-moderate").good),
      noise: failedOf(
        wordsOf(report, "capsules", CAMERA, "noise-moderate").good,
      ),
      fail: wordsOf(report, "capsules", PHONE),
    });
    const [now, before] = [words(test), words(calibration)];
    const under = (report: Told, category: Category) =>
      Object.entries(must(report.figures[category]).sure)
        .filter(([, { share }]) => share !== null && share < 0.82)
        .map(([condition]) => condition);
    const claimed = (report: Told, category: Category) =>
      Object.entries(must(report.figures[category]).sure).filter(
        ([condition, found]) => condition !== "clean" && found.sure > 0,
      ).length;
    const right = (report: Told, category: Category, condition?: string) => {
      const found = sure(report, category, condition);
      return `${found.right} of ${found.sure}`;
    };
    const silent = (category: Category) =>
      inTurn(
        ["clean", "dim-mild", "dim-moderate"].map((condition) => {
          const { good, bad } = wordsOf(test, category, CAMERA, condition);
          return (good.held + bad.held).toLocaleString("en");
        }),
      );
    const nothing = (category: Category) =>
      Object.values(
        came(category)["the three comparisons without a defect"],
      ) as readonly { auroc: number; between: readonly number[] }[];
    const ofCapsules = must(nothing("capsules")[0]);
    const sizes = (category: Category) =>
      Object.values(came(category)["hits by size"]).map(([hits]) => hits);
    for (const category of ["candle", "cashew", "pcb1"] as const) {
      const [own = 0, ...smaller] = sizes(category);
      expect(own - Math.min(...smaller), category).toBeLessThanOrEqual(2);
    }
    expect(
      (CATEGORIES as readonly Category[])
        .flatMap(nothing)
        .every(({ auroc }) => auroc <= 0.6),
    ).toBe(true);
    expect(under(calibration, "cashew")).toEqual([]);
    expect(under(calibration, "capsules")).toHaveLength(17);
    expect(under(test, "capsules")).toContain("clean");
    expect(
      (["candle", "cashew", "pcb1"] as const).map((one) => under(test, one)),
    ).toEqual([
      ["jpeg-moderate"],
      ["dim-mild", "motion-moderate", "defocus-moderate", "glare-moderate"],
      ["glare-mild"],
    ]);
    expect(
      (CATEGORIES as readonly Category[]).some((one) => bar(test, one).says),
    ).toBe(false);
    expect(now.fail.bad.failed).toBe(0);
    expect(before.fail.bad.failed).toBe(0);
    const share = (category: Category, condition?: string) =>
      two(sure(test, category, condition).share);
    expect(
      notSaid(answer, [
        `${pair("candle", "candles")}; ${pair("cashew", "cashews")}; ${pair("pcb1", "boards")}`,
        `${told(signs("capsules", "clean", "good"))} good ones and ${told(signs("capsules", "clean", "defective"))} defective ones`,
        `it is ${told(signs("cashew", "moderate", "good"))} good cashews`,
        `The worst share is ${worst(test, "candle")} candles, ${worst(test, "capsules")} capsules, ${worst(test, "cashew")} cashews and ${worst(test, "pcb1")} boards [${inEach((one) => worst(calibration, one))}]`,
        `That leaves ${counts(test, "candle").length} for candles, ${counts(test, "capsules").length} for capsules, ${counts(test, "cashew").length} for cashews and ${counts(test, "pcb1").length} for boards [${inEach((one) => counts(calibration, one).length)}]`,
        `over the bar are ${inEach((one) => bar(test, one).over)} of them [${inEach((one) => bar(calibration, one).over)}]`,
        `on ${now.fail.good.failed} good ones and no defective one [${before.fail.good.failed} and none]`,
        `${now.mild} defective candles with a verdict are passed in mildly dim light [${before.mild}], and all ${now.boards} boards in moderately dim light [${before.boards}]`,
        `${now.jpeg} good candles with a verdict are failed [${before.jpeg}], and under moderate noise ${now.noise} good capsules [${before.noise}]`,
        `${share("candle")} for candles, where ${right(test, "candle")} looks are right [${two(sure(calibration, "candle").share)}], ${share("cashew")} for cashews, ${right(test, "cashew")} [${two(sure(calibration, "cashew").share)}], and ${share("capsules")} for capsules, ${right(test, "capsules")} [${two(sure(calibration, "capsules").share)}, ${right(calibration, "capsules")}]`,
        `For boards it is ${share("pcb1")}, ${right(test, "pcb1")} [${two(sure(calibration, "pcb1").share)}, ${right(calibration, "pcb1")}]`,
        `candles under moderate compression, ${share("candle", "jpeg-moderate")}, ${right(test, "candle", "jpeg-moderate")} [${two(sure(calibration, "candle", "jpeg-moderate").share)}, ${right(calibration, "candle", "jpeg-moderate")}]`,
        `moderate glare (${share("cashew", "dim-mild")}, ${share("cashew", "motion-moderate")}, ${share("cashew", "defocus-moderate")} and ${must(sure(test, "cashew", "glare-moderate").share).toFixed(3)})`,
        `boards in mild glare, ${share("pcb1", "glare-mild")}, ${right(test, "pcb1", "glare-mild")}`,
        `capsules in ${under(test, "capsules").length - 1} of the ${claimed(test, "capsules")} conditions in which any look claims 1.5 [in all ${claimed(calibration, "capsules")}]`,
        `${silent("candle")} of 400 candles, ${silent("capsules")} of 1,855 capsules, ${silent("cashew")} of 100 cashews, and ${silent("pcb1")} of 100 boards`,
        `${strange(test, "cashew", "bad")} looks at defective ones are thrown out [${strange(calibration, "cashew", "bad")}], and ${strange(test, "cashew", "good")} at good ones [${strange(calibration, "cashew", "good")}]`,
        `${strange(test, "pcb1", "bad")} looks at defective ones [${strange(calibration, "pcb1", "bad")}], and ${strange(test, "pcb1", "good")} at good ones`,
        `${two(nothing("candle")[0]?.auroc)} for candles and ${two(ofCapsules.auroc)} for capsules, ${nothing(
          "cashew",
        )
          .map(({ auroc }) => two(auroc))
          .join(
            " and ",
          )} for cashews and ${two(nothing("pcb1")[0]?.auroc)} for boards`,
        `${two(ofCapsules.auroc)} [${ofCapsules.between.map(two).join(", ")}]`,
        `${inTurn(sizes("candle"))} candles, ${inTurn(sizes("cashew"))} cashews and ${inTurn(sizes("pcb1"))} boards`,
      ]),
    ).toEqual([]);
    expect(Math.min(...ofCapsules.between)).toBeGreaterThan(0.5);
  });

  it("the answer says why no category may say PASS, and what stands beside each figure", () => {
    const bad = (category: Category, condition = "clean") =>
      passedOf(wordsOf(test, category, CAMERA, condition).bad);
    const whole = (report: Told, category: Category) =>
      two(report.verdicts[category]?.wholePictures[0]?.value);
    const background = (category: Category) =>
      two(
        came(category)[
          "the AUROC of whole pictures beside the background's figure"
        ].background,
      );
    const before = must(
      wholeTable(calibration).find(([name]) => name?.startsWith("the backgr")),
    );
    const pair = (category: Category) =>
      `${whole(calibration, category)} and ${before[1 + CATEGORIES.indexOf(category)]}`;
    const chance = (category: Category) => {
      const { hits } = pointing(category, "clean") as unknown as {
        readonly hits: Readonly<Record<string, number>>;
      };
      return must(
        hits[
          category === "capsules"
            ? "by chance, the backbone"
            : "by chance, light"
        ],
      ).toFixed(1);
    };
    expect(
      notSaid(answer, [
        `On clean belts at 30 frames a second ${bad("candle")} candles, ${bad("cashew")} cashews, ${bad("capsules")} capsules and ${bad("pcb1")} boards were`,
        `On test the AUROC is ${whole(test, "candle")} for candles, ${whole(test, "capsules")} for capsules and ${whole(test, "cashew")} for cashews, under the background's own ${background("candle")}, ${background("capsules")} and ${background("cashew")}, and for boards ${whole(test, "pcb1")}, above the background's ${background("pcb1")}`,
        `candles stood above it, ${pair("candle")}, and the three others under it, ${pair("capsules")}, ${pair("cashew")}, ${pair("pcb1")}`,
        `would hit ${chance("candle")} candles, ${chance("capsules")} capsules, ${chance("cashew")} cashews and ${chance("pcb1")} boards of 50`,
      ]),
    ).toEqual([]);
    expect(
      (CATEGORIES as readonly Category[]).map(
        (one) => whole(test, one) > background(one),
      ),
    ).toEqual([false, false, false, true]);
  });

  it("the plan has the counts that its decisions and its notes rest on", () => {
    const withWord = (
      category: Category,
      line: string,
      condition = "clean",
    ) => {
      const { good, bad } = wordsOf(test, category, line, condition);
      return good.passed + good.failed + bad.passed + bad.failed;
    };
    const atMost = (report: Told, condition: string) =>
      (CATEGORIES as readonly Category[])
        .map((one) => {
          const { good, bad } = wordsOf(report, one, CAMERA, condition);
          return Math.min(
            100,
            good.passed + good.failed + bad.passed + bad.failed,
          );
        })
        .reduce((sum, one) => sum + one, 0);
    const asks = (gate: string, condition: string) =>
      readJson<{
        readonly gates: readonly {
          readonly gate: string;
          readonly condition: string;
          readonly over: number;
          readonly atLeast?: number;
        }[];
      }>("evals/src/harness/thresholds.json").gates.find(
        (one) => one.gate === gate && one.condition === condition,
      );
    expect(atMost(test, "clean") / 400).toBeLessThan(
      must(asks("coverage, clean", "clean")?.atLeast),
    );
    expect(atMost(test, "motion-moderate") / 400).toBeLessThan(
      must(asks("coverage, moderate", "motion-moderate")?.atLeast),
    );
    for (const report of [test, calibration]) {
      expect(atMost(report, "clean")).toBeLessThan(
        must(asks("time to verdict", "clean")?.over),
      );
    }
    const missed = Object.values(test.verdicts)
      .flatMap(({ words }) => words)
      .filter(({ line }) => line === CAMERA)
      .map(({ condition }) => condition)
      .filter(
        (condition) =>
          /-(mild|moderate)$/.test(condition) &&
          atMost(test, condition) < (condition.endsWith("mild") ? 300 : 200),
      );
    expect([...new Set(missed)]).toEqual(["motion-moderate"]);
    const wrong = SUMS.map(({ name }) => {
      const { good, bad } = wordsOf(test, "cashew", name);
      return wrongOfTen(bad.passed / 50, good.failed / 50);
    });
    const dim = (category: Category) =>
      ["clean", "dim-mild", "dim-moderate"].map((condition) =>
        passedOf(wordsOf(test, category, CAMERA, condition).bad),
      );
    const bent = must(
      test.verdicts["candle"]?.bent.find(({ line }) => line === CAMERA),
    );
    const within = must(pointing("capsules", LEVELS).within);
    const { hits } = pointing("candle", "clean");
    const [first = "", second = ""] = SUMS.map(({ name }) =>
      (1855 - withWord("capsules", name)).toLocaleString("en"),
    );
    const [clean, mild, moderate] = dim("candle");
    expect(
      notSaid(plan, [
        `${withWord("cashew", CAMERA)} of 100 cashews and ${withWord("pcb1", CAMERA)} of 100 boards have one, so at most ${atMost(test, "clean")} of 400 pictures are covered [${atMost(calibration, "clean")} on calibration]`,
        `Under moderate motion it is at most ${atMost(test, "motion-moderate")} of 400 [${atMost(calibration, "motion-moderate")}]`,
        `by the folds ${atMost(calibration, "clean")} and ${atMost(calibration, "motion-moderate")};`,
        `on test it was ${failedOf(bent.good)} with a verdict`,
        `${first} and ${second} of 1,855 capsules get no verdict on clean belts`,
        `would give ${inTurn(wrong.map(({ mean }) => mean.toFixed(1)))} wrong verdicts on average`,
        `with a chance of ${inTurn(wrong.map(({ overTwo }) => overTwo.toFixed(2)))}`,
        `${must(within.backbone).toFixed(3)} against ${must(within.light).toFixed(3)}, ${shown(within)}`,
        `${hits.backbone} hits of 50 against ${hits.light}, ${shown(hits)}`,
        `${wordsOf(test, "capsules", CAMERA).bad.failed} of 51 are failed at 30 frames a second`,
        `${clean} defective candles with a verdict are passed on clean belts, ${mild} in mildly and ${moderate} in moderately dim light, cashews ${inTurn(dim("cashew"))}, boards ${inTurn(dim("pcb1"))}`,
        `of 100 boards ${inTurn(["clean", "dim-mild", "dim-moderate"].map((condition) => withWord("pcb1", CAMERA, condition)))} get a verdict`,
      ]),
    ).toEqual([]);
    for (const { name } of SUMS.slice(0, 2)) {
      const { passed, failed } = wordsOf(test, "capsules", name).bad;
      expect(passed + failed, name).toBe(0);
    }
  });

  it("good parts failed, and what a phone leaves without a verdict, stand in each place that says so", () => {
    const good = (report: Told, category: Category, line = CAMERA) =>
      wordsOf(report, category, line).good;
    const failed = (category: Category) => failedOf(good(test, category));
    const silent = (category: Category, line: string) => {
      const found = wordsOf(test, category, line);
      return (found.good.held + found.bad.held).toLocaleString("en");
    };
    const [phone = "", slower = ""] = SUMS.map(({ name }) => name);
    const boards = `${silent("pcb1", phone)} and ${silent("pcb1", slower)} of 100`;
    for (const line of [phone, slower]) {
      const { passed, failed: bad, held } = good(test, "pcb1", line);
      expect([passed, passed + bad + held], line).toEqual([1, 52]);
    }
    const paragraph = (name: string) =>
      answer.split("\n").find((line) => line.startsWith(`- **${name}: `));
    expect(paragraph("Candles")).toContain(
      `Of the good ones with a verdict ${failed("candle")} are failed on clean belts at 30 frames a second`,
    );
    expect(paragraph("Cashews")).toContain(
      `Of the good ones with a verdict ${failed("cashew")} are failed on clean belts at 30 frames a second`,
    );
    expect(paragraph("Capsules")).toContain(
      `are passed and ${failed("capsules")} good ones are failed`,
    );
    expect(paragraph("Boards")).toContain(
      `and ${failed("pcb1")} good ones with a verdict`,
    );
    expect(
      notSaid(readme, [
        `${failed("candle").replace(" of ", " of the ")} good candles that got a verdict, ${failed("capsules")} capsules, ${failed("cashew")} cashews and ${failed("pcb1")} boards`,
        `${silent("capsules", phone)} of 1,855 capsules and ${silent("pcb1", phone)} of 100 boards then get no verdict, and of the others ${silent("candle", phone)} of 400 candles and ${silent("cashew", phone)} of 100 cashews`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(plan, [
        `${boards} get no verdict, and 1 of 52 good ones is passed at each`,
        `1 of 52 good boards is passed at each of the two paces, and ${boards} boards get no verdict`,
        `the folds have ${hitsAtGate(calibration, "cashew")} and meet it`,
        `the folds ${inTurn([failedOf(good(calibration, "candle")), "1,147", failedOf(good(calibration, "cashew")), failedOf(good(calibration, "pcb1"))]).replace("1,147", `${good(calibration, "capsules").failed} of 1,147`)}`,
        `by the folds at ${two(Object.values(must(calibration.figures["cashew"]).withoutADefect)[0]?.auroc)}`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(evidence, [
        "it passes 1 of 52 good boards at each of the two paces",
        `${boards} boards get no verdict`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(answer, [
        `at 173 ms ${silent("capsules", phone)} of 1,855 and ${silent("pcb1", phone)} of 100 get no verdict on clean belts`,
        `where the folds have ${hitsAtGate(calibration, "cashew")}`,
      ]),
    ).toEqual([]);
    expect(
      notSaid(harness, [
        `in ${ownHits("candle")} of 50 pictures of candles, ${ownHits("cashew")} of cashews and ${ownHits("pcb1")} of boards, whatever the word`,
      ]),
    ).toEqual([]);
  });

  it("the limits of the count are counted", () => {
    const sides = entriesOf("calibration")
      .filter(({ label }) => label === "anomaly")
      .flatMap((entry) => {
        const taken = truthOf({ entry, condition: { kind: "clean" } });
        return entry.parts.flatMap(([x, y, w, h], part) =>
          entry.defective[part]
            ? [
                {
                  taken: groupOf(must(leastOf(must(taken.defectInPart[part])))),
                  all: entry.defects
                    .filter(([a, b, c, d]) => {
                      const [u, v] = [a + c / 2 - x, b + d / 2 - y];
                      return u >= 0 && u <= w && v >= 0 && v <= h;
                    })
                    .map(([, , c, d]) => groupOf(Math.min(c / w, d / h))),
                },
              ]
            : [],
        );
      });
    const several = sides.filter(({ all }) => all.length > 1);
    const below = sides.filter(({ taken, all }) => taken < Math.max(...all));
    const without = (CATEGORIES as readonly Category[]).flatMap((one) =>
      Object.values(
        came(one)["the three comparisons without a defect"],
      ).flatMap((found) => (found ? [must(found.auroc)] : [])),
    );
    const least = Math.min(...without);
    expect(least).toBeGreaterThan(0.4);
    expect(without).toHaveLength(5);
    expect(
      notSaid(answer, [
        `Of calibration's ${sides.length} defective parts ${several.length} have more than one, and ${below.length} of them stand in a group below that of their widest defect`,
        `the lowest is ${two(least)}, the cashews of the rare session`,
      ]),
    ).toEqual([]);
  });

  it("what was expected stands beside what came", () => {
    const before = (category: Category) =>
      must(calibration.figures[category]).hits.own.hits;
    const frozen = must(
      runsTable().find(([name]) => name?.startsWith("the backbone as it is")),
    )
      .slice(1)
      .map((hits) => Number.parseFloat(hits));
    const within = (report: Told) =>
      (["candle", "capsules"] as const)
        .map((one) => two(gateOf(report, one, WITHIN).value))
        .join(" and ");
    expect(
      notSaid(answer, [
        `on ${ownHits("candle")} candles, ${ownHits("capsules")} capsules, ${ownHits("cashew")} cashews and ${ownHits("pcb1")} boards [${inEach(before)}]`,
        `with ${inEach((one) => hitsAtGate(test, one))} of 50 [${inEach((one) => hitsAtGate(calibration, one))}]`,
        `with ${within(test)} for candles and capsules [${within(calibration)}]`,
        `gate within the photograph: they do, with ${two(gateOf(test, "capsules", WITHIN).value)}`,
        `The same setting hits ${inTurn(frozen)} of calibration's pictures`,
        `it hits ${inEach((one) => must(pointing(one, "clean").hits.backbone))} on clean belts`,
      ]),
    ).toEqual([]);
  });

  it("the README says what test left, and no page says what it took", () => {
    const { value, low } = gateOf(test, "candle", PEAK);
    const dim = (category: Category) =>
      wordsOf(test, category, CAMERA, "dim-moderate").bad;
    const clean = (category: Category) => wordsOf(test, category, CAMERA).bad;
    const { hits } = pointing("candle", "clean");
    expect(
      notSaid(readme, [
        `in ${hitsAtGate(test, "candle")} of 50 pictures of test (${two(value)}, 95% interval from ${two(low)}; the bar is 0.30)`,
        `cashews missed that gate with ${hitsAtGate(test, "cashew")} of 50, boards with ${hitsAtGate(test, "pcb1")} and capsules with ${hitsAtGate(test, "capsules")}`,
        `${passedOf(clean("candle"), " of the ")} defective candles that got a verdict, ${passedOf(clean("cashew"))} cashews, ${passedOf(clean("capsules"))} capsules and ${passedOf(clean("pcb1"))} boards, and in moderately dim light ${passedOf(dim("candle"))} candles, ${passedOf(dim("cashew"))} cashews and all ${dim("pcb1").passed} boards`,
        `Over clean, mild and moderate belts together no difference was shown`,
        `the network points at more candles, ${hits.backbone} against ${hits.light} (+${two(hits.difference)} [+${must(hits.between).map(two).join(", +")}])`,
        `its point lies on the defect in ${ownHits("capsules")} of 50`,
      ]),
    ).toEqual([]);
    const [head = ""] = answer.split("## On calibration");
    for (const page of [readme, head, every]) {
      expect(page).not.toMatch(
        /at least as well|as good as|reliabl|without the part/,
      );
    }
  });
});
