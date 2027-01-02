import { CONDITIONS } from "@kickout-lane/core";
import {
  entriesOf,
  everyJob,
  jobsOf,
  shardOf,
  type Job,
  type Run,
} from "./harness/choice.ts";
import { failsWholly, verdictOn, type Gate } from "./harness/gates.ts";
import { learnedFrom, type Learned } from "./harness/learn.ts";
import type { Look } from "./harness/light.ts";
import { conditionsIn, looksAt, madeAsHashed } from "./harness/looks.ts";
import { made } from "./harness/made.ts";
import {
  SENTENCE,
  failedGates,
  readmeWith,
  resultsPage,
} from "./harness/page.ts";
import { peakPasses, photographPasses } from "./harness/power.ts";
import {
  besideFigures,
  compared,
  scored,
  scorerHash,
  type Results,
} from "./harness/results.ts";
import { tried } from "./harness/trial.ts";
import type { Reading } from "./harness/types.ts";
import { subsetOf } from "./sequences/catalogue.ts";
import type { Marked } from "./quality/behind.ts";
import { BEHIND, gatesBehind, readingsBehind } from "./quality/gates.ts";
import {
  files,
  host,
  now,
  readJson,
  runNode,
  sha256,
  writeJson,
  writeRows,
} from "./sequences/system.ts";

const THRESHOLDS = "evals/src/harness/thresholds.json";
const LEARNED = "evals/src/harness/learned.json";
const RESULTS = "evals/results/nightly.json";
const FOLDER = "data/extracted/evals";
const WORKERS = 4;
const SPLIT = 8;

const [command = "pull-request", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const paths = () =>
  rest.filter(
    (value, i) =>
      !value.startsWith("--") && !(rest[i - 1] ?? "").startsWith("--"),
  );
const say = (text: string) => files.writeFileSync(1, `${text}\n`);
const thresholds = () =>
  readJson<{ gates: Gate[]; pullRequest: Gate[] }>(THRESHOLDS);
const learned = () => readJson<Learned>(LEARNED);
const minutes = (since: number) => ((now() - since) / 60_000).toFixed(1);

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
    option("out", LEARNED),
    learnedFrom(
      entriesOf("calibration"),
      paths().flatMap((path) => readJson<Look[]>(path)),
    ),
  );

type Tried = Record<string, readonly Reading[]>;

const jobsNamed = (name: string): Job[] => {
  if (name === "subset") {
    const entries = entriesOf("test");
    const subset = subsetOf(entries);
    return everyJob(entries.filter(({ id }) => subset.includes(id)));
  }
  return jobsOf(name as Run);
};

const read = () => {
  const of = Number(option("of", "1"));
  const jobs = shardOf(
    jobsNamed(option("jobs", "nightly")),
    Number(option("shard", "0")),
    of,
  );
  const looks = new Map(
    paths()
      .flatMap((path) => readJson<Look[]>(path))
      .map((item) => [item.sequence, item]),
  );
  const inspectors = made.filter((item) => looks.size > 0 || !item.looks);
  writeJson(
    option("out", "readings.json"),
    Object.fromEntries(tried(jobs, inspectors, looks, learned())),
  );
};

const readingsFrom = (files_: readonly string[]): Tried => {
  const all = files_.map((path) => readJson<Tried>(path));
  return Object.fromEntries(
    [...new Set(all.flatMap((part) => Object.keys(part)))].map((name) => [
      name,
      all.flatMap((part) => part[name] ?? []),
    ]),
  );
};

const partsOf = (folder: string, name: string, count = WORKERS) =>
  Array.from({ length: count }, (_, i) => `${folder}/${name}-${i}.json`);

const shards = async (
  folder: string,
  name: string,
  argumentsOf: (shard: number) => readonly string[],
  count = WORKERS,
) => {
  const outs = partsOf(folder, name, count);
  const waiting = outs.map((out, i) => ({ out, i }));
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      for (let next = waiting.shift(); next; next = waiting.shift()) {
        await runNode([
          "evals/src/run.ts",
          ...argumentsOf(next.i),
          "--shard",
          String(next.i),
          "--of",
          String(count),
          "--out",
          next.out,
        ]);
      }
    }),
  );
  return outs;
};

const mustBeMade = (run: Run, looks: readonly Look[]) => {
  const jobs = jobsOf(run);
  const wrong = madeAsHashed(jobs, looks);
  if (wrong.length > 0) {
    throw new Error(
      `${wrong.length} faults in the sequences of ${run}:\n${wrong.slice(0, 20).join("\n")}`,
    );
  }
  return jobs;
};

const pullRequest = async () => {
  const start = now();
  const folder = option("folder", FOLDER);
  files.mkdirSync(folder, { recursive: true });
  const looked = await shards(folder, "looks", () => [
    "look",
    "--run",
    "pull-request",
  ]);
  const jobs = mustBeMade(
    "pull-request",
    looked.flatMap((path) => readJson<Look[]>(path)),
  );
  if (conditionsIn(jobs).size !== CONDITIONS.length) {
    throw new Error("the pull request's sequences leave a condition out");
  }
  say(
    `${jobs.length} sequences under all ${CONDITIONS.length} conditions made, each with the hash of data/sequences.json, in ${minutes(start)} minutes`,
  );
  const seen = readingsFrom(
    await shards(folder, "seen", () => [
      "read",
      "--jobs",
      "pull-request",
      ...looked,
    ]),
  );
  const wide = readingsFrom(
    await shards(folder, "wide", () => ["read", "--jobs", "subset"]),
  );
  say(`every made inspector read in ${minutes(start)} minutes`);
  const { gates, pullRequest: fewer } = thresholds();
  const surprises = made.flatMap((inspector) => {
    const rows = [
      ...scored(inspector, fewer, seen[inspector.name] ?? [], [], []).gates,
      ...(inspector.looks
        ? []
        : scored(
            inspector,
            gates
              .filter(
                ({ figure }) =>
                  figure === "coverage" || figure === "early verdicts",
              )
              .map((gate) => ({ ...gate, over: 80 })),
            wide[inspector.name] ?? [],
            [],
            [],
          ).gates),
    ];
    const failed = [
      ...new Set(rows.filter(({ met }) => !met).map(({ gate }) => gate)),
    ];
    say(`${inspector.name}: fails ${failed.join("; ") || "nothing"}`);
    return inspector.failsAt === null
      ? failed.map((gate) => `${inspector.name} fails ${gate}`)
      : failsWholly(rows, inspector.failsAt)
        ? []
        : [`${inspector.name} does not fail ${inspector.failsAt}`];
  });
  if (surprises.length > 0) {
    throw new Error(surprises.join("\n"));
  }
  say(
    "No whole inspector exists yet: every line above is of one made to fail, and what follows is of an oracle.",
  );
  say(`done in ${minutes(start)} minutes`);
};

const behind = () => {
  const given = paths();
  const from =
    given.length > 0 ? given : partsOf(option("folder", FOLDER), "looks");
  const looks = from.flatMap((path) => readJson<Marked[]>(path));
  say(`the ${looks.length} looks read here:`);
  from.forEach((path) =>
    say(`  ${path}, written ${files.statSync(path).mtime.toISOString()}`),
  );
  const lines = gatesBehind(
    thresholds().pullRequest,
    readingsBehind(jobsOf("pull-request"), looks),
    "pullRequest",
  );
  say(`${BEHIND}:`);
  lines.forEach(({ says }) => say(`  ${says}`));
  const red = lines.filter((line) => line.red);
  if (red.length > 0) {
    throw new Error(red.map(({ says }) => `${BEHIND}: ${says}`).join("\n"));
  }
};

const nightly = async () => {
  const start = now();
  const folder = option("folder", FOLDER);
  files.mkdirSync(folder, { recursive: true });
  const ofSet = (set: string) =>
    paths().filter((path) => path.includes(`/${set}-`));
  const looks = {
    test: ofSet("test").flatMap((path) => readJson<Look[]>(path)),
    calibration: ofSet("calibration").flatMap((path) => readJson<Look[]>(path)),
  };
  mustBeMade("nightly", looks.test);
  mustBeMade("calibration", looks.calibration);
  say(
    `${looks.test.length} test and ${looks.calibration.length} calibration sequences made, each with its hash`,
  );
  const [test, calibration] = [
    readingsFrom(
      await shards(
        folder,
        "test-read",
        () => ["read", "--jobs", "nightly", ...ofSet("test")],
        SPLIT,
      ),
    ),
    readingsFrom(
      await shards(folder, "calibration-read", () => [
        "read",
        "--jobs",
        "calibration",
        ...ofSet("calibration"),
      ]),
    ),
  ];
  const pictures = entriesOf("test").map(({ id }) => `test/${id}`);
  const { gates } = thresholds();
  const results: Results = {
    format: 1,
    run: option("name", "a nightly run"),
    thresholds: sha256(files.readFileSync(THRESHOLDS)),
    scorer: scorerHash(),
    sequences: {
      test: looks.test.length,
      calibration: looks.calibration.length,
    },
    pictures,
    beside: besideFigures(),
    inspectors: made.map((inspector) =>
      scored(
        inspector,
        gates,
        test[inspector.name] ?? [],
        calibration[inspector.name] ?? [],
        pictures,
      ),
    ),
  };
  writeRows(option("out", RESULTS), results);
  const surprises = results.inspectors.filter((inspector) =>
    inspector.failsAt === null
      ? !verdictOn(inspector.gates)
      : !failsWholly(inspector.gates, inspector.failsAt),
  );
  for (const inspector of results.inspectors) {
    say(
      `${inspector.name}: fails ${failedGates(inspector).join("; ") || "nothing"}`,
    );
  }
  say(`read and scored in ${minutes(start)} minutes`);
  if (surprises.length > 0) {
    throw new Error(
      `not stopped where it was said beforehand: ${surprises.map(({ name }) => name).join(", ")}`,
    );
  }
};

const page = () => {
  const results = readJson<Results>(RESULTS);
  files.writeFileSync(
    "docs/evals/results.md",
    resultsPage(results, thresholds().gates),
  );
  files.writeFileSync(
    "README.md",
    readmeWith(files.readFileSync("README.md", "utf8"), results),
  );
};

const compare = () => {
  const [first = RESULTS, second = RESULTS] = paths();
  const from = (path: string, name: string) => {
    const { inspectors, pictures } = readJson<Results>(path);
    const inspector = name
      ? inspectors.find((item) => item.name === name)
      : inspectors[0];
    if (!inspector) {
      throw new Error(`${path} holds no inspector called ${name}`);
    }
    return { name: inspector.name, pictures, verdicts: inspector.verdicts };
  };
  const a = from(first, option("first", ""));
  const b = from(second, option("second", ""));
  say(
    `${a.name} less ${b.name}, paired by picture. A HOLD is neither right nor wrong, so read the three together. These are figures of the whole picture: on VisA only their difference may be claimed.`,
  );
  say(SENTENCE);
  const points = (value: number) => (100 * value).toFixed(1);
  for (const row of compared(a, b)) {
    say(
      `${row.condition}, ${row.what}: ${row.first} and ${row.second} of ${row.of}, ${points(row.value)} points (${points(row.low)} to ${points(row.high)})`,
    );
  }
};

const power = () => {
  const { gates } = thresholds();
  const entries = entriesOf("test");
  for (const { gate, category, over, lowEndAbove } of gates) {
    if (lowEndAbove === undefined) {
      continue;
    }
    const good = entries
      .filter((entry) => entry.category === category)
      .flatMap(({ defective, touching }) => {
        const single = defective.filter((_, i) => !touching[i]);
        const bad = single.filter(Boolean).length;
        return bad > 0 && bad < single.length ? [single.length - bad] : [];
      });
    const passes = (rate: number) =>
      gate === "same photograph"
        ? photographPasses(lowEndAbove, good, rate)
        : peakPasses(lowEndAbove, over, rate);
    const rates =
      gate === "same photograph"
        ? [lowEndAbove, 0.9, 0.95, 0.97]
        : [lowEndAbove, 0.5, 0.6, 0.7];
    say(
      `${gate}, ${category}, ${over} pictures, floor ${lowEndAbove}: ${rates.map((rate) => `at ${rate} passes ${(100 * passes(rate)).toFixed(1)} %`).join(", ")}`,
    );
  }
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  "pull-request": pullRequest,
  behind,
  look,
  read,
  learn,
  nightly,
  page,
  compare,
  power,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`usage: run.ts ${Object.keys(commands).join("|")}`);
}
await chosen();
