import { conditionName } from "@kickout-lane/core";
import type { Entry } from "../sequences/catalogue.ts";
import { decodeEntry } from "../sequences/make.ts";
import { readJson } from "../sequences/system.ts";
import { jobName, type Job } from "./choice.ts";
import { lookAt, type Look } from "./light.ts";
import { opaqueName } from "./scenes.ts";

type Catalogue = {
  readonly sets: Readonly<
    Record<
      Entry["set"],
      readonly {
        readonly id: string;
        readonly sequences: Readonly<
          Record<string, readonly [delivered: number, sha256: string]>
        >;
      }[]
    >
  >;
};

export const looksAt = (jobs: readonly Job[]): Look[] => {
  let last: { file: string; photo: ReturnType<typeof decodeEntry> } | null =
    null;
  return jobs.map(({ entry, condition }) => {
    if (last?.file !== entry.file) {
      last = { file: entry.file, photo: decodeEntry(entry) };
    }
    return lookAt(entry, condition, last.photo);
  });
};

export const madeAsHashed = (
  jobs: readonly Job[],
  looks: readonly Pick<Look, "sequence" | "id" | "condition" | "sha256">[],
): string[] => {
  const { sets } = readJson<Catalogue>("data/sequences.json");
  const kept = new Map<string, string>(
    Object.entries(sets).flatMap(([set, pictures]) =>
      pictures.flatMap(({ id, sequences }) =>
        Object.entries(sequences).map(
          ([condition, [, sha256]]) =>
            [`${set}/${id}/${condition}`, sha256] as const,
        ),
      ),
    ),
  );
  const seen = new Map(looks.map((look) => [look.sequence, look]));
  const lastAt = new Map(looks.map(({ sequence }, i) => [sequence, i]));
  const twice = looks.filter(({ sequence }, i) => lastAt.get(sequence) !== i);
  const names = new Set(
    jobs.map(({ entry, condition }) => opaqueName(entry, condition)),
  );
  return [
    ...jobs.flatMap((job) => {
      const look = seen.get(opaqueName(job.entry, job.condition));
      const name = jobName(job);
      if (!look) {
        return [`${name}: it was asked for and never made`];
      }
      return look.sha256 === kept.get(name)
        ? []
        : [`${name}: its frames or its truth are not those of its hash`];
    }),
    ...looks.flatMap(({ sequence, id, condition }) =>
      names.has(sequence)
        ? []
        : [`${id}/${condition}: it was made and nobody asked for it`],
    ),
    ...twice.map(
      ({ id, condition }) => `${id}/${condition}: it was made twice`,
    ),
  ];
};

export const conditionsIn = (jobs: readonly Job[]) =>
  new Set(jobs.map(({ condition }) => conditionName(condition)));
