import { entriesOf, everyJob, shardOf } from "../harness/choice.ts";
import { gated, type Gate } from "../harness/gates.ts";
import { madeAsHashed } from "../harness/looks.ts";
import { CATEGORIES } from "../quality/report.ts";
import { photosInTurn } from "../quality/readings.ts";
import {
  files,
  host,
  readJson,
  runNode,
  writeJson,
  writeRows,
} from "../sequences/system.ts";
import { shareOf, type Report, type Share } from "./report.ts";
import { seenOf, type Seen } from "./seen.ts";
import { CALIBRATION, tablesOf } from "./tables.ts";
import { written } from "../tracker/tables.ts";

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

const paths = () => rest.filter((value) => value.endsWith(".json"));
const FAMILIES = [
  "coverage, clean",
  "coverage, mild",
  "coverage, moderate",
  "committed, severe",
  "coverage, severe drops",
  "early verdicts, clean",
  "early verdicts, severe drops",
  "time to verdict",
];

const share = async () => {
  const seen = paths()
    .filter((path) => path !== option("out", ""))
    .flatMap((path) => readJson<Seen[]>(path));
  const wrong = madeAsHashed(everyJob(entriesOf("calibration")), seen);
  if (wrong.length > 0) {
    throw new Error(`${wrong.length} faults: ${wrong.slice(0, 5).join("; ")}`);
  }
  writeJson(
    option("out", "share.json"),
    await shareOf(
      option("category", ""),
      new Map(seen.map((one) => [one.sequence, one])),
    ),
  );
};

const report = async () => {
  const folder = option("folder", "data/extracted/evidence");
  const commit = option("commit", "");
  const out = option("out", CALIBRATION);
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new Error("say with --commit which commit this is");
  }
  files.mkdirSync(folder, { recursive: true });
  const shares = CATEGORIES.map((category) => `${folder}/${category}.json`);
  await Promise.all(
    CATEGORIES.map((category, i) =>
      runNode([
        "evals/src/evidence/main.ts",
        "share",
        "--category",
        category,
        "--out",
        shares[i] ?? "",
        ...paths().filter((path) => path !== out),
      ]),
    ),
  );
  const read = shares.map((path) => readJson<Share>(path));
  const { gates } = readJson<{ gates: Gate[] }>(
    "evals/src/harness/thresholds.json",
  );
  const found: Report = {
    commit,
    rows: read.flatMap(({ rows }) => rows),
    gates: gated(
      gates.filter(({ gate }) => FAMILIES.includes(gate)),
      read.flatMap(({ atTheBench }) => atTheBench),
    ),
  };
  writeRows(out, found);
};

const tables = () => {
  say(tablesOf().map(written).join("\n\n"));
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  see,
  share,
  report,
  tables,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
