import { describe, expect, it } from "vitest";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { verdictsIn } from "./count.ts";
import { BENCH, type Report } from "./report.ts";
import { RIGHT } from "./scorers.ts";
import { CALIBRATION, TIME, tablesOf, type Timed } from "./tables.ts";

const report = readJson<Report>(CALIBRATION);

describe("what is written of the evidence", () => {
  it("the page holds every row that the figures give", () => {
    const page = files
      .readFileSync("docs/evidence.md", "utf8")
      .split("\n")
      .filter((line) => line.startsWith("|"))
      .map((line) =>
        line
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())
          .join("|"),
      );
    const rows = tablesOf(report).flatMap((table) =>
      table.map((row) => row.join("|")),
    );
    expect(rows.filter((row) => !page.includes(row))).toEqual([]);
    expect(rows.length).toBeGreaterThan(200);
  });

  it("PASS, FAIL and HOLD add up to all numbers in every row, and nothing is revised", () => {
    expect(report.commit).toMatch(/^[0-9a-f]{40}$/);
    for (const { where, counts, held } of report.rows) {
      const holds = Object.values(held).reduce((sum, count) => sum + count, 0);
      expect(
        counts.numbersPassed + counts.numbersFailed + holds,
        Object.values(where).join(", "),
      ).toBe(counts.numbers);
      expect(counts.revised).toBe(0);
    }
  });

  it("a scorer that says nothing gives no verdict, and one that is always right no wrong one", () => {
    const of = (scorer: string) =>
      report.rows.filter(({ where }) => where.scorer === scorer);
    expect(of("silent")).not.toHaveLength(0);
    for (const { counts } of of("silent")) {
      expect(verdictsIn(counts)).toBe(0);
    }
    for (const { counts } of of("always right")) {
      expect(counts.passedThoughBad + counts.failedThoughGood).toBe(0);
    }
  });

  it("the time was taken with the tracker and the machine that are here", () => {
    const { commit, files: timed, runners } = readJson<Timed>(TIME);
    expect(commit).toMatch(/^[0-9a-f]{40}$/);
    expect(runners).toHaveLength(8);
    expect(timed).toEqual(
      Object.fromEntries(
        ["track", "tracking", "crops", "evidence", "verdict"].map((name) => [
          `core/src/${name}.ts`,
          sha256(files.readFileSync(`core/src/${name}.ts`)),
        ]),
      ),
    );
  });

  it("the gates are read on right boxes at 30 frames a second, as the table beside them", () => {
    for (const { figure, condition, value } of report.gates) {
      if (figure === "coverage") {
        const own = report.rows.filter(
          ({ where }) =>
            where.condition === condition &&
            where.line === BENCH.name &&
            where.boxes === "true" &&
            where.scorer === RIGHT.name,
        );
        const sum = (of: "covered" | "pictures") =>
          own.reduce((total, { counts }) => total + counts[of], 0);
        expect(value, condition).toBeCloseTo(sum("covered") / sum("pictures"));
      }
    }
  });

  it("names the gates that are not met", () => {
    expect(
      report.gates.filter(({ met }) => !met).map(({ condition }) => condition),
    ).toEqual(["motion-moderate", "jpeg-severe", "shake-severe"]);
  });
});
