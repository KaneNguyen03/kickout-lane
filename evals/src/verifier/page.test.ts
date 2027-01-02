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
import { SUMS } from "./inspect.ts";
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
      14, 25, 9, 18, 25, 15,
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
    expect(tables).toHaveLength(19);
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
      shares.reduce<readonly [number, number]>(
        ([a, b], [c, d]) => [a + c, b + d],
        [0, 0],
      );
    const of = (shares: readonly (readonly [number, number])[]) =>
      added(shares).join(" of ");
    const { byLooks, byLeast, calledBad, calledGood } = at("candle", phone);
    const said = ({ passed, failed }: { passed: number; failed: number }) =>
      passed + failed;
    const candle = words("candle", phone);
    const [smallRight, small] = added(byLeast.slice(0, 2));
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
    const signs = (category: string, side: "good" | "defective") => {
      const found = figures[category]?.signs["clean"]?.[side];
      return [found?.right[0], found?.right.at(-1), found?.parts] as const;
    };
    const signed = (category: string, good: string) => {
      const [a, b, all] = signs(category, "good");
      const [c, d, every] = signs(category, "defective");
      return `${a} and ${b} of ${all} good ${good} and ${c} and ${d} of ${every} defective ones`;
    };
    const inEvery = (category: string) =>
      of(figures[category]?.wrongInAll ?? []);
    const turns = checks.turnsOfBoards;
    const [wrong = 0, dimBoards = 0] = turns["dim-moderate"] ?? [];
    const elsewhere = added(
      Object.entries(turns).flatMap(([name, share]) =>
        name === "dim-moderate" ? [] : [share],
      ),
    );
    const over = (category: string) => verdicts[category]?.bar.over;
    const failedAt = (side: "good" | "bad") =>
      SUMS.map(({ name }) => words("capsules", name)[side].failed);
    const thrown = (side: "good" | "bad") =>
      figures["cashew"]?.strange[side]["clean"] ?? ([0, 0] as const);
    const both = added([thrown("good"), thrown("bad")]);
    const phrases = [
      `${signed("candle", "candles")}; ${signed("cashew", "cashews")}; ${signed("pcb1", "boards")}`,
      `Of the capsules it is ${[...signs("capsules", "good")]
        .map((count) => (count ?? 0).toLocaleString("en"))
        .join(" and ")
        .replace(
          / and (?=[^ ]+$)/,
          " of ",
        )} good ones and ${signs("capsules", "defective").slice(0, 2).join(" and ")} of 46 defective ones`,
      `${(["90", "180"] as const).map((turn) => (figures["capsules"]?.turned?.[turn]?.goodCalledBad[0] ?? 0).toLocaleString("en")).join(" and ")} of 1,728 good ones where ${figures["capsules"]?.hits.own.goodCalledBad[0]} are upright`,
      `${inEvery("candle")} candles, ${inEvery("capsules")} capsules, ${inEvery("cashew")} cashews and ${inEvery("pcb1")} boards are called good in every look`,
      `${of(byLooks.slice(0, 3))} candles right after at most four looks and ${of(byLooks.slice(3))} after five or more`,
      `of ${said(candle.bad)} defective candles that got a verdict at 173 ms, ${candle.bad.passed} were passed`,
      `of ${small} with a defect of at most a tenth of the part whose sum reached a side, ${small - smallRight} were called good`,
      `Of ${said(words("cashew", phone).bad)} defective cashews with a verdict ${words("cashew", phone).bad.passed} were passed`,
      `fails only ${words("pcb1", camera).bad.failed} of 49 defective boards at 30 frames a second`,
      `At 173 ms ${said(board.bad) + said(board.good)} of 100 boards get a verdict at all`,
      `is right in ${figures["pcb1"]?.sure["clean"]?.share?.toFixed(2)} where it claims 1.5`,
      `it fails ${words("capsules", phone).good.failed} good capsules and no defective one`,
      `of its ${figures["capsules"]?.sure["clean"]?.sure} looks in the defective pictures that claim 1.5 on clean belts none is right`,
      `are ${over("candle")} counts for candles, ${over("capsules")} for capsules, ${over("cashew")} for cashews and ${over("pcb1")} for boards`,
      `${dim.passed} of ${said(dim)} candles with a verdict under mild and all ${said(darker)} boards`,
      `${jpeg.failed} of ${said(jpeg)} good candles with a verdict are failed`,
      `${noise.failed} of ${said(noise)} good capsules`,
      `in ${(belt[1] + cloth[1] - belt[0] - cloth[0]).toLocaleString("en")} of ${(belt[1] + cloth[1]).toLocaleString("en")} tries`,
      `${wrong} of the ${dimBoards} looks in moderately dim light and in none of the ${elsewhere[1].toLocaleString("en")} others`,
      `${thrown("bad").join(" of ")} looks at defective ones are thrown out on clean belts, and ${thrown("good").join(" of ")} at good ones`,
      `${both.join(" of ")} looks against 0.005`,
      `it falls on ${failedAt("good").slice(0, 2).join(", ")} and ${failedAt("good")[2]} good capsules at the three sums, and on ${failedAt("bad").slice(0, 2).join(", ")} and ${failedAt("bad")[2]} defective ones`,
      `of those called good ${calledGood.join(" of ")} are, where ${calledGood[0] + calledBad[1] - calledBad[0]} of the ${calledGood[1] + calledBad[1]} that reached a side are good`,
      `1,837 capsules on the belts at 173 ms ${(words("capsules", phone).held["not enough looks"] ?? 0).toLocaleString("en")} are held`,
      `${["candle", "capsules", "cashew"].map((category) => checks.masks[category]?.mask).join(", ")} and ${checks.masks["pcb1"]?.mask} of 50`,
    ];
    expect(phrases.filter((phrase) => !page.includes(phrase))).toEqual([]);
    expect(elsewhere[0]).toBe(0);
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
