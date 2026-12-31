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
import { FROZEN, amendmentIn, hashesNow, notThePlans } from "./frozen.ts";
import { oddsOf } from "./odds.ts";
import { lineOf, nameOf, type Excused, type Open } from "./open.ts";
import type { ConditionRow } from "./report.ts";
import { OWN } from "./rule.ts";
import { ON_TEST, tablesOf, type Fit, type OnTest } from "./tables.ts";

const { gates } = readJson<{ gates: Gate[] }>(
  "evals/src/harness/thresholds.json",
);
const open = readJson<Open>("evals/src/quality/not-met.json");
const fit = readJson<Fit>("evals/results/quality/calibration.json");
const onTest = readJson<OnTest>(ON_TEST);
const kept = readJson<{
  limits: typeof QUALITY_LIMITS;
  sequences: readonly string[];
}>("data/quality-calibration.json");
const marked = everyJob(entriesOf("calibration")).map((job, i) => ({
  shown: shownIn(job),
  marks: kept.sequences[i] ?? "",
}));

const itemsWith = (
  wanted: (condition: string) => boolean,
  marksOf: (marks: string) => string = (marks) => marks,
  without: QualityWord | null = null,
) =>
  marked
    .filter(({ shown }) => wanted(shown.condition))
    .map(({ shown, marks }) => itemMarked(shown, marksOf(marks), without));
const rowsWith = (...given: Parameters<typeof itemsWith>) =>
  rowsOf(itemsWith(...given));
const byCondition = (rows: readonly ConditionRow[]) =>
  [...rows].sort((a, b) => (a.condition < b.condition ? -1 : 1));
const every = () => true;
const SHAKE = "committed, severe: shake-severe";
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

  it("the list names the gates that calibration or test misses, and no other", () => {
    expect(
      [...new Set([...missedBy(mine), ...missedBy(onTest.conditions)])].sort(),
    ).toEqual(open.nightly.map(({ name }) => name).sort());
  });

  it("no gate on the list is worse than the list allows, and a worse one is not allowed", () => {
    const beyond = (list: readonly Excused[]) =>
      list.filter(({ name, worst }) => {
        const rows = [mine, onTest.conditions].flatMap((all) =>
          all.filter(({ condition }) => name.endsWith(`: ${condition}`)),
        );
        const gate = gates.find((item) => nameOf(item) === name);
        return rows.some(
          ({ coverage }) =>
            worst !== null &&
            (gate?.atMost === undefined
              ? (coverage ?? NaN) < worst
              : (coverage ?? NaN) > worst),
        );
      });
    expect(beyond(open.nightly)).toEqual([]);
    expect(beyond([{ name: SHAKE, worst: 0.2 }])).toHaveLength(1);
  });

  it("a pull request is red when the gate holds nothing, and not at calibration's figures", () => {
    const { pullRequest } = readJson<{ pullRequest: Gate[] }>(
      "evals/src/harness/thresholds.json",
    );
    const [pool] = pullRequest.filter(({ gate }) => gate.includes("severe"));
    const severe = mine.filter(({ condition }) =>
      CEILINGS.some((name) => name.endsWith(`: ${condition}`)),
    );
    const pooled =
      severe.reduce((sum, { coverage }) => sum + (coverage ?? NaN), 0) /
      severe.length;
    const redAt = (value: number) =>
      pool &&
      lineOf(
        { ...pool, value, low: null, of: pool.over, met: value <= 0.2 },
        open.pullRequest,
      ).red;
    expect(severe).toHaveLength(7);
    expect([pooled, 1].map(redAt)).toEqual([false, true]);
  });

  it("the odds of a miss are those that the marks give, and shake's worst value is the upper end of its interval", () => {
    const odds = oddsOf(itemsWith(every), gates, open.nightly);
    expect(odds).toEqual(readJson("evals/results/quality/odds.json"));
    const worstOf = (list: readonly Excused[]) =>
      list.find(({ name }) => name === SHAKE)?.worst;
    expect(worstOf(open.nightly)).toBe(
      odds.gates.find(({ name }) => name === SHAKE)?.interval[1],
    );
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
  const amendment = amendmentIn(
    files.readFileSync("docs/plan.md", "utf8"),
    open.amendment,
  );
  const hashes = hashesNow();

  it("the plan's amendment names the hash of every frozen file", () => {
    expect(notThePlans(hashes, amendment)).toEqual([]);
  });

  it.each(FROZEN)("one changed character of %s is seen", (path) => {
    const text = files.readFileSync(path, "utf8");
    const changed = { ...hashes, [path]: sha256(`${text} `) };
    expect(notThePlans(changed, amendment)).toEqual([path]);
  });

  it("test was read once with these limits and files, all but the list as they are now", () => {
    expect(onTest.limits).toEqual(QUALITY_LIMITS);
    expect(onTest.commit).toMatch(/^b98f82e/);
    FROZEN.filter((path) => !path.endsWith("not-met.json")).forEach((path) => {
      expect(onTest.frozen[path], path).toBe(hashes[path]);
    });
    expect(onTest.conditions).toHaveLength(CONDITIONS.length);
    onTest.conditions.forEach(({ of }) => {
      expect(of).toBe(400);
    });
  });

  it("every gate on the list stands in the amendment by its name and its worst value", () => {
    [...open.nightly, ...open.pullRequest].forEach(({ name, worst }) => {
      expect(amendment).toContain(
        `"${name}" (${worst === null ? "no worst value" : `at worst ${worst}`})`,
      );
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
    const rows = tablesOf().flatMap((table) =>
      table.map((row) => row.join("|")),
    );
    expect(rows.filter((row) => !page.includes(row))).toEqual([]);
    expect(rows.length).toBeGreaterThan(70);
  });
});
