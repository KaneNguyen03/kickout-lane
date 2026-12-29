import { jobName, type Job } from "./choice.ts";
import type { Learned } from "./learn.ts";
import type { Look } from "./light.ts";
import { handedBy, type Made } from "./made.ts";
import { refusalsOf } from "./refusals.ts";
import { readerOf } from "./score.ts";
import { opaqueName, sceneOf } from "./scenes.ts";
import { sightOf } from "./sight.ts";
import type { Reading } from "./types.ts";

export const tried = (
  jobs: readonly Job[],
  inspectors: readonly Made[],
  looks: ReadonlyMap<string, Look>,
  learned: Learned,
): ReadonlyMap<string, readonly Reading[]> => {
  const readings = new Map<string, Reading[]>(
    inspectors.map(({ name }) => [name, []]),
  );
  for (const job of jobs) {
    const scene = sceneOf(job.entry, job.condition);
    const sight = sightOf(scene);
    const read = readerOf(scene);
    const look = looks.get(opaqueName(job.entry, job.condition)) ?? null;
    for (const inspector of inspectors) {
      const handed = handedBy(inspector, sight, look, learned);
      const refused = refusalsOf(
        { format: 1, inspector: inspector.name, sequences: [handed] },
        [scene],
      );
      if (refused.length > 0) {
        throw new Error(
          `${inspector.name} on ${jobName(job)}: ${refused.join("; ")}`,
        );
      }
      readings.get(inspector.name)?.push(read(handed));
    }
  }
  return readings;
};
