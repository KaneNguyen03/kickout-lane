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
