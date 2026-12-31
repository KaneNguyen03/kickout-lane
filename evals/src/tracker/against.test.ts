import { describe, expect, it } from "vitest";
import { files, readJson } from "../sequences/system.ts";
import {
  ASKED,
  mostThatCouldBeLost,
  shareWithin,
  testBeside,
} from "./against.ts";
import type { Report } from "./figures.ts";
import { CALIBRATION, TEST } from "./tables.ts";

const calibration = readJson<Report>(CALIBRATION);

const lessBy = (report: Report, by: number): Report => {
  const less = <Where, Of extends { readonly parts: number }>(
    row: Report["numbers"][number] | Report["looks"][number],
  ) => ({
    ...row,
    counts: Object.fromEntries(
      Object.entries(row.counts).map(([name, value]) => [
        name,
        name === "parts" ? value : value - by * row.counts.parts,
      ]),
    ) as unknown as Where & Of,
  });
  return {
    numbers: report.numbers.map((row) => less(row)),
    looks: report.looks.map((row) => less(row)),
  } as unknown as Report;
};

describe("what stands beside each other once test is read", () => {
  it("asks 23 rows, each of which calibration has", () => {
    const [, ...rows] = testBeside(calibration, calibration);
    expect(ASKED).toHaveLength(23);
    expect(rows).toHaveLength(23);
    expect(new Set(rows.map(([says]) => says)).size).toBe(23);
    for (const [, ours, theirs, less] of rows) {
      expect(ours).toMatch(
        /^\d\.\d{3} \((\d\.\d{3} to \d\.\d{3}|no spread)\)$/,
      );
      expect(theirs).toBe(ours);
      expect(less).toBe("0.000");
    }
  });

  it("gives test less calibration, not calibration less test", () => {
    const [, ...rows] = testBeside(calibration, lessBy(calibration, 0.1));
    expect(new Set(rows.map(([, , , less]) => less))).toEqual(
      new Set(["-0.100"]),
    );
  });

  it("says of a row in which nothing differs that it has no spread", () => {
    const row = {
      where: {},
      pictures: 100,
      pairs: 50,
      counts: { parts: 1000, kept: 1000 },
      between: { kept: [1, 1] as const },
    };
    expect(shareWithin(row, "kept")).toBe("1.000 (no spread)");
    expect(shareWithin(row, "shared")).toBe("–");
    expect(shareWithin(undefined, "kept")).toBe("–");
  });

  it("50 pairs without a loss still allow a loss in 7 pairs of 100", () => {
    expect(mostThatCouldBeLost(50)).toBeCloseTo(0.0711, 4);
    expect((1 - mostThatCouldBeLost(50)) ** 50).toBeCloseTo(0.025, 10);
  });

  it.runIf(files.existsSync(TEST))("the page holds the table", () => {
    const page = files.readFileSync("docs/tracker.md", "utf8");
    for (const [says, ...cells] of testBeside(
      calibration,
      readJson<Report>(TEST),
    )) {
      expect(page.replace(/ +/g, " ")).toContain(
        `| ${[says, ...cells].join(" | ")} |`,
      );
    }
  });
});
