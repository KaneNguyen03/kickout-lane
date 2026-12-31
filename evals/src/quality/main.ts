import { QUALITY_LIMITS, qualityOf } from "@kickout-lane/core";
import { entriesOf, everyJob, shardOf, type Job } from "../harness/choice.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { madeAsHashed } from "../harness/looks.ts";
import {
  files,
  host,
  now,
  readJson,
  writeJson,
  writeRows,
} from "../sequences/system.ts";
import type { Gate } from "../harness/gates.ts";
import type { Look } from "../harness/light.ts";
import { opaqueName } from "../harness/scenes.ts";
import { itemMarked, jobKey, readKey, seenIn, shownIn } from "./behind.ts";
import { reported, rowsOf, type Sequence } from "./fit.ts";
import { amendmentIn, hashesNow, notThePlans } from "./frozen.ts";
import { NOT_MET, gatesBehind, readingsBehind } from "./gates.ts";
import { oddsOf } from "./odds.ts";
import type { Open } from "./open.ts";
import {
  OTHER_NAMES,
  conditionOf,
  readOtherwise,
  sampleOf,
} from "./otherwise.ts";
import type { Seen } from "./rule.ts";
import { markOf } from "./marks.ts";
import {
  numbersFrom,
  photosInTurn,
  readSequence,
  type Read,
} from "./readings.ts";
import { tablesOf, written } from "./tables.ts";

const THRESHOLDS = "evals/src/harness/thresholds.json";
const MARKS = "data/quality-calibration.json";
const ODDS = "evals/results/quality/odds.json";
const PLAN = "docs/plan.md";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => files.writeFileSync(1, `${text}\n`);

const read = () => {
  const set = option("set", "calibration") as Entry["set"];
  const entries = entriesOf(set);
  const photoOf = photosInTurn();
  const work: (() => Read)[] = [
    ...everyJob(entries).map(
      (job) => () => readSequence(job, photoOf(job.entry)),
    ),
    ...(set === "calibration"
      ? sampleOf(entries).flatMap((entry) =>
          OTHER_NAMES.map(
            (name) => () => readOtherwise(entry, name, photoOf(entry)),
          ),
        )
      : []),
  ];
  const start = now();
  const share = shardOf(
    work,
    Number(option("shard", "0")),
    Number(option("of", "1")),
  ).slice(0, Number(option("first", String(work.length))));
  files.writeFileSync(
    option("out", "quality.json"),
    `[\n${share.map((make) => JSON.stringify(make())).join(",\n")}\n]\n`,
  );
  say(
    `${share.length} of ${work.length} sequences of ${set} read in ${((now() - start) / 60_000).toFixed(1)} minutes`,
  );
};

const paths = () => rest.filter((value) => value.endsWith(".json"));

const readings = (set: Entry["set"], from: readonly string[]) => {
  const entries = entriesOf(set);
  const jobs = everyJob(entries);
  const jobOf = new Map(jobs.map((job) => [jobKey(job), job]));
  const entryOf = new Map(entries.map((entry) => [entry.id, entry]));
  const others = new Map<string, Seen[]>();
  const found: Parameters<typeof madeAsHashed>[1][number][] = [];
  const sequences: Sequence[] = from.flatMap((path) =>
    readJson<Read[]>(path).flatMap((read) => {
      const job = jobOf.get(readKey(read));
      if (job) {
        const { sequence, id, condition, sha256, slow } = read;
        found.push({ sequence, id, condition, sha256: sha256 ?? "" });
        return [
          {
            job,
            read: { slow },
            seen: seenIn(job, read),
            slowly: seenIn(job, { ...read, ...slow }),
          },
        ];
      }
      const entry = entryOf.get(read.id);
      if (!entry || !OTHER_NAMES.includes(read.condition)) {
        throw new Error(`nobody asked for ${readKey(read)}`);
      }
      const condition = conditionOf(read.condition);
      others.set(read.condition, [
        ...(others.get(read.condition) ?? []),
        seenIn({ entry, condition }, read),
      ]);
      return [];
    }),
  );
  const wrong = madeAsHashed(jobs, found);
  if (wrong.length > 0) {
    throw new Error(
      `${wrong.length} faults:\n${wrong.slice(0, 10).join("\n")}`,
    );
  }
  return { sequences, others };
};

const fit = () => {
  const out = option("out", "fit.json");
  const { sequences, others } = readings(
    "calibration",
    paths().filter((path) => path !== out),
  );
  writeJson(out, reported(sequences, others));
  say(
    `fitted on ${sequences.length} sequences and ${others.size} other faults`,
  );
};

const marks = () => {
  const out = option("out", MARKS);
  const jobs = everyJob(entriesOf("calibration"));
  const markOfRead = new Map(
    paths()
      .filter((path) => path !== out)
      .flatMap((path) =>
        readJson<Read[]>(path)
          .filter(({ sha256 }) => sha256 !== null)
          .map(
            (read) =>
              [
                readKey(read),
                read.numbers
                  .map((row) =>
                    markOf(qualityOf(numbersFrom(row), QUALITY_LIMITS)),
                  )
                  .join(""),
              ] as const,
          ),
      ),
  );
  writeRows(out, {
    format: 1,
    limits: QUALITY_LIMITS,
    sequences: jobs.map((job) => markOfRead.get(jobKey(job)) ?? ""),
  });
  say(`the marks of ${markOfRead.size} sequences`);
};

const itemsMarked = (jobs: readonly Job[], marksOf: (job: Job) => string) =>
  jobs.map((job) => itemMarked(shownIn(job), marksOf(job)));

const odds = () => {
  const { sequences } = readJson<{ sequences: readonly string[] }>(MARKS);
  const jobs = everyJob(entriesOf("calibration"));
  const markOfJob = new Map(jobs.map((job, i) => [job, sequences[i] ?? ""]));
  const drawn = oddsOf(
    itemsMarked(jobs, (job) => markOfJob.get(job) ?? ""),
    readJson<{ gates: Gate[] }>(THRESHOLDS).gates,
    readJson<Open>(NOT_MET).nightly,
  );
  writeJson(option("out", ODDS), drawn);
  say(`at least one gate red in ${drawn.redAtLeastOnce} of the draws`);
};

const judge = () => {
  const out = option("out", "judged.json");
  const commit = option("commit", "");
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new Error("say with --commit which commit made the looks");
  }
  const frozen = hashesNow();
  const { amendment, nightly } = readJson<Open>(NOT_MET);
  const changed = notThePlans(
    frozen,
    amendmentIn(files.readFileSync(PLAN, "utf8"), amendment),
  );
  if (changed.length > 0) {
    throw new Error(`not as the plan froze them: ${changed.join(", ")}`);
  }
  const looks = paths()
    .filter((path) => path !== out)
    .flatMap((path) => readJson<Look[]>(path));
  const jobs = everyJob(entriesOf("test"));
  const wrong = madeAsHashed(jobs, looks);
  if (wrong.length > 0) {
    throw new Error(`${wrong.length} faults: ${wrong.slice(0, 10).join("; ")}`);
  }
  const { gates } = readJson<{ gates: Gate[] }>(THRESHOLDS);
  const lines = gatesBehind(gates, readingsBehind(jobs, looks), "nightly");
  const marksOf = new Map(looks.map((look) => [look.sequence, look.quality]));
  const items = itemsMarked(
    jobs,
    (job) => marksOf.get(opaqueName(job.entry, job.condition)) ?? "",
  );
  writeJson(out, {
    run: option("name", "a run"),
    commit,
    limits: QUALITY_LIMITS,
    frozen,
    gates: lines.map(({ says }) => says),
    intervalsByPairs: Object.fromEntries(
      oddsOf(items, gates, nightly).gates.map(({ name, interval }) => [
        name,
        interval,
      ]),
    ),
    conditions: rowsOf(items),
  });
  lines.forEach(({ says }) => say(says));
  const red = lines.filter((line) => line.red);
  if (red.length > 0) {
    throw new Error(`${red.length} gates are red`);
  }
};

const tables = () => say(tablesOf().map(written).join("\n\n"));

const commands: Readonly<Record<string, () => void>> = {
  read,
  fit,
  marks,
  odds,
  judge,
  tables,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
chosen();
