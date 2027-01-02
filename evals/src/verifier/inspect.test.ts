import type { Box } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { LINES } from "../evidence/judge.ts";
import { truthOf } from "../evidence/scorers.ts";
import type { Seen } from "../evidence/seen.ts";
import { entriesOf, type Job } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import { readJson } from "../sequences/system.ts";
import { beltOf } from "../tracker/boxes.ts";
import type { Shifts } from "../tracker/shifts.ts";
import { foldOf } from "./choose.ts";
import type { Look } from "./hits.ts";
import { anyThreeAgree, framesAskedFor, inspected } from "./inspect.ts";
import type { Learned } from "./learned.ts";

const shifts = new Map(
  readJson<Shifts[]>("data/tracker-shifts.json").map((one) => [
    one.sequence,
    one.shifts["173 ms"] ?? [],
  ]),
);
const seen = new Map(
  readJson<{ sequence: string; marks: string; movementKnown: string }[]>(
    "data/evidence-seen.json",
  ).map(({ sequence, marks, movementKnown }): [string, Pick<Seen, "at">] => [
    sequence,
    {
      at: {
        "173 ms": {
          shifts: shifts.get(sequence) ?? [],
          marks,
          movementKnown,
        },
      },
    },
  ]),
);
const LINE = [LINES.phone];
const RUN = {
  what: "light",
  folds: Array.from({ length: 5 }, () => "a"),
  all: "a",
};
const own = { slope: 1, height: -10, limit: 5 };
const LEARNED: Learned = {
  folds: Array.from({ length: 5 }, () => own),
  all: own,
};
const jobs: readonly Job[] = entriesOf("calibration")
  .filter(
    ({ category, label, touching }) =>
      category === "capsules" && label === "anomaly" && !touching.some(Boolean),
  )
  .slice(0, 8)
  .map((entry) => ({ entry, condition: { kind: "clean" } }));

const looksAt = async (
  job: Job,
  found: (bad: boolean, cell: number) => readonly [number, number, number],
) => {
  const at = seen.get(opaqueName(job.entry, job.condition));
  if (!at) {
    throw new Error("not seen");
  }
  const belt = beltOf(job, "true");
  const truth = truthOf(job);
  const looks = (await framesAskedFor(belt.plan, at, LINE)).flatMap((frame) =>
    (belt.frames.get(frame)?.handed ?? []).map(({ box, of }, handed): Look => {
      const defect = truth.defectInPart[of[0] ?? 0] ?? [0.5, 0.5, 0, 0];
      const cell =
        Math.min(27, Math.floor((defect[1] + defect[3] / 2) * 28)) * 28 +
        Math.min(27, Math.floor((defect[0] + defect[2] / 2) * 28));
      return {
        picture: job.entry.id,
        category: job.entry.category,
        condition: "clean",
        frame,
        at: handed,
        of,
        fold: foldOf(job.entry.pair),
        shape: "plain",
        region: box,
        size: null,
        turned: false,
        turn: 0,
        found: { a: found(truth.defective[of[0] ?? 0] === true, cell) },
      };
    }),
  );
  return inspected(job, "true", at, looks, RUN, LEARNED, LINE);
};

describe("the verifier behind the machine", () => {
  it("fails what it calls bad, at the place where it points, and passes what it calls good", async () => {
    let [hits, covered] = [0, 0];
    for (const job of jobs) {
      const [row] = await looksAt(job, (bad, cell) => [cell, bad ? 12 : 8, 1]);
      for (const { bad, word, stood, ratios, threeAgree } of row?.parts ?? []) {
        expect(ratios.every((ratio) => ratio === (bad ? 2 : -2))).toBe(true);
        expect(["HOLD", bad ? "FAIL" : "PASS"]).toContain(word);
        expect(stood).toBe(ratios.length >= 2 ? (bad ? "bad" : "good") : null);
        expect(threeAgree).toBe(ratios.length >= 3);
      }
      const said = row?.reading.parts.filter(({ word }) => word === "FAIL");
      covered += said?.length ?? 0;
      hits += row?.reading.peak?.hit ? 1 : 0;
      const scores = row?.reading.parts.flatMap(({ score, defective }) =>
        score === null ? [] : [score === (defective ? 2 : -2)],
      );
      expect(scores?.every(Boolean)).toBe(true);
    }
    expect(covered).toBeGreaterThan(0);
    expect(hits).toBeGreaterThan(0);
    expect(hits).toBeLessThanOrEqual(covered);
  });

  it("points nowhere that counts when it calls the bad part good", async () => {
    for (const job of jobs.slice(0, 3)) {
      const [row] = await looksAt(job, (bad, cell) => [cell, bad ? 8 : 12, 1]);
      expect(row?.reading.peak?.hit).toBe(false);
      expect(row?.parts.some(({ bad, word }) => bad && word === "FAIL")).toBe(
        false,
      );
    }
  });

  it("holds a part that is strange in every look, and gives it no score", async () => {
    for (const job of jobs.slice(0, 3)) {
      const [row] = await looksAt(job, (_, cell) => [cell, 12, 6]);
      expect(row?.one.counts.failed).toBe(0);
      expect(row?.one.counts.passed).toBe(0);
      expect(row?.parts.every(({ ratios }) => ratios.length === 0)).toBe(true);
      expect(row?.reading.score).toBeNull();
    }
  });

  it("takes the manifest's word on which part is defective, and not the nearest part", async () => {
    const unmarked = entriesOf("calibration").filter(
      ({ category, label, defective }) =>
        category === "capsules" &&
        label === "anomaly" &&
        !defective.some(Boolean),
    );
    expect(unmarked).toHaveLength(4);
    for (const entry of unmarked) {
      const job: Job = { entry, condition: { kind: "clean" } };
      expect(truthOf(job).defective.some(Boolean)).toBe(true);
      const [row] = await looksAt(job, (_, cell) => [cell, 12, 1]);
      expect(row?.parts.length).toBeGreaterThan(0);
      expect(row?.parts.some(({ bad }) => bad)).toBe(false);
      expect(row?.parts.every(({ least }) => least === null)).toBe(true);
    }
  });

  it("refuses a look that was never made", async () => {
    const [job] = jobs;
    const at = job && seen.get(opaqueName(job.entry, job.condition));
    if (!job || !at) {
      throw new Error("no job");
    }
    await expect(
      inspected(job, "true", at, [], RUN, LEARNED, LINE),
    ).rejects.toThrow("was not looked at");
  });
});

describe("three boxes", () => {
  const at = (x: number): Box => [x, 0, 0.3, 0.3];
  it("agree only when each two do", () => {
    expect(anyThreeAgree([at(0), at(0.05), at(0.1)])).toBe(true);
    expect(anyThreeAgree([at(0), at(0.15), at(0.3)])).toBe(false);
    expect(anyThreeAgree([at(0), at(0), at(0.6)])).toBe(false);
    expect(anyThreeAgree([at(0.6), at(0), at(0), at(0)])).toBe(true);
  });
});
