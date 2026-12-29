import {
  CONDITIONS,
  KINDS,
  LEVELS,
  conditionName,
  type Condition,
} from "@kickout-lane/core";
import {
  calibrationEntries,
  subsetOf,
  testEntries,
  type Entry,
} from "../sequences/catalogue.ts";
import { readJson } from "../sequences/system.ts";

export type Run = "pull-request" | "nightly" | "calibration";

export type Job = { readonly entry: Entry; readonly condition: Condition };

const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"];

export const entriesOf = (set: Entry["set"]) => {
  const { images } = readJson<{
    images: Parameters<typeof calibrationEntries>[0];
  }>("data/manifest.json");
  return set === "test"
    ? testEntries(readJson("data/pack/pack.json"), images)
    : calibrationEntries(images);
};

export const everyJob = (entries: readonly Entry[]): Job[] =>
  entries.flatMap((entry) =>
    CONDITIONS.map((condition) => ({ entry, condition })),
  );

const cleanOf = (entries: readonly Entry[]): Job[] =>
  entries.map((entry) => ({ entry, condition: { kind: "clean" } }));

export const pullRequestJobs = (entries: readonly Entry[]): Job[] => {
  const subset = subsetOf(entries);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const nth = (category: string, label: string, n: number) => {
    const id = subset.filter((name) =>
      name.startsWith(`${category}/${label}/`),
    )[n];
    const entry = byId.get(id ?? "");
    if (!entry) {
      throw new Error(`the subset has no ${label} ${category} picture ${n}`);
    }
    return entry;
  };
  const spoiled = LEVELS.flatMap((level, l) =>
    KINDS.flatMap((kind, k) => {
      const n = 2 * l + Math.floor(k / 4);
      const category = (shift: number) =>
        CATEGORIES[(k + shift) % CATEGORIES.length] ?? "";
      return [
        nth(category(0), "anomaly", n),
        nth(category(1 + l), "normal", n),
      ].map((entry): Job => ({ entry, condition: { kind, level } }));
    }),
  );
  return [
    ...cleanOf(
      entries.filter(
        ({ id, label }) => label === "anomaly" || subset.includes(id),
      ),
    ),
    ...spoiled,
  ];
};

export const jobsOf = (run: Run): Job[] =>
  run === "calibration"
    ? cleanOf(entriesOf("calibration"))
    : run === "nightly"
      ? everyJob(entriesOf("test"))
      : pullRequestJobs(entriesOf("test"));

export const jobName = ({ entry, condition }: Job) =>
  `${entry.set}/${entry.id}/${conditionName(condition)}`;

export const shardOf = <T>(jobs: readonly T[], shard: number, of: number) =>
  jobs.filter((_, i) => i % of === shard);
