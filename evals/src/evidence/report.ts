import { CONDITIONS, conditionName } from "@kickout-lane/core";
import { entriesOf, everyJob } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import type { Gated } from "../harness/gates.ts";
import type { Reading } from "../harness/types.ts";
import type { Kind } from "../tracker/boxes.ts";
import { countsOf, rowOf, type One, type Row } from "./count.ts";
import { LINES, followed, judged, type Line } from "./judge.ts";
import { RIGHT, SCORERS, type Scorer } from "./scorers.ts";
import type { Seen } from "./seen.ts";

export type Where = {
  readonly condition: string;
  readonly category: string;
  readonly boxes: Kind;
  readonly line: string;
  readonly scorer: string;
};
export type Report = {
  readonly commit: string;
  readonly rows: readonly Row<Where>[];
  readonly gates: readonly Gated[];
};
export type Share = {
  readonly rows: readonly Row<Where>[];
  readonly atTheBench: readonly Reading[];
};

export const BENCH = LINES.camera;
export const WITH_EVERY_SCORER = ["clean", "drops-severe", "shake-severe"];
const SHOWN = [LINES.phone, LINES.second, LINES.camera];

type Ask = {
  readonly boxes: Kind;
  readonly line: Line;
  readonly scorers: readonly Scorer[];
};
const asksOf = (condition: string): readonly Ask[] =>
  WITH_EVERY_SCORER.includes(condition)
    ? [...SHOWN, LINES.laptop].flatMap((line) =>
        (["true", "bent"] as const).map((boxes) => ({
          boxes,
          line,
          scorers: SCORERS,
        })),
      )
    : SHOWN.map((line) => ({ boxes: "true", line, scorers: [RIGHT] }));

export const shareOf = async (
  category: string,
  seen: ReadonlyMap<string, Seen>,
): Promise<Share> => {
  const jobs = everyJob(
    entriesOf("calibration").filter((entry) => entry.category === category),
  );
  const rows: Row<Where>[] = [];
  const atTheBench: Reading[] = [];
  for (const condition of CONDITIONS.map(conditionName)) {
    const own = jobs.filter(
      (job) => conditionName(job.condition) === condition,
    );
    for (const { boxes, line, scorers } of asksOf(condition)) {
      const counted = new Map<Scorer, One[]>(
        scorers.map((scorer) => [scorer, []]),
      );
      for (const job of own) {
        const sight = seen.get(opaqueName(job.entry, job.condition));
        if (!sight) {
          throw new Error(`${job.entry.id}, ${condition}, was never seen`);
        }
        const belt = await followed(job, boxes, line, sight);
        for (const [scorer, ones] of counted) {
          for (let draw = 0; draw < scorer.draws; draw += 1) {
            const found = judged(belt, scorer, draw);
            ones.push(countsOf(found, belt.truth, job.entry.pair, draw));
            if (scorer === RIGHT && boxes === "true" && line === BENCH) {
              atTheBench.push(found.reading);
            }
          }
        }
      }
      for (const [{ name: scorer }, ones] of counted) {
        rows.push(
          rowOf({ condition, category, boxes, line: line.name, scorer }, ones),
        );
      }
    }
  }
  return { rows, atTheBench };
};
