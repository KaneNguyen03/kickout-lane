import {
  CONDITIONS,
  MEASURES,
  QUALITY_LIMITS,
  QUALITY_WORDS,
  type QualityWord,
} from "@kickout-lane/core";
import { beforeAll, describe, expect, it } from "vitest";
import { entriesOf, everyJob } from "../harness/choice.ts";
import type { Gate } from "../harness/gates.ts";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { itemMarked, shownIn } from "./behind.ts";
import { rowsOf } from "./fit.ts";
import type { Open } from "./open.ts";
import type { ConditionRow } from "./report.ts";
import { OWN } from "./rule.ts";
import { tablesOf, type Fit, type Time } from "./tables.ts";

const { gates } = readJson<{ gates: Gate[] }>(
  "evals/src/harness/thresholds.json",
);
const open = readJson<Open>("evals/src/quality/not-met.json");
const fit = readJson<Fit>("evals/results/quality/calibration.json");
const kept = readJson<{
  limits: typeof QUALITY_LIMITS;
  sequences: readonly string[];
}>("data/quality-calibration.json");
const marked = everyJob(entriesOf("calibration")).map((job, i) => ({
  shown: shownIn(job),
  marks: kept.sequences[i] ?? "",
}));

const rowsWith = (
  wanted: (condition: string) => boolean,
  marksOf: (marks: string) => string = (marks) => marks,
  without: QualityWord | null = null,
) =>
  rowsOf(
    marked
      .filter(({ shown }) => wanted(shown.condition))
      .map(({ shown, marks }) => itemMarked(shown, marksOf(marks), without)),
  );
const byCondition = (rows: readonly ConditionRow[]) =>
  [...rows].sort((a, b) => (a.condition < b.condition ? -1 : 1));
const every = () => true;
const missedBy = (rows: readonly ConditionRow[]) =>
  gates
    .filter(({ figure }) => figure === "coverage")
    .flatMap(({ gate, condition, over, atLeast = 0, atMost = 1 }) => {
      const row = rows.find((item) => item.condition === condition);
      return row &&
        row.of >= over &&
        (row.coverage ?? NaN) >= atLeast &&
        (row.coverage ?? NaN) <= atMost
        ? []
        : [`${gate}: ${condition}`];
    });
const FLOORS = gates.flatMap(({ gate, condition, figure, atLeast }) =>
  figure === "coverage" && atLeast !== undefined
    ? [`${gate}: ${condition}`]
    : [],
);
const CEILINGS = gates.flatMap(({ gate, condition, figure, atMost }) =>
  figure === "coverage" && atMost !== undefined
    ? [`${gate}: ${condition}`]
    : [],
);

describe("the frozen gate on calibration, from the marks that every frame left", () => {
  let mine: readonly ConditionRow[] = [];
  beforeAll(() => {
    mine = rowsWith(every);
  });

  it("gives the figures that are published, by the limits that are frozen", () => {
    expect(marked).toHaveLength(400 * CONDITIONS.length);
    expect(kept.limits).toEqual(QUALITY_LIMITS);
    expect(fit.limits).toEqual(QUALITY_LIMITS);
    expect(byCondition(mine)).toEqual(byCondition(fit.conditions));
  });

  it("misses the gates that the list names, and no other", () => {
    expect(missedBy(mine)).toEqual(open.nightly);
  });

  it("a gate that is always shut fails every floor, and one that is always open every ceiling", () => {
    const shut = rowsWith(every, (marks) => "B".repeat(marks.length));
    expect(missedBy(shut)).toEqual(FLOORS);
    const wide = rowsWith(every, (marks) => "A".repeat(marks.length));
    expect(missedBy(wide)).toEqual(CEILINGS);
    expect([FLOORS.length, CEILINGS.length]).toEqual([18, 7]);
  });

  it.each(QUALITY_WORDS.filter((word) => MEASURES[word] !== null))(
    'without the measure for "%s" its own severe kinds go through',
    (word) => {
      const own = OWN[word].map((kind) => `${kind}-severe`);
      const rows = rowsWith(
        (condition) => own.includes(condition),
        undefined,
        word,
      );
      expect(rows).toHaveLength(own.length);
      rows.forEach(({ condition, coverage }) => {
        expect(coverage, condition).toBeGreaterThan(0.2);
      });
    },
  );
});

describe("what is frozen and what is written", () => {
  const plan = files.readFileSync("docs/plan.md", "utf8");
  const [, own = ""] = plan.split(`\n**${open.amendment}`);
  const amendment = own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "";

  it.each([
    "core/src/quality.ts",
    "core/src/gate.ts",
    "core/src/limits.ts",
    "evals/src/quality/not-met.json",
  ])("the plan's amendment names the hash of %s", (path) => {
    expect(amendment).toContain(sha256(files.readFileSync(path)));
    expect(amendment).not.toContain(
      sha256(files.readFileSync(path, "utf8").replace("0", "1")),
    );
  });

  it("every gate on the list stands in the amendment by its name", () => {
    [...open.nightly, ...open.pullRequest].forEach((name) => {
      expect(amendment).toContain(`"${name}"`);
    });
  });

  it("the page holds every row that the figures give", () => {
    const page = files
      .readFileSync("docs/quality.md", "utf8")
      .split("\n")
      .filter((line) => line.startsWith("|"))
      .map((line) =>
        line
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())
          .join("|"),
      );
    const rows = tablesOf(
      fit,
      readJson<Time>("evals/results/quality/time.json"),
    ).flatMap((table) => table.map((row) => row.join("|")));
    expect(rows.filter((row) => !page.includes(row))).toEqual([]);
    expect(rows.length).toBeGreaterThan(70);
  });
});
