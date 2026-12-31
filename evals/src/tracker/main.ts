import { entriesOf, shardOf } from "../harness/choice.ts";
import { files, host } from "../sequences/system.ts";
import { jobsHere, shiftsIn } from "./shifts.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => files.writeFileSync(1, `${text}\n`);

const shifts = async () => {
  const jobs = shardOf(
    jobsHere(entriesOf("calibration")),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  );
  const read = await shiftsIn(jobs);
  files.writeFileSync(
    option("out", "shifts.json"),
    `[\n${read.map((one) => JSON.stringify(one)).join(",\n")}\n]\n`,
  );
  say(`the picture's shift read in ${read.length} sequences of calibration`);
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  shifts,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
