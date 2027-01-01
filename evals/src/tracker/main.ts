import * as core from "@kickout-lane/core";
import { conditionName } from "@kickout-lane/core";
import { entriesOf, shardOf } from "../harness/choice.ts";
import { madeAsHashed } from "../harness/looks.ts";
import type { Entry } from "../sequences/catalogue.ts";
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
import { chosen, type Chosen, type Counted } from "./choose.ts";
import { countsOf, followed } from "./count.ts";
import { reportOn, type Report } from "./figures.ts";
import * as gate from "../quality/frozen.ts";
import { NOT_MET } from "../quality/gates.ts";
import type { Open } from "../quality/open.ts";
import { alsoBeside, testBeside } from "./against.ts";
import { amendmentIn, hashesNow, notThePlans } from "./frozen.ts";
import { brokenBy } from "./properties.ts";
import { jobsHere, pictureFrom, shiftsIn, type Shifts } from "./shifts.ts";
import {
  CALIBRATION,
  TEST,
  reportTables,
  tablesOf,
  written,
} from "./tables.ts";
import { RATES } from "./worked.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => files.writeFileSync(1, `${text}\n`);
const CHOICE = "evals/results/tracker/choice.json";
const paths = () =>
  rest.filter(
    (value, i) =>
      !value.startsWith("--") && !(rest[i - 1] ?? "").startsWith("--"),
  );
const minutes = (since: number) => ((now() - since) / 60_000).toFixed(1);

const setHere = () => {
  const set = option("set", "calibration") as Entry["set"];
  const plan = files.readFileSync("docs/plan.md", "utf8");
  const { amendment } = readJson<Open>(NOT_MET);
  const changed = [
    ...notThePlans(hashesNow(), amendmentIn(plan)),
    ...gate.notThePlans(gate.hashesNow(), gate.amendmentIn(plan, amendment)),
  ];
  if (set === "test" && changed.length > 0) {
    throw new Error(
      `test is read with what the plan froze: ${changed.join(", ")}`,
    );
  }
  return set;
};

const shiftsRead = (set?: Entry["set"]) => {
  const read = paths().flatMap((path) => readJson<Shifts[]>(path));
  const wrong = set ? madeAsHashed(jobsHere(entriesOf(set)), read) : [];
  if (wrong.length > 0) {
    throw new Error(`${wrong.length} faults: ${wrong.slice(0, 5).join("; ")}`);
  }
  return read;
};

const shardHere = () =>
  shardOf(
    jobsHere(entriesOf(setHere())),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  );

const shifts = async () => {
  const read = await shiftsIn(shardHere());
  files.writeFileSync(
    option("out", "shifts.json"),
    `[\n${read.map((one) => JSON.stringify(one)).join(",\n")}\n]\n`,
  );
  say(`the picture's shift read in ${read.length} sequences`);
};

const count = async () => {
  const candidates = readJson<Candidate[]>(option("candidates", ""));
  const pictureOf = pictureFrom(shiftsRead());
  const counted: Counted[] = [];
  for (const job of shardHere()) {
    const { entry, condition } = job;
    for (const boxes of ["true", "bent"] as const) {
      const belt = beltOf(job, boxes);
      for (const { name: rate, worked } of RATES) {
        const frames = await worked(belt.plan);
        const seen = pictureOf(job, rate);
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
  shiftsRead("calibration");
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
  const set = setHere();
  const { own, taken, otherMiddle } = readJson<Chosen>(
    set === "test" ? CHOICE : option("choice", CHOICE),
  );
  const called = (form: string) => {
    const found = own.find((one) => one.form === form);
    if (!found) {
      throw new Error(`no numbers were found for ${form}`);
    }
    return found;
  };
  const commit = option("commit", "");
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new Error("say with --commit which commit this is");
  }
  const beside = {
    chosen: taken,
    still: called(STILL),
    centre: called(CENTRE),
    ...(otherMiddle && set === "calibration"
      ? { "the other middle": otherMiddle }
      : {}),
  };
  writeRows(option("out", CALIBRATION), {
    set,
    commit,
    frozen: hashesNow(),
    beside,
    ...(await reportOn(entriesOf(set), beside, pictureFrom(shiftsRead(set)))),
  });
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  shifts,
  count,
  choose,
  report,
  tables: () => {
    const test = option("test", "");
    const tables = test ? reportTables(readJson<Report>(test)) : tablesOf();
    say(tables.map(written).join("\n\n"));
  },
  against: () => {
    const [calibration, test] = [CALIBRATION, option("test", TEST)].map(
      (path) => readJson<Report>(path),
    );
    if (calibration && test) {
      say(written(testBeside(calibration, test)));
      say(`\n${written(alsoBeside(calibration, test))}`);
    }
  },
};
const chosenCommand = commands[command];
if (!chosenCommand) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosenCommand();
