import { describe, expect, it } from "vitest";
import { files, sha256 } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import { runsTable } from "./answered.ts";
import { beside, everyTableBeside, readCame, toldOfTest } from "./came.ts";
import { SUMS } from "./inspect.ts";
import { RESULT } from "./look/frozen.ts";
import { readReport, type Told } from "./report.ts";
import { CATEGORIES } from "./runs.ts";

const answer = files.readFileSync("docs/verifier.md", "utf8");
const every = files.readFileSync("docs/verifier-test.md", "utf8");
const plan = files.readFileSync("docs/plan.md", "utf8");
const readme = files.readFileSync("README.md", "utf8");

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
        `missed with ${peak("cashew")} of 50 pictures, ${gate("cashew", PEAK, " with a ")}`,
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
        `less light's is ${shown(pointing("cashew", LEVELS).hits)}`,
        `no difference was shown: ${shown(pointing("pcb1", LEVELS).hits)}`,
        `no difference was shown (${shown(pointing("candle", LEVELS).hits)})`,
        `${must(within.backbone).toFixed(3)} against ${must(within.light).toFixed(3)} over the three kinds of belt, ${shown(within)}`,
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
        `a low end above ${two(before.lowEndAbove)}, which ${hitsAtGate(calibration, "cashew")} of 50 would have met`,
        `fails that part as well; the low end has to lie above ${two(before.lowEndAbove)}`,
        `is ranked above; the low end has to lie above ${two(gateOf(test, "candle", WITHIN).lowEndAbove)}`,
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
    const worst = (report: Told, category: Category) => {
      const { passed, said } = must(bar(report, category).worst);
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
    const under = (category: Category) =>
      Object.entries(must(test.figures[category]).sure)
        .filter(([, { share }]) => share !== null && share < 0.82)
        .map(([condition]) => condition);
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
    expect([under("candle"), under("cashew"), under("pcb1")]).toEqual([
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
        `${worst(test, "candle")} candles, ${worst(test, "capsules")} capsule, ${worst(test, "cashew")} cashews and ${worst(test, "pcb1")} boards [${inEach((one) => worst(calibration, one))}]`,
        `${bar(test, "candle").over} counts for candles, ${bar(test, "capsules").over} for capsules, ${bar(test, "cashew").over} for cashews and ${bar(test, "pcb1").over} for boards [${inEach((one) => bar(calibration, one).over)}]`,
        `on ${now.fail.good.failed} good ones and no defective one [${before.fail.good.failed} and none]`,
        `${now.mild} defective candles with a verdict are passed in mildly dim light [${before.mild}], and all ${now.boards} boards in moderately dim light [${before.boards}]`,
        `${now.jpeg} good candles with a verdict are failed [${before.jpeg}], and under moderate noise ${now.noise} good capsules [${before.noise}]`,
        `${share("candle")} for candles [${two(sure(calibration, "candle").share)}], ${share("cashew")} for cashews [${two(sure(calibration, "cashew").share)}] and ${share("capsules")} for capsules, where ${sure(test, "capsules").sure} looks claim it [${two(sure(calibration, "capsules").share)} of ${sure(calibration, "capsules").sure}]`,
        `For boards it is ${share("pcb1")}, where ${sure(test, "pcb1").sure} looks claim it [${two(sure(calibration, "pcb1").share)} of ${sure(calibration, "pcb1").sure}]`,
        `moderate compression (${share("candle", "jpeg-moderate")})`,
        `moderate glare (${share("cashew", "dim-mild")}, ${share("cashew", "motion-moderate")}, ${share("cashew", "defocus-moderate")} and ${must(sure(test, "cashew", "glare-moderate").share).toFixed(3)})`,
        `mild glare (${share("pcb1", "glare-mild")})`,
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
    expect(
      notSaid(readme, [
        `in ${hitsAtGate(test, "candle")} of 50 pictures of test (${two(value)}, 95% interval from ${two(low)}; the bar is 0.30)`,
        `cashews missed that gate with ${hitsAtGate(test, "cashew")} of 50, boards with ${hitsAtGate(test, "pcb1")} and capsules with ${hitsAtGate(test, "capsules")}`,
        `all ${dim("pcb1").passed} defective boards that got a verdict were passed, ${passedOf(dim("cashew"))} cashews and ${passedOf(dim("candle"))} candles`,
        `its point lies on the defect in ${ownHits("capsules")} of 50`,
      ]),
    ).toEqual([]);
    const [head = ""] = answer.split("## On calibration");
    for (const page of [readme, head, every]) {
      expect(page).not.toMatch(/at least as well|as good as|reliabl/);
    }
  });
});
