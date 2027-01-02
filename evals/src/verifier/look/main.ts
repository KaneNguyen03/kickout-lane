import {
  conditionName,
  place,
  planPose,
  scaledSize,
  type Condition,
  type Plan,
} from "@kickout-lane/core";
import { LINES } from "../../evidence/judge.ts";
import { seenOf, type Seen } from "../../evidence/seen.ts";
import { entriesOf, shardOf, type Job } from "../../harness/choice.ts";
import { madeAsHashed } from "../../harness/looks.ts";
import { photosInTurn } from "../../quality/readings.ts";
import { opaqueName } from "../../harness/scenes.ts";
import { planFor } from "../../sequences/make.ts";
import { files, host, readJson, sha256 } from "../../sequences/system.ts";
import { CLEAN, SPOILED } from "../answered.ts";
import { addCrops, everyLook } from "../crops.ts";
import type { Look } from "../hits.ts";
import { framesAskedFor, inspected, type Inspected } from "../inspect.ts";
import { holesOf } from "../pictures.ts";
import { sheafAt, type Shape } from "../sheaf.ts";
import { RESULT, hashesNow, refusalOf } from "./frozen.ts";
import { frozenRatio, networkFile, readersOf, shapeOf } from "./readers.ts";
import { PRINTED, SIZES, reportOf } from "./report.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => {
  files.writeFileSync(1, `${text}\n`);
};
const PLAN = "docs/plan.md";
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;
const EVERY: readonly Condition[] = [CLEAN, ...SPOILED];

const SET = option("set", "calibration");
const COUNTING = ["report", "facts"];
const refusal = refusalOf(
  SET,
  SET === "test" ? hashesNow() : {},
  files.readFileSync(PLAN, "utf8"),
  files.existsSync(RESULT),
  COUNTING.includes(command) ? "to count" : "to read",
);
if (refusal) {
  throw new Error(refusal);
}
const set = SET === "test" ? "test" : "calibration";
const category = option("category", "");
const out = option("out", "out.json");

const condition = () => {
  const found = EVERY.find(
    (one) => conditionName(one) === option("condition", "clean"),
  );
  if (!found) {
    throw new Error(`no condition ${option("condition", "")} is read`);
  }
  return found;
};
const jobs = (): readonly Job[] =>
  shardOf(
    entriesOf(set).filter((entry) => entry.category === category),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  ).map((entry) => ({ entry, condition: condition() }));
const boxes = () =>
  option("boxes", "true") === "bent" ? ("bent" as const) : ("true" as const);
const writeRows = (rows: readonly unknown[]) => {
  files.writeFileSync(
    out,
    `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`,
  );
};
const seenIn = () => {
  const seen = new Map(
    readJson<Seen[]>(option("seen", "seen.json")).map((one) => [
      one.sequence,
      one,
    ]),
  );
  return ({ entry, condition: own }: Job) => {
    const found = seen.get(opaqueName(entry, own));
    if (!found) {
      throw new Error(`${entry.id} was not seen`);
    }
    return found;
  };
};

const see = async () => {
  const photoOf = photosInTurn();
  const all = jobs();
  const rows: Seen[] = [];
  for (const job of all) {
    rows.push(await seenOf(job, photoOf));
  }
  const wrong = madeAsHashed(all, rows);
  if (wrong.length > 0) {
    throw new Error(`${wrong.length} sequences are not as they were hashed`);
  }
  writeRows(rows);
};

const crops = async () => {
  const readers = readersOf(category);
  const asked = option("reader", "runs") === "other" ? "other" : "runs";
  const shape = shapeOf(readers[asked]) as Shape;
  const sheaf = sheafAt(out);
  const holes = holesOf();
  const seen = option("seen", "") === "" ? null : seenIn();
  const sizes = rest.includes("--sizes") ? SIZES : [null];
  for (const job of jobs()) {
    const framesOf = async (plan: Plan) => {
      const atThePhone = await LINES.phone.at.worked(plan);
      return seen
        ? [
            ...new Set([
              ...atThePhone,
              ...(await framesAskedFor(plan, seen(job))),
            ]),
          ].sort((a, b) => a - b)
        : atThePhone;
    };
    await everyLook(
      job,
      boxes(),
      sizes,
      (part) => holes.get(job.entry.id)?.get(part) ?? [],
      (image, named, all, further) => {
        addCrops(sheaf, [shape], image, { ...named, fold: null }, all, further);
      },
      framesOf,
    );
  }
  sheaf.close();
};

const inspect = async () => {
  const seen = seenIn();
  const { runs } = readersOf(category);
  const learned = frozenRatio(category);
  const byPicture = new Map<string, Look[]>();
  for (const look of readJson<Look[]>(option("looks", "looks.json"))) {
    const own = byPicture.get(look.picture) ?? [];
    byPicture.set(look.picture, own);
    own.push(look);
  }
  const rows: Inspected[] = [];
  const atThePhone: Look[] = [];
  for (const job of jobs()) {
    const looks = byPicture.get(job.entry.id) ?? [];
    const own = seen(job);
    rows.push(...(await inspected(job, boxes(), own, looks, runs, learned)));
    const worked = new Set(
      await LINES.phone.at.worked(planFor(job.entry, job.condition)),
    );
    atThePhone.push(...looks.filter(({ frame }) => worked.has(frame)));
  }
  writeRows(rows);
  if (rest.includes("--phone")) {
    files.writeFileSync(option("phone", ""), JSON.stringify(atThePhone));
  }
};

const scoreFiles = () =>
  rest
    .filter((path) => /\/unread-.*\.json$/.test(path))
    .map((path) => ({ path, name: path.split("/").pop() ?? "" }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));

const report = () => {
  const scores = scoreFiles();
  const given = scores.map(({ path }) => path);
  const kindOf = (path: string) =>
    (path.split("/").pop() ?? "").split(".")[0] ?? "";
  const found = Object.fromEntries(
    CATEGORIES.map((own) => {
      const readAll = <T>(kind: string) =>
        given
          .filter((path) => kindOf(path) === `unread-${own}-${kind}`)
          .flatMap((path) => readJson<readonly T[]>(path));
      const byCondition = (reader: string) =>
        Object.fromEntries(
          EVERY.map(conditionName).map((name) => [
            name,
            readAll<Look>(`${reader}-${name}`),
          ]),
        );
      return [
        own,
        reportOf(
          {
            category: own,
            set,
            entries: entriesOf(set).filter((one) => one.category === own),
            rows: readAll<Inspected>("verdicts"),
            byWhatRuns: byCondition("runs"),
            byTheOther: byCondition("other"),
            sizes: readAll<Look>("runs-sizes"),
          },
          readersOf(own),
          frozenRatio(own),
        ),
      ];
    }),
  );
  const told = {
    set,
    commit: option("commit", ""),
    scores: {
      run: option("run", ""),
      files: scores.length,
      sha256: sha256(
        scores
          .map(
            ({ path, name }) => `${name} ${sha256(files.readFileSync(path))}\n`,
          )
          .join(""),
      ),
    },
    frozen: hashesNow(),
    read: PRINTED,
    categories: found,
  };
  files.writeFileSync(out, `${JSON.stringify(told, null, 1)}\n`);
};

const facts = async () => {
  const entries = entriesOf(set);
  const photographs: Record<string, Record<string, readonly number[]>> = {};
  for (const entry of entries.filter(({ label }) => label === "anomaly")) {
    for (const own of EVERY) {
      const plan = planFor(entry, own);
      const size = scaledSize(plan.photo, plan.path);
      photographs[`${entry.id} ${conditionName(own)}`] = Object.fromEntries(
        (await LINES.phone.at.worked(plan)).map((frame) => [
          frame,
          place(
            [0, 0, entry.width, entry.height],
            plan.photo,
            size,
            planPose(plan, frame),
          )
            .corners.flat()
            .map((value) => Number(value.toFixed(6))),
        ]),
      );
    }
  }
  files.writeFileSync(
    out,
    JSON.stringify({
      set,
      entries: entries.map(
        ({
          id,
          category: own,
          label,
          width,
          height,
          parts,
          touching,
          defective,
          defects,
        }) => ({
          id,
          category: own,
          label,
          size: [width, height],
          parts,
          touching,
          defective,
          defects,
        }),
      ),
      photographs,
    }),
  );
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  allowed: () => {
    say(`${set} may be looked at`);
  },
  conditions: () => {
    say(EVERY.map(conditionName).join("\n"));
  },
  reader: () => {
    const readers = readersOf(category);
    const asked = option("reader", "runs") === "other" ? "other" : "runs";
    say(readers[asked].all === "light" ? "light" : networkFile(category));
  },
  see,
  crops,
  inspect,
  report,
  facts,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
