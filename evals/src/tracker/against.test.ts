import { describe, expect, it } from "vitest";
import { files, readJson } from "../sequences/system.ts";
import {
  ALSO_ASKED,
  ASKED,
  alsoBeside,
  beyondWhich,
  mostThatCouldBeLost,
  shareWithin,
  testBeside,
} from "./against.ts";
import type { Report } from "./figures.ts";
import { hashesNow } from "./frozen.ts";
import { CALIBRATION, TEST, reportTables } from "./tables.ts";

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

const rowsOnPage = (path: string) =>
  files
    .readFileSync(path, "utf8")
    .split("\n")
    .map((line) => line.replace(/ +/g, " "));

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

  it("calls two rows different beyond three standard errors of the two printed intervals", () => {
    expect(beyondWhich([0.8, 0.9], [0.7, 0.8])).toBe(0.109);
    expect(beyondWhich([0.8, 0.84], [0.7, 0.73])).toBe(0.038);
    expect(3 / (2 * 1.96)).toBeCloseTo(0.77, 2);
    expect(beyondWhich([0.8, 0.9], [1, 1])).toBeNull();
    expect(beyondWhich([0.8, 0.9], undefined)).toBeNull();
    const wordsBy = (by: number) => {
      const [, ...rows] = testBeside(calibration, lessBy(calibration, by));
      return rows.map(([, ours, , , , word]) => [
        ours?.endsWith("(no spread)"),
        word,
      ]);
    };
    for (const [by, word] of [
      [0.5, "different"],
      [-0.5, "different"],
      [0.001, "agree within their spread"],
    ] as const) {
      const words = wordsBy(by);
      expect(words.filter(([bare]) => bare).length).toBeGreaterThan(4);
      for (const [bare, said] of words) {
        expect(said).toBe(bare ? "only reported" : word);
      }
    }
  });

  it("tells every other number of answers 1 to 4, and asks of both sets whom a phone does not inspect", () => {
    const [, ...rows] = alsoBeside(calibration, calibration);
    expect(rows).toHaveLength(ALSO_ASKED.length);
    expect(new Set(rows.map(([says]) => says)).size).toBe(rows.length);
    for (const [, ours = "–", theirs] of rows) {
      expect(ours).not.toMatch(/–|NaN|Infinity/);
      expect(theirs).toBe(ours);
    }
    const told = rows.map(([says = ""]) => says);
    for (const sum of ["173 ms", "223 ms"]) {
      expect(
        told.filter(
          (says) =>
            /^(1\. Kept|2\. Capsules|3\. Candles that share)/.test(says) &&
            says.includes(`, ${sum}, `),
        ),
      ).toHaveLength(9);
    }
    expect(
      told.filter((says) => says.includes("the true numbers")),
    ).toHaveLength(2);
    const inspected = (report: Report) =>
      alsoBeside(calibration, report).find(([says]) =>
        says?.includes("does not inspect"),
      );
    expect(inspected(calibration)?.slice(1)).toEqual(["capsules", "capsules"]);
    expect(inspected(lessBy(calibration, 0.4))?.slice(1)).toEqual([
      "capsules",
      "candle, capsules",
    ]);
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
});

describe.runIf(files.existsSync(TEST))("the report of test", () => {
  const test = files.existsSync(TEST)
    ? readJson<
        Report & {
          readonly set: string;
          readonly commit: string;
          readonly frozen: Readonly<Record<string, string>>;
        }
      >(TEST)
    : null;

  it("is of test, names its commit and was made with the frozen files", () => {
    expect(test?.set).toBe("test");
    expect(test?.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(test?.frozen).toEqual(hashesNow());
  });

  it("leaves no row empty, and the pages hold them all", () => {
    const beside = test
      ? [testBeside(calibration, test), alsoBeside(calibration, test)]
      : [];
    const missing = (
      path: string,
      tables: readonly (typeof beside)[number][],
    ) => {
      const page = rowsOnPage(path);
      return tables
        .flat()
        .map((row) => `| ${row.join(" | ")} |`)
        .filter((row) => !page.includes(row));
    };
    expect(beside.flat(2).filter((cell) => /–|NaN/.test(cell))).toEqual([]);
    expect(missing("docs/tracker.md", beside)).toEqual([]);
    expect(
      missing("docs/tracker-test.md", test ? reportTables(test) : []),
    ).toEqual([]);
  });
});
