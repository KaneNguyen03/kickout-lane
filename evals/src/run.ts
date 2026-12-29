import { jobsOf, shardOf, type Run } from "./harness/choice.ts";
import { learnedFrom } from "./harness/learn.ts";
import { looksAt } from "./harness/looks.ts";
import type { Look } from "./harness/light.ts";
import { entriesOf } from "./harness/choice.ts";
import {
  files,
  host,
  readJson,
  runNode,
  writeJson,
} from "./sequences/system.ts";

const [command = "pull-request", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const paths = () =>
  rest.filter((value, i) => !`${rest[i - 1]}${value}`.startsWith("--"));
const say = (text: string) => files.writeFileSync(1, `${text}\n`);

const look = () => {
  const run = option("run", "pull-request") as Run;
  const jobs = shardOf(
    jobsOf(run),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  );
  writeJson(option("out", "looks.json"), looksAt(jobs));
  say(`looked at ${jobs.length} sequences of ${run}`);
};

const learn = () =>
  writeJson(
    option("out", "evals/src/harness/learned.json"),
    learnedFrom(
      entriesOf("calibration"),
      paths().flatMap((path) => readJson<Look[]>(path)),
    ),
  );

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  look,
  learn,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`usage: run.ts ${Object.keys(commands).join("|")}`);
}
await chosen();
void runNode;
