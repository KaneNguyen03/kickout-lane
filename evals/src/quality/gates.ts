import type { QualityWord } from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { gated, type Gate, type Gated } from "../harness/gates.ts";
import { tried } from "../harness/trial.ts";
import type { Reading } from "../harness/types.ts";
import { readJson } from "../sequences/system.ts";
import { oracleBehind, type Marked } from "./behind.ts";
import { qualityFrom } from "./marks.ts";
import { lineOf, type Excused, type Open } from "./open.ts";

export const BEHIND = "the oracle behind the quality gate";
export const NOT_MET = "evals/src/quality/not-met.json";
export const readingsBehind = (
  jobs: readonly Job[],
  looks: readonly Marked[],
  without: QualityWord | null = null,
): readonly Reading[] => {
  const marks = new Map(looks.map((look) => [look.sequence, look.quality]));
  const oracle = oracleBehind(
    BEHIND,
    "knows the truth, and holds the frames that the quality gate holds",
    (sequence) =>
      [...(marks.get(sequence) ?? "")].map((mark) =>
        qualityFrom(mark, without),
      ),
  );
  return tried(jobs, [oracle], new Map(), {}).get(BEHIND) ?? [];
};

export const linesBehind = (rows: readonly Gated[], open: readonly Excused[]) =>
  rows.map((row) => lineOf(row, open));

export const gatesBehind = (
  gates: readonly Gate[],
  readings: readonly Reading[],
  run: "nightly" | "pullRequest",
) => linesBehind(gated(gates, readings), readJson<Open>(NOT_MET)[run]);
