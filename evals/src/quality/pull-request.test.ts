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
const PARTS = [0, 1, 2, 3];
const POOL = "committed, severe: every severe but drops";
const looks = readJson<Marked[]>(LETTERS);
const { pullRequest } = readJson<{ pullRequest: Gate[] }>(
  "evals/src/harness/thresholds.json",
);
const jobs = jobsOf("pull-request");
const severe = jobs.filter(({ condition }) =>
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

  it("the command that npm run evals ends with is green on those letters", async () => {
    await runNode(["evals/src/run.ts", "behind", LETTERS]);
  });

  it.each([
    ["never holds, by its ceiling", "A", /./],
    ["holds all that is moderate, by one floor", "B", /-moderate$/],
  ])(
    "without a path it reads the looks of its folder, and fails for a gate that %s",
    async (_, letter, spoiled) => {
      const folder = `${FOLDER}/instead-${letter}`;
      files.mkdirSync(folder, { recursive: true });
      const bent = looks.map(({ sequence, quality }, i) => {
        const job = jobs[i];
        return {
          sequence,
          quality:
            job && spoiled.test(conditionName(job.condition))
              ? letter.repeat(quality.length)
              : quality,
        };
      });
      PARTS.forEach((part) => {
        writeJson(
          `${folder}/looks-${part}.json`,
          bent.filter((_look, i) => i % PARTS.length === part),
        );
      });
      await expect(
        runNode(["evals/src/run.ts", "behind", "--folder", folder]),
      ).rejects.toThrow("ended with 1");
    },
  );
});
