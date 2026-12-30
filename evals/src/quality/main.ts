import { entriesOf, everyJob, shardOf } from "../harness/choice.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { madeAsHashed } from "../harness/looks.ts";
import { files, host, now, readJson, writeJson } from "../sequences/system.ts";
import { jobKey, readKey, seenIn } from "./behind.ts";
import { reported, type Sequence } from "./fit.ts";
import {
  OTHER_NAMES,
  conditionOf,
  readOtherwise,
  sampleOf,
} from "./otherwise.ts";
import type { Seen } from "./rule.ts";
import { photosInTurn, readSequence, type Read } from "./readings.ts";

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

const commands: Readonly<Record<string, () => void>> = { read, fit };
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
chosen();
