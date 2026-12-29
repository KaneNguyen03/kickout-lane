import { describe, expect, it } from "vitest";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { failsWholly, verdictOn, type Gate } from "./gates.ts";
import { made } from "./made.ts";
import { readmeWith, resultsPage } from "./page.ts";
import { scorerHash, type Results } from "./results.ts";

const path = "evals/src/harness/thresholds.json";
const file = readJson<{ gates: Gate[] }>(path);

describe("what is published is what was counted", () => {
  const results = readJson<Results>("evals/results/nightly.json");

  it("the results were counted against these thresholds, by this scorer", () => {
    expect(results.thresholds).toBe(sha256(files.readFileSync(path)));
    expect(results.scorer).toBe(scorerHash());
  });

  it("every made inspector fails the gate named beforehand, and the oracle none", () => {
    expect(results.inspectors.map(({ name }) => name)).toEqual(
      made.map(({ name }) => name),
    );
    for (const { name, gates } of results.inspectors) {
      const failsAt = made.find((item) => item.name === name)?.failsAt;
      expect(gates.length, name).toBe(file.gates.length);
      expect(
        failsAt ? failsWholly(gates, failsAt) : verdictOn(gates),
        name,
      ).toBe(true);
    }
  });

  it("the page and the README are made from the results", () => {
    expect(files.readFileSync("docs/evals/results.md", "utf8")).toBe(
      resultsPage(results, file.gates),
    );
    const readme = files.readFileSync("README.md", "utf8");
    expect(readmeWith(readme, results)).toBe(readme);
  });
});
