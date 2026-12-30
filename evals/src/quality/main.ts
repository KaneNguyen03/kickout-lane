import { entriesOf, everyJob, shardOf } from "../harness/choice.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { files, host, now } from "../sequences/system.ts";
import { OTHER_NAMES, readOtherwise, sampleOf } from "./otherwise.ts";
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

const commands: Readonly<Record<string, () => void>> = { read };
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
chosen();
