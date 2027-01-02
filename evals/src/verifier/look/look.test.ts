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
  AGAIN,
  AMENDMENT,
  ENTRIES,
  HELD,
  RESULT,
  amendmentIn,
  frozenFiles,
  hashesNow,
  heldForGood,
  notThePlans,
  reachedFrom,
  refusalOf,
  type Asks,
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
  const asked = (
    own: Readonly<Record<string, string>>,
    text: string,
    { set = "test", wasLookedAt = false, asks = "to read" as Asks } = {},
  ) => refusalOf(set, own, text, wasLookedAt, asks);

  it("while the plan does not name every file with its hash", () => {
    expect(asked(hashes, amended(hashes))).toBeNull();
    expect(asked(hashes, "no amendment")).toContain(
      "2 files are not the plan's: a.ts, b.json",
    );
    expect(asked({ ...hashes, "a.ts": "3" }, amended(hashes))).toContain(
      "1 files are not the plan's: a.ts",
    );
    expect(asked({ ...hashes, "c.ts": "4" }, amended(hashes))).toContain(
      "c.ts",
    );
    expect(asked({ ...hashes, "z.ts": "9" }, amended(hashes))).toContain(
      "z.ts",
    );
  });

  it("when a file is missing, when it was looked at, and for a set that is none", () => {
    const missing = { ...hashes, "gone.json": "missing" };
    expect(notThePlans(missing, amended(missing))).toEqual(["gone.json"]);
    expect(asked(hashes, amended(hashes), { wasLookedAt: true })).toContain(
      "has been looked at",
    );
    expect(asked(hashes, amended(hashes), { set: "tset" })).toContain(
      "no set tset",
    );
    expect(asked({}, "", { set: "calibration", wasLookedAt: true })).toBeNull();
  });

  it("to a second count, until an amendment of its own names what was mended", () => {
    const mended = { ...hashes, "a.ts": "7" };
    const again = `${amended(hashes)}\n**Amendment of a later day: ${AGAIN}** (why).\n- \`a.ts\` \`7\`, before it \`1\`\n`;
    const late = { wasLookedAt: true, asks: "to count" as Asks };
    expect(asked(hashes, amended(hashes), late)).toContain(
      `the plan has no amendment "${AGAIN}"`,
    );
    expect(asked(mended, again, late)).toBeNull();
    expect(asked({ ...mended, "b.json": "8" }, again, late)).toContain(
      "b.json",
    );
    expect(asked(mended, again, { asks: "to count" })).toBeNull();
    expect(asked(mended, again)).toContain("a.ts");
    expect(asked(mended, again, { wasLookedAt: true })).toContain(
      "has been looked at",
    );
  });

  it("now, but for the time between the freeze and the look", () => {
    const wasLookedAt = files.existsSync(RESULT);
    const refusal = asked(hashesNow(), plan, { wasLookedAt });
    const isOpen = plan.includes(`: ${AMENDMENT}**`) && !wasLookedAt;
    expect(refusal === null, refusal ?? "").toBe(isOpen);
  });

  it("and entry 13's own files stay as the plan names them, after the look too", () => {
    const own = heldForGood();
    for (const path of [
      "core/src/crop.ts",
      "data/light-pointer.json",
      "data/network-capsules.json",
      "evals/results/verifier/learned.json",
      "evals/src/verifier/hits.ts",
      "jobs/src/kickout_lane_jobs/verifier/second.py",
      "jobs/backbone/src/kickout_lane_backbone/verifier.py",
    ]) {
      expect(own).toContain(path);
    }
    for (const path of ["core/src/index.ts", "uv.lock", "package-lock.json"]) {
      expect(own).not.toContain(path);
    }
    const named = `${amendmentIn(plan)}\n${amendmentIn(plan, AGAIN)}`;
    expect(
      plan.includes(`: ${AMENDMENT}**`)
        ? notThePlans(hashesNow(own), named)
        : [],
    ).toEqual([]);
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
      "jobs/src/kickout_lane_jobs/__init__.py": "",
      "jobs/src/kickout_lane_jobs/verifier/__init__.py": "",
    };
    expect(
      reachedFrom(
        ["a/main.ts", "x.py"],
        (path) => {
          const text = texts[path];
          if (text === undefined) {
            throw new Error(`no file ${path}`);
          }
          return text;
        },
        (path) => path in texts,
      ),
    ).toEqual(Object.keys(texts).sort());
  });

  it("stops at an import that it cannot follow", () => {
    const from = (path: string, text: string) => () =>
      reachedFrom(
        [path],
        (asked) => (asked === path ? text : ""),
        () => false,
      );
    for (const text of [
      "from . import crops",
      "from .sums import a",
      "import numpy, kickout_lane_jobs.verifier.sums",
      "import importlib",
      'a = __import__("b")',
    ]) {
      expect(from("x.py", text), text).toThrow("not followed");
    }
    expect(from("x.py", "import json, sys")).not.toThrow();
    expect(from("x.ts", "await import(name);")).toThrow("not written out");
    expect(from("x.ts", 'await import("./y.ts");')).not.toThrow();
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
      "jobs/src/kickout_lane_jobs/__init__.py",
      "jobs/src/kickout_lane_jobs/verifier/__init__.py",
      ".python-version",
      "core/package.json",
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
