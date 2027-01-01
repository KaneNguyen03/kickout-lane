import { entriesOf, everyJob, shardOf } from "../harness/choice.ts";
import { photosInTurn } from "../quality/readings.ts";
import { files, host } from "../sequences/system.ts";
import { seenOf } from "./seen.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => files.writeFileSync(1, `${text}\n`);

const see = async () => {
  const photoOf = photosInTurn();
  const rows: string[] = [];
  for (const job of shardOf(
    everyJob(entriesOf("calibration")),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  )) {
    rows.push(JSON.stringify(await seenOf(job, photoOf)));
  }
  files.writeFileSync(
    option("out", "seen.json"),
    `[\n${rows.join(",\n")}\n]\n`,
  );
  say(`${rows.length} sequences of calibration seen`);
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = { see };
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
