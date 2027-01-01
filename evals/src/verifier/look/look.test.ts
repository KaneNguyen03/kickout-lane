import { describe, expect, it } from "vitest";
import { entriesOf } from "../../harness/choice.ts";
import { files, readJson } from "../../sequences/system.ts";
import {
  LIGHT_AGAIN,
  QUESTIONS,
  settledIn,
  type Questions,
} from "../answered.ts";
import { lettersOf } from "../questions.ts";
import { runOf } from "../runs.ts";
import {
  AMENDMENT,
  ENTRIES,
  HELD,
  RESULT,
  frozenFiles,
  hashesNow,
  notThePlans,
  reachedFrom,
  refusalOf,
} from "./frozen.ts";
import { NETWORKS, frozenRatio, readersOf, shapeOf } from "./readers.ts";
import { PRINTED, reportOf, type Read } from "./report.ts";

const plan = files.readFileSync("docs/plan.md", "utf8");
const amended = (hashes: Readonly<Record<string, string>>) =>
  `text\n**Amendment of some day: ${AMENDMENT}** (why).\n${Object.entries(
    hashes,
  )
    .map(([path, hash]) => `- \`${path}\` \`${hash}\``)
    .join("\n")}\n\n**Amendment of another day: other** \`z.ts\` \`9\`\n`;

describe("test stays closed", () => {
  const hashes = { "a.ts": "1", "b.json": "2" };

  it("while the plan does not name every file with its hash", () => {
    expect(refusalOf("test", hashes, amended(hashes), false)).toBeNull();
    expect(refusalOf("test", hashes, "no amendment", false)).toContain(
      "2 files are not the plan's: a.ts, b.json",
    );
    expect(
      refusalOf("test", { ...hashes, "a.ts": "3" }, amended(hashes), false),
    ).toContain("1 files are not the plan's: a.ts");
    expect(
      refusalOf("test", { ...hashes, "c.ts": "4" }, amended(hashes), false),
    ).toContain("c.ts");
    expect(
      refusalOf("test", { ...hashes, "z.ts": "9" }, amended(hashes), false),
    ).toContain("z.ts");
  });

  it("when a file is missing, when it was looked at, and for a set that is none", () => {
    const missing = { ...hashes, "gone.json": "missing" };
    expect(notThePlans(missing, amended(missing))).toEqual(["gone.json"]);
    expect(refusalOf("test", hashes, amended(hashes), true)).toContain(
      "has been looked at",
    );
    expect(refusalOf("tset", hashes, amended(hashes), false)).toContain(
      "no set tset",
    );
    expect(refusalOf("calibration", {}, "", true)).toBeNull();
  });

  it("now, but for the time between the freeze and the look", () => {
    const wasLookedAt = files.existsSync(RESULT);
    const refusal = refusalOf("test", hashesNow(), plan, wasLookedAt);
    const isOpen = plan.includes(`: ${AMENDMENT}**`) && !wasLookedAt;
    expect(refusal === null, refusal ?? "").toBe(isOpen);
  });
});

describe("what is frozen", () => {
  it("is every file that an entry point reaches, in both languages", () => {
    const texts: Readonly<Record<string, string>> = {
      "a/main.ts": 'import { b } from "../b.ts";\nexport * from "./c.ts";',
      "b.ts": 'const x = await import("./d/e.ts");\nimport y from "react";',
      "a/c.ts": 'import {\n  z,\n} from "@kickout-lane/core";',
      "d/e.ts": "",
      "core/src/index.ts": 'export * from "./crop.ts";',
      "core/src/crop.ts": "",
      "x.py":
        "import numpy as np\nfrom kickout_lane_jobs.verifier.sums import (\n    a,\n)\n",
      "jobs/src/kickout_lane_jobs/verifier/sums.py":
        "from kickout_lane_backbone.__main__ import b\n",
      "jobs/backbone/src/kickout_lane_backbone/__main__.py": "",
    };
    expect(
      reachedFrom(["a/main.ts", "x.py"], (path) => {
        const text = texts[path];
        if (text === undefined) {
          throw new Error(`no file ${path}`);
        }
        return text;
      }),
    ).toEqual(Object.keys(texts).sort());
  });

  it("holds the scorer, the machine, the crop, the statistics' readers and the results they take", () => {
    const all = frozenFiles();
    for (const path of [
      ...ENTRIES,
      ...HELD,
      "core/src/crop.ts",
      "core/src/verdict.ts",
      "evals/src/harness/score.ts",
      "evals/src/evidence/judge.ts",
      "evals/src/verifier/verdicts.ts",
      "jobs/src/kickout_lane_jobs/verifier/statistics.py",
      "jobs/backbone/src/kickout_lane_backbone/verifier.py",
    ]) {
      expect(all).toContain(path);
    }
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("what the look prints", () => {
  it("is what the rule lists, in its order, and nothing else", () => {
    const page = files.readFileSync("docs/verifier.md", "utf8");
    const [, own = ""] = page.split("### What one look at test prints\n");
    const rows = (own.split("\n#")[0] ?? "")
      .split("\n")
      .filter((line) => line.startsWith("| "))
      .slice(2)
      .map((line) => (line.split("|")[1] ?? "").replaceAll("**", "").trim());
    expect(rows).toHaveLength(PRINTED.length);
    PRINTED.forEach((name, i) => {
      expect(rows[i]?.startsWith(name), `${name}: ${rows[i] ?? ""}`).toBe(true);
    });
  });
});

describe("who reads", () => {
  it("is what runs and the other, the network as it was taken on calibration", () => {
    const [deep, light] = [QUESTIONS, LIGHT_AGAIN].map(
      (path) => readJson<Questions>(path).read,
    );
    for (const [category, network] of Object.entries(NETWORKS)) {
      const { taken } = settledIn(
        deep?.[category] ?? {},
        light?.[category] ?? {},
        category,
      );
      expect(network).toBe(`${taken.setting} ${lettersOf(taken.answers)}`);
      const readers = readersOf(category);
      const isLight = runOf(category).what === "light";
      expect(readers.runs).toBe(isLight ? readers.light : readers.network);
      expect(readers.other).toBe(isLight ? readers.network : readers.light);
      expect(shapeOf(readers.light)).toBe("plain");
      expect(network).toContain(`-${shapeOf(readers.network)} `);
      expect(frozenRatio(category).folds).toEqual([]);
    }
  });
});

describe("a look that breaks off", () => {
  const entries = entriesOf("calibration").filter(
    ({ category }) => category === "cashew",
  );
  const nothing: Read = {
    category: "cashew",
    entries,
    set: "calibration",
    rows: [],
    byWhatRuns: {},
    byTheOther: {},
    sizes: [],
  };
  const report = (read: Read) => () =>
    reportOf(read, readersOf("cashew"), frozenRatio("cashew"));

  it("gives no report at all when a verdict or a reading is missing", () => {
    expect(report(nothing)).toThrow("0 verdicts were read of 5400");
    const rows = Array.from({ length: 5400 }, () => ({
      boxes: "none",
    })) as unknown as Read["rows"];
    expect(report({ ...nothing, rows })).toThrow(
      "there is no reading of clean",
    );
  });
});
