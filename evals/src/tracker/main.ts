import * as core from "@kickout-lane/core";
import { conditionName, type Shift } from "@kickout-lane/core";
import { entriesOf, shardOf } from "../harness/choice.ts";
import { madeAsHashed } from "../harness/looks.ts";
import { opaqueName } from "../harness/scenes.ts";
import {
  files,
  host,
  now,
  readJson,
  runNode,
  writeJson,
  writeRows,
} from "../sequences/system.ts";
import { beltOf } from "./boxes.ts";
import {
  CENTRE,
  STILL,
  nameOf,
  trackerFor,
  type Candidate,
} from "./candidates.ts";
import { chosen, type Counted } from "./choose.ts";
import { countsOf, followed } from "./count.ts";
import { reportOn } from "./figures.ts";
import { brokenBy } from "./properties.ts";
import { jobsHere, shiftsIn, type Shifts } from "./shifts.ts";
import { RATES } from "./worked.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => files.writeFileSync(1, `${text}\n`);
const CHOICE = "evals/results/tracker/choice.json";
const CALIBRATION = "evals/results/tracker/calibration.json";
const paths = () =>
  rest.filter(
    (value, i) =>
      !value.startsWith("--") && !(rest[i - 1] ?? "").startsWith("--"),
  );
const minutes = (since: number) => ((now() - since) / 60_000).toFixed(1);

const shardHere = () =>
  shardOf(
    jobsHere(entriesOf("calibration")),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  );

const shifts = async () => {
  const read = await shiftsIn(shardHere());
  files.writeFileSync(
    option("out", "shifts.json"),
    `[\n${read.map((one) => JSON.stringify(one)).join(",\n")}\n]\n`,
  );
  say(`the picture's shift read in ${read.length} sequences of calibration`);
};

const count = async () => {
  const candidates = readJson<Candidate[]>(option("candidates", ""));
  const read = new Map(
    paths()
      .flatMap((path) => readJson<Shifts[]>(path))
      .map((one) => [one.sequence, one.shifts]),
  );
  const counted: Counted[] = [];
  for (const job of shardHere()) {
    const { entry, condition } = job;
    const pictures = read.get(opaqueName(entry, condition));
    for (const boxes of ["true", "bent"] as const) {
      const belt = beltOf(job, boxes);
      for (const { name: rate, worked } of RATES) {
        const frames = await worked(belt.plan);
        const seen: readonly Shift[] | null =
          pictures?.[rate]?.map(([dx, dy, sure]) => ({ dx, dy, sure })) ?? null;
        if (seen && seen.length !== frames.length) {
          throw new Error(
            `${entry.id}: ${seen.length} shifts of ${frames.length}`,
          );
        }
        counted.push({
          condition: conditionName(condition),
          rate,
          boxes,
          category: entry.category,
          pair: entry.pair,
          by: candidates.map((candidate) =>
            countsOf(belt, followed(belt, frames, trackerFor(candidate), seen)),
          ),
        });
      }
    }
  }
  writeJson(option("out", "counted.json"), counted);
};

const countedBy = async (candidates: readonly Candidate[]) => {
  const folder = option("folder", "data/extracted/tracker");
  files.mkdirSync(folder, { recursive: true });
  const asked = `${folder}/candidates.json`;
  writeJson(asked, candidates);
  const workers = Number(option("workers", "2"));
  const outs = Array.from(
    { length: workers },
    (_, i) => `${folder}/counted-${i}.json`,
  );
  await Promise.all(
    outs.map((out, i) =>
      runNode([
        "evals/src/tracker/main.ts",
        "count",
        "--candidates",
        asked,
        "--shard",
        String(i),
        "--of",
        String(workers),
        "--out",
        out,
        ...paths(),
      ]),
    ),
  );
  return outs.flatMap((out) => readJson<Counted[]>(out));
};

const broken = new Map<string, readonly string[]>();
const breaking = (candidate: Candidate) => {
  const name = nameOf(candidate);
  const found =
    broken.get(name) ??
    brokenBy({
      ...core,
      coast: candidate.numbers.coast,
      trackerOf: () => trackerFor(candidate),
    });
  broken.set(name, found);
  return found;
};

const choose = async () => {
  if (paths().length === 0) {
    throw new Error("give the files of the picture's shifts");
  }
  const wrong = madeAsHashed(
    jobsHere(entriesOf("calibration")),
    paths().flatMap((path) => readJson<Shifts[]>(path)),
  );
  if (wrong.length > 0) {
    throw new Error(`${wrong.length} faults: ${wrong.slice(0, 5).join("; ")}`);
  }
  const start = now();
  const found = await chosen(async (candidates) => {
    const counted = await countedBy(candidates);
    say(`${candidates.length} candidates counted, ${minutes(start)} minutes`);
    return counted;
  }, breaking);
  writeJson(option("out", CHOICE), found);
  for (const { step, rows, dropped, taken } of found.rounds) {
    say(`${step}: ${taken}`);
    for (const { name, cost, low, high, tied } of rows) {
      say(
        `  ${cost.toFixed(4)} (${low.toFixed(4)} to ${high.toFixed(4)} more)${tied ? " tied" : ""}: ${name}${name in dropped ? " DROPPED" : ""}`,
      );
    }
  }
};

const report = async () => {
  const { own, taken } = readJson<Awaited<ReturnType<typeof chosen>>>(
    option("choice", CHOICE),
  );
  const called = (form: string) => {
    const found = own.find((one) => one.form === form);
    if (!found) {
      throw new Error(`no numbers were found for ${form}`);
    }
    return found;
  };
  writeRows(
    option("out", CALIBRATION),
    await reportOn(entriesOf("calibration"), {
      chosen: taken,
      still: called(STILL),
      centre: called(CENTRE),
    }),
  );
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  shifts,
  count,
  choose,
  report,
};
const chosenCommand = commands[command];
if (!chosenCommand) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosenCommand();
