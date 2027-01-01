import {
  conditionName,
  meterOf,
  type Condition,
  type Shift,
} from "@kickout-lane/core";
import { everyJob, type Job } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { makeSequence, planFor } from "../sequences/make.ts";
import { photosInTurn } from "../quality/readings.ts";
import { SCHEDULES } from "./worked.ts";

export const CONDITIONS_HERE = [
  "clean",
  "drops-severe",
  "shake-severe",
  "motion-severe",
] as const;

export const jobsHere = (entries: readonly Entry[]): readonly Job[] =>
  everyJob(entries).filter(({ condition }) =>
    CONDITIONS_HERE.some((name) => name === conditionName(condition)),
  );

export type Row = readonly [
  dx: number | null,
  dy: number | null,
  sure: number | null,
];
export type Shifts = {
  readonly sequence: string;
  readonly id: string;
  readonly condition: string;
  readonly sha256: string;
  readonly shifts: Readonly<Record<string, readonly Row[]>>;
};

const short = (value: number | null) =>
  value === null ? null : Number(value.toPrecision(4));

const shiftsOf = async (
  { entry, condition }: { entry: Entry; condition: Condition },
  photoOf: ReturnType<typeof photosInTurn>,
): Promise<Shifts> => {
  const plan = planFor(entry, condition);
  const readers = await Promise.all(
    SCHEDULES.map(async ({ name, worked }) => ({
      name,
      worked: new Set(await worked(plan)),
      meter: meterOf(),
      rows: [] as Row[],
    })),
  );
  const { sha256 } = makeSequence(entry, condition, photoOf(entry), {
    onFrame: ({ image, index, micros }) => {
      for (const { worked, meter, rows } of readers) {
        if (image && worked.has(index)) {
          const { dx, dy, sure } = meter(image, micros / 1000);
          rows.push([short(dx), short(dy), short(sure)]);
        }
      }
    },
  });
  return {
    sequence: opaqueName(entry, condition),
    id: entry.id,
    condition: conditionName(condition),
    sha256,
    shifts: Object.fromEntries(readers.map(({ name, rows }) => [name, rows])),
  };
};

export type PictureOf = (job: Job, schedule: string) => readonly Shift[];

export const pictureFrom = (read: readonly Shifts[]): PictureOf => {
  const known = new Map(read.map(({ sequence, shifts }) => [sequence, shifts]));
  return ({ entry, condition }, schedule) => {
    const rows = known.get(opaqueName(entry, condition))?.[schedule];
    if (!rows) {
      throw new Error(
        `no shifts of ${entry.id}, ${conditionName(condition)}, at ${schedule}`,
      );
    }
    return rows.map(([dx, dy, sure]) => ({ dx, dy, sure }));
  };
};

export const shiftsIn = async (jobs: readonly Job[]) => {
  const photoOf = photosInTurn();
  const read: Shifts[] = [];
  for (const job of jobs) {
    read.push(await shiftsOf(job, photoOf));
  }
  return read;
};
