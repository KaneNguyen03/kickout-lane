import {
  MEASURES,
  QUALITY_WORDS,
  conditionName,
  type QualityWord,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { jobsOf } from "../harness/choice.ts";
import type { Gate } from "../harness/gates.ts";
import { files, readJson, runNode, writeJson } from "../sequences/system.ts";
import type { Marked } from "./behind.ts";
import { gatesBehind, readingsBehind } from "./gates.ts";
import { nameOf } from "./open.ts";

const LETTERS = "data/quality-pull-request.json";
const FOLDER = "data/extracted/evals";
const POOL = "committed, severe: every severe but drops";
const looks = readJson<Marked[]>(LETTERS);
const { pullRequest } = readJson<{ pullRequest: Gate[] }>(
  "evals/src/harness/thresholds.json",
);
const severe = jobsOf("pull-request").filter(({ condition }) =>
  /^(?!drops).*-severe$/.test(conditionName(condition)),
);
const poolWithout = (word: QualityWord | null) =>
  gatesBehind(
    pullRequest.filter((gate) => nameOf(gate) === POOL),
    readingsBehind(severe, looks, word),
    "pullRequest",
  ).map(({ red }) => red);

describe("the pull request's gate, on the letters that its own pictures left when test was read", () => {
  it("is green on its severe pictures with all five measures", () => {
    expect(severe).toHaveLength(14);
    expect(poolWithout(null)).toEqual([false]);
  });

  it.each(QUALITY_WORDS.filter((word) => MEASURES[word] !== null))(
    'is red without the measure for "%s"',
    (word) => {
      expect(poolWithout(word)).toEqual([true]);
    },
  );

  it("the command that npm run evals ends with fails when a gate is red, and only then", async () => {
    const open = `${FOLDER}/a-gate-that-holds-nothing.json`;
    files.mkdirSync(FOLDER, { recursive: true });
    writeJson(
      open,
      looks.map(({ sequence, quality }) => ({
        sequence,
        quality: "A".repeat(quality.length),
      })),
    );
    await runNode(["evals/src/run.ts", "behind", LETTERS]);
    await expect(runNode(["evals/src/run.ts", "behind", open])).rejects.toThrow(
      "ended with 1",
    );
  });
});
