import { describe, expect, it } from "vitest";
import { files, readJson, sha256 } from "../sequences/system.ts";
import {
  LIGHT_AGAIN,
  QUESTIONS,
  againTable,
  conditionTable,
  lightTable,
  questionTable,
  runsTable,
  secondListTable,
  settledIn,
  type Questions,
} from "./answered.ts";
import { CHOSEN_POINTER, pointerTable } from "./tables.ts";
import { everyTable, readReport } from "./report.ts";
import { RUNS, runsFrom } from "./runs.ts";
import { hitsIn, walkTable } from "./walk.ts";

const page = files.readFileSync("docs/verifier.md", "utf8");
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

describe("what is written of the light pointer", () => {
  it("the page holds its table, and the hash of the pointer that was chosen", () => {
    const rows = rowsOf(page);
    expect(
      pointerTable()
        .map((row) => row.join("|"))
        .filter((row) => !rows.includes(row)),
    ).toEqual([]);
    expect(page).toContain(sha256(files.readFileSync(CHOSEN_POINTER)));
  });

  it("the page holds the walk from the strong reading to the weak one", () => {
    const rows = rowsOf(page);
    const walk = walkTable().map((row) => row.join("|"));
    expect(walk.filter((row) => !rows.includes(row))).toEqual([]);
    expect(walk).toHaveLength(22);
  });

  it("the page holds the second list, what each fold answered and how light does beside it", () => {
    const rows = rowsOf(page);
    const tables = [
      secondListTable(),
      questionTable(),
      lightTable(),
      conditionTable(),
      againTable(),
      runsTable(),
    ];
    expect(tables.map((table) => table.length)).toEqual([
      14, 25, 9, 18, 25, 10,
    ]);
    expect(
      tables
        .flat()
        .map((row) => row.join("|"))
        .filter((row) => !rows.includes(row)),
    ).toEqual([]);
  });

  it("the page holds every table of the answer", () => {
    const rows = rowsOf(page);
    const tables = everyTable();
    expect(tables).toHaveLength(17);
    expect(
      tables
        .flat()
        .map((row) => row.join("|"))
        .filter((row) => !rows.includes(row)),
    ).toEqual([]);
  });

  it("the answer's own words hold the numbers that were counted", () => {
    const { figures, verdicts, checks } = readReport();
    const at = (category: string, line: string, level = "clean") => {
      const found = verdicts[category]?.parts[line]?.[level];
      if (!found) {
        throw new Error(`${category} was not counted`);
      }
      return found;
    };
    const words = (category: string, line: string, condition = "clean") => {
      const found = verdicts[category]?.words.find(
        (one) => one.line === line && one.condition === condition,
      );
      if (!found) {
        throw new Error(`${category} was not counted`);
      }
      return found;
    };
    const [phone, camera] = ["173 ms, one crop", "30 a second, two crops"];
    const added = (shares: readonly (readonly [number, number])[]) =>
      shares.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]).join(" of ");
    const looks = (category: string) => {
      const { byLooks } = at(category, phone);
      return [added(byLooks.slice(0, 3)), added(byLooks.slice(3))];
    };
    const said = ({ passed, failed }: { passed: number; failed: number }) =>
      passed + failed;
    const candle = words("candle", phone);
    const small = at("candle", phone).byLeast.slice(0, 2);
    const strange = (category: string) =>
      figures[category]?.strange.of as Readonly<
        Record<string, readonly [number, number]>
      >;
    const [belt = [0, 0], cloth = [0, 0]] = [
      strange("capsules")["belt alone"],
      strange("capsules")["cloth alone"],
    ];
    const [jpeg, noise, dim, darker] = [
      words("candle", camera, "jpeg-moderate").good,
      words("capsules", camera, "noise-moderate").good,
      words("candle", camera, "dim-mild").bad,
      words("pcb1", camera, "dim-moderate").bad,
    ];
    const board = words("pcb1", phone);
    const phrases = [
      `at 173 ms, ${looks("candle")[0]} were what it said; after five or more ${looks("candle")[1]}`,
      `Cashews: ${looks("cashew")[0]}, then ${looks("cashew")[1]}`,
      `${looks("capsules")[0]} and then ${looks("capsules")[1]}`,
      `of ${said(candle.bad)} defective candles that got a verdict at 173 ms, ${candle.bad.passed} were passed`,
      `of ${small.reduce((sum, [, of]) => sum + of, 0)} with a defect of at most a tenth of the part whose sum reached a side, ${small.reduce((sum, [right, of]) => sum + of - right, 0)} were called good`,
      `Of ${said(words("cashew", phone).bad)} defective cashews with a verdict ${words("cashew", phone).bad.passed} were passed`,
      `fails only ${words("pcb1", camera).bad.failed} of 49 defective boards at 30 frames a second`,
      `At 173 ms ${said(board.bad) + said(board.good)} of 100 boards get a verdict at all`,
      `right in ${figures["pcb1"]?.sure["clean"]?.share?.toFixed(2)}, where 0.82 was asked for`,
      `it fails ${words("capsules", phone).good.failed} good capsules and no defective one`,
      `of its ${figures["capsules"]?.sure["clean"]?.sure} looks that claim 1.5 on clean belts none is right`,
      `${dim.passed} of ${said(dim)} candles with a verdict under mild and all ${said(darker)} boards`,
      `${jpeg.failed} of ${said(jpeg)} good candles with a verdict are failed`,
      `${noise.failed} of ${said(noise)} good capsules`,
      `in ${(belt[1] + cloth[1] - belt[0] - cloth[0]).toLocaleString("en")} of ${(belt[1] + cloth[1]).toLocaleString("en")} tries`,
      `over the bar of 0.10 in ${verdicts["candle"]?.bar.over} of them`,
      `${["candle", "capsules", "cashew"].map((category) => checks.masks[category]?.mask).join(", ")} and ${checks.masks["pcb1"]?.mask} of 50`,
    ];
    expect(phrases.filter((phrase) => !page.includes(phrase))).toEqual([]);
    expect(words("capsules", phone).bad.failed).toBe(0);
    expect(figures["capsules"]?.sure["clean"]?.right).toBe(0);
    expect(darker.failed).toBe(0);
    const worst = Object.values(verdicts).map(({ bar }) => bar.worst?.share);
    expect(Math.min(...worst.map((share) => share ?? 0))).toBeGreaterThan(0.61);
    expect(Object.values(verdicts).some(({ bar }) => bar.says)).toBe(false);
  });

  it("the pointer has learned from the frames that the count says", () => {
    const [deep, light] = [QUESTIONS, LIGHT_AGAIN].map(
      (path) => readJson<Questions>(path).read,
    );
    const pointer =
      readJson<Record<string, { spoiled: boolean }>>(CHOSEN_POINTER);
    const settled = Object.keys(pointer).map((category) => {
      const { spoiled, runs } = settledIn(
        deep?.[category] ?? {},
        light?.[category] ?? {},
        category,
      );
      expect(pointer[category]?.spoiled, category).toBe(spoiled.light);
      return [category, runs];
    });
    expect(runsFrom()).toEqual(readJson(RUNS));
    expect(Object.fromEntries(settled)).toEqual({
      candle: "light",
      capsules: "the backbone",
      cashew: "light",
      pcb1: "light",
    });
  });

  it("the strongest step on the part's own box was chosen, the first of two as strong", () => {
    const chosen =
      readJson<Record<string, { name: string; hits: Record<string, number> }>>(
        CHOSEN_POINTER,
      );
    for (const category of ["candle", "capsules", "cashew", "pcb1"]) {
      const { name, hits } = chosen[category] ?? { name: "", hits: {} };
      for (const [step, count] of Object.entries(hits)) {
        expect(hitsIn(step, category), step).toBe(count);
      }
      const most = Math.max(...Object.values(hits));
      expect(Object.keys(hits)).toHaveLength(10);
      expect(
        Object.entries(hits).find(([, count]) => count === most)?.[0],
      ).toBe(name);
    }
  });
});
