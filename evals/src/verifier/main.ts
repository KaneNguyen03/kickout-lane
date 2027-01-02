import type { Table } from "../tracker/against.ts";
import {
  CROP_SIDE,
  FRAME,
  blank,
  conditionName,
  cropOf,
  squareOf,
  streamOf,
} from "@kickout-lane/core";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { mean, nearestRank } from "../harness/statistics.ts";
import { files, host, now, readJson, writeJson } from "../sequences/system.ts";
import {
  CLEAN,
  LIGHT_AGAIN,
  QUESTIONS,
  againTable,
  SPOILED,
  answeredIn,
  conditionTable,
  lightTable,
  questionTable,
  rowsFrom,
  runsTable,
  secondListTable,
  settledIn,
  type Point,
  type Questions,
} from "./answered.ts";
import { SMALLEST_FIRST, choiceOf, type Read } from "./choose.ts";
import { addCrops, everyLook, fitCrops, type Cut } from "./crops.ts";
import { pointedIn, type Look } from "./hits.ts";
import {
  FIT_SEED,
  farOf,
  fitPictures,
  framesForLight,
  framesToFit,
  holesOf,
  normalPictures,
} from "./pictures.ts";
import { bareOf, paintedOver } from "./change.ts";
import { sheafAt, type Shape, type Sheaf, type Turn } from "./sheaf.ts";
import type { Seen } from "../evidence/seen.ts";
import { opaqueName } from "../harness/scenes.ts";
import { figuresFrom } from "./figures.ts";
import { framesAskedFor, inspected, type Inspected } from "./inspect.ts";
import {
  LEARNED,
  kindOf,
  learnedFrom,
  taughtBy,
  type Fitted,
  type Learned,
} from "./learned.ts";
import { dealtOut, pointingsFrom } from "./points.ts";
import { everyTableBeside } from "./came.ts";
import { everyTable } from "./report.ts";
import { RUNS, askedOf, runOf, runsFrom, shapesOf } from "./runs.ts";
import { tryCrops } from "./trials.ts";
import { verdictsFrom } from "./verdicts.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"];
const isAsked = (name: string) => rest.includes(`--${name}`);
const listOf = (name: string, fallback: string) =>
  option(name, fallback).split(",");
const say = (text: string) => {
  files.writeFileSync(1, `${text}\n`);
};
const shard = <T>(all: readonly T[]) =>
  shardOf(all, Number(option("shard", "0")), Number(option("of", "1")));
const ofCategory = ({ category }: { readonly category: string }) =>
  option("category", category) === category;

const cutsInto = (sheaf: Sheaf): Cut => {
  const shapes = option("shapes", "box,square").split(",") as Shape[];
  const turns = listOf("turns", "0").map(Number) as Turn[];
  return (image, named, boxes, further) => {
    const holes = further.holes ?? [];
    if (isAsked("painted") && holes.length === 0) {
      return;
    }
    addCrops(
      sheaf,
      shapes,
      isAsked("painted")
        ? paintedOver(image, holes)
        : isAsked("bare")
          ? bareOf(image, boxes[named.at] ?? [0, 0, 0, 0])
          : image,
      named,
      boxes,
      { ...further, turns },
    );
  };
};

const fit = () => {
  const sheaf = sheafAt(option("out", "crops"));
  const all = isAsked("normals") ? normalPictures() : fitPictures();
  const pictures = shard(
    all
      .filter(ofCategory)
      .filter(({ heldOut }) => heldOut === isAsked("held-out")),
  );
  for (const picture of pictures) {
    const spoiled =
      SPOILED[
        streamOf(FIT_SEED, "spoiled", picture.id).integer(SPOILED.length)
      ] ?? CLEAN;
    for (const condition of isAsked("clean-only")
      ? [CLEAN]
      : [CLEAN, spoiled]) {
      fitCrops(
        picture,
        condition,
        cutsInto(sheaf),
        isAsked("for-light") ? framesForLight : framesToFit,
      );
    }
  }
  say(`${sheaf.close()} crops of ${pictures.length} normal pictures`);
};

const jobs = (): readonly Job[] => {
  const condition = [CLEAN, ...SPOILED].find(
    (one) => conditionName(one) === option("condition", "clean"),
  );
  if (!condition) {
    throw new Error(
      `no condition ${option("condition", "clean")} is read here`,
    );
  }
  return shard(
    entriesOf("calibration")
      .filter(ofCategory)
      .filter(({ label }) => label === "anomaly" || !isAsked("defective"))
      .map((entry) => ({ entry, condition })),
  );
};

const given = () =>
  rest.filter(
    (path, i) => path.endsWith(".json") && !rest[i - 1]?.startsWith("--"),
  );
const isOfSeen = (path: string) => path.startsWith("seen/");
const seenSoFar = new Map<string, Seen>();
const seenFor = ({ entry, condition }: Job) => {
  if (seenSoFar.size === 0) {
    for (const one of given()
      .filter(isOfSeen)
      .flatMap((path) => readJson<Seen[]>(path))) {
      seenSoFar.set(one.sequence, one);
    }
  }
  const own = seenSoFar.get(opaqueName(entry, condition));
  if (!own) {
    throw new Error(`${entry.id}, ${conditionName(condition)}, was not seen`);
  }
  return own;
};

const inspect = async () => {
  const byPicture = new Map<string, Look[]>();
  for (const look of given()
    .filter((path) => !isOfSeen(path))
    .flatMap((path) => readJson<Look[]>(path))) {
    const own = byPicture.get(look.picture) ?? [];
    byPicture.set(look.picture, own);
    own.push(look);
  }
  const learned = readJson<Record<string, Learned>>(LEARNED);
  const boxes = option("boxes", "true") === "bent" ? "bent" : "true";
  const rows: Inspected[] = [];
  for (const job of jobs()) {
    const { id, category } = job.entry;
    const own = learned[category];
    if (!own) {
      throw new Error(`nothing was learned for ${category}`);
    }
    rows.push(
      ...(await inspected(
        job,
        boxes,
        seenFor(job),
        byPicture.get(id) ?? [],
        runOf(category),
        own,
      )),
    );
  }
  files.writeFileSync(
    option("out", "inspected.json"),
    `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`,
  );
};

const short = (value: number) => Number(value.toPrecision(6));
const shortened = ({ slope, height, limit }: Fitted): Fitted => ({
  slope: short(slope),
  height: short(height),
  limit: short(limit),
});

const learn = () => {
  const lines = CATEGORIES.map((category) => {
    const paths = given().filter((path) =>
      (path.split("/").pop() ?? "").includes(`-${category}-`),
    );
    const byKind = new Map<string, Look[]>();
    for (const path of paths) {
      const kind = kindOf(path, category);
      const own = byKind.get(kind) ?? [];
      byKind.set(kind, own);
      for (const look of taughtBy(kind, readJson<Look[]>(path))) {
        own.push(look);
      }
    }
    if (byKind.size !== SPOILED.length + 2) {
      throw new Error(`${byKind.size} kinds of files teach ${category}`);
    }
    const heldOut = byKind.get("held") ?? [];
    byKind.delete("held");
    const { folds, all } = learnedFrom(
      category,
      [...byKind.values()].flat(),
      heldOut,
      runOf(category),
    );
    const own = { folds: folds.map(shortened), all: shortened(all) };
    return `"${category}": ${JSON.stringify(own)}`;
  });
  files.writeFileSync(option("out", LEARNED), `{\n${lines.join(",\n")}\n}\n`);
};

const figures = () => {
  const category = option("category", "");
  const learned = readJson<Record<string, Learned>>(LEARNED)[category];
  const byKind: Record<string, Look[]> = {};
  for (const path of given()) {
    const name = (path.split("/").pop() ?? "").split(`-${category}-`)[0] ?? "";
    const own = (byKind[name] ??= []);
    for (const look of readJson<Look[]>(path)) {
      own.push(look);
    }
  }
  if (!learned) {
    throw new Error(`nothing was learned for ${category}`);
  }
  writeJson(
    option("out", "figures.json"),
    figuresFrom(category, byKind, runOf(category), learned),
  );
};

const points = () => {
  const category = option("category", "");
  const learned = readJson<Record<string, Learned>>(LEARNED)[category];
  if (!learned) {
    throw new Error(`nothing was learned for ${category}`);
  }
  const pointings = pointingsFrom(
    category,
    given().flatMap((path) => readJson<Look[]>(path)),
    runOf(category),
    learned,
  );
  const onTheBox = pointings.filter(({ isOnTheBox }) => isOnTheBox).length;
  say(
    `${category}: ${onTheBox} of ${pointings.length} on the box, ${dealtOut(pointings).toFixed(2)} when dealt out`,
  );
  writeJson(option("out", "points.json"), pointings);
};

const TIMES = 300;
const time = () => {
  const random = streamOf("kickout-lane-crop-time-1");
  const image = blank(FRAME.width, FRAME.height);
  for (let i = 0; i < image.data.length; i += 1) {
    image.data[i] = random.integer(256);
  }
  const sizes = { candle: 227, capsules: 142, cashew: 343, pcb1: 558 };
  for (const [category, size] of Object.entries(sizes)) {
    const took = Array.from({ length: TIMES + 20 }, (_, i) => {
      const from = now();
      cropOf(
        image,
        squareOf([100 + (i % 50), 60, size, size * 0.7], 0.1),
        CROP_SIDE,
      );
      return now() - from;
    }).slice(20);
    say(
      `${category}, ${size} px: ${(nearestRank(took, 0.5) ?? 0).toFixed(2)} ms, p95 ${(nearestRank(took, 0.95) ?? 0).toFixed(2)} ms, ${TIMES} crops`,
    );
  }
};

const turnsOfBoards = () => {
  const turnedIn = new Map(
    readJson<{ images: { id: string; turned: boolean | null }[] }>(
      "data/manifest.json",
    ).images.map(({ id, turned }) => [id, turned === true]),
  );
  const found = [CLEAN, ...SPOILED].map(conditionName).map((name) => {
    const looks = given()
      .filter((path) =>
        (path.split("/").pop() ?? "").startsWith(`${name}-pcb1-`),
      )
      .flatMap((path) => readJson<Look[]>(path));
    const wrong = looks.filter(
      ({ picture, turned }) => turned !== turnedIn.get(picture),
    ).length;
    return [name, [wrong, looks.length]] as const;
  });
  writeJson(option("out", "turns.json"), Object.fromEntries(found));
};

const verdicts = () => {
  const rows = given().flatMap((path) => readJson<Inspected[]>(path));
  writeJson(option("out", "verdicts.json"), verdictsFrom(rows));
};

const looks = async () => {
  const sheaf = sheafAt(option("out", "crops"));
  const holes = holesOf();
  for (const job of jobs()) {
    await everyLook(
      job,
      option("boxes", "true") === "bent" ? "bent" : "true",
      isAsked("far")
        ? [null, farOf(job.entry.category)]
        : listOf("sizes", "own").map((size) =>
            size === "own" ? null : Number(size),
          ),
      (part) => holes.get(job.entry.id)?.get(part) ?? [],
      cutsInto(sheaf),
      isAsked("for-the-machine")
        ? (plan) => framesAskedFor(plan, seenFor(job))
        : undefined,
    );
  }
  say(`${sheaf.close()} crops of calibration`);
};

const tries = () => {
  const sheaf = sheafAt(option("out", "crops"));
  const category = option("category", "");
  for (const picture of shard(normalPictures())) {
    tryCrops(picture, category, cutsInto(sheaf));
  }
  say(`${sheaf.close()} crops of what is no known part`);
};

const choose = () => {
  const read = rest
    .filter((path) => path.endsWith(".json") && path !== option("out", ""))
    .flatMap((path) => readJson<Look[]>(path));
  const names = SMALLEST_FIRST.map((name) => `${name} nyn`);
  const pointed = pointedIn(read, names, "calibration", CLEAN);
  const told = Object.fromEntries(
    ["candle", "capsules", "cashew", "pcb1"].map((category) => {
      const own: Read = new Map(
        pointed.map(({ name, pictures }) => [
          name.split(" ")[0] ?? "",
          pictures.filter((one) => one.category === category),
        ]),
      );
      const choice = choiceOf(own);
      const rows = [...own].map(([name, pictures]) => {
        const within = pictures.flatMap((one) =>
          one.within === null ? [] : [one.within],
        );
        return `${name} ${pictures.filter(({ hit }) => hit).length} of ${pictures.length}${within.length > 0 ? `, ${(mean(within) ?? 0).toFixed(3)} within ${within.length}` : ""}`;
      });
      say(
        `${category}: ${rows.join("; ")}\n  folds ${choice.folds.map(({ best, taken }) => `${best} > ${taken}`).join(", ")}; all ${choice.all.best} > ${choice.all.taken}; taken ${choice.taken}`,
      );
      return [category, choice];
    }),
  );
  writeJson(option("out", "choice.json"), { choice: told, pointed });
};

const point = () => {
  const read = given().flatMap((path) => readJson<Look[]>(path));
  const points = [CLEAN, ...SPOILED].flatMap((condition) =>
    [false, true].flatMap((far) => {
      const own = read.filter(
        (look) =>
          look.condition === conditionName(condition) &&
          (look.size !== null) === far,
      );
      const names = [
        ...new Set(own.flatMap(({ found }) => Object.keys(found))),
      ];
      return pointedIn(own, names, "calibration", condition).map(
        (one): Point => ({ condition: conditionName(condition), far, ...one }),
      );
    }),
  );
  writeJson(option("out", "points.json"), points);
};

const keep = (path: string, read: Questions["read"]) => {
  const run = Number(option("run", ""));
  const lines = Object.entries(read).map(
    ([category, rows]) =>
      `"${category}": {\n${Object.entries(rows)
        .map(([key, row]) => `"${key}": ${JSON.stringify(row)}`)
        .join(",\n")}\n}`,
  );
  files.writeFileSync(
    path,
    `{\n"run": ${run},\n"read": {\n${lines.join(",\n")}\n}\n}\n`,
  );
};

const lightAgain = () => {
  const points = given().flatMap((path) => readJson<Point[]>(path));
  keep(
    option("out", LIGHT_AGAIN),
    Object.fromEntries(
      CATEGORIES.map((category) => [category, rowsFrom(points, category)]),
    ),
  );
};

const questions = () => {
  const points = given().flatMap((path) => readJson<Point[]>(path));
  const light = readJson<Questions>(LIGHT_AGAIN).read;
  const read = Object.fromEntries(
    CATEGORIES.map((category) => {
      const rows = rowsFrom(points, category);
      const used = new Set([
        ...answeredIn(rows, category).used,
        ...settledIn(rows, light[category] ?? {}, category).used,
      ]);
      return [
        category,
        Object.fromEntries(
          Object.entries(rows).filter(([key]) => used.has(key)),
        ),
      ] as const;
    }),
  );
  keep(option("out", QUESTIONS), read);
};

const print = (every: readonly Table[]) => {
  for (const table of every) {
    say(
      table
        .flatMap((row, i) => [
          `| ${row.join(" | ")} |`,
          ...(i === 0 ? [`|${" --- |".repeat(row.length)}`] : []),
        ])
        .join("\n"),
    );
    say("");
  }
};

const tables = () => {
  print([
    secondListTable(),
    questionTable(),
    lightTable(),
    conditionTable(),
    againTable(),
    runsTable(),
    ...everyTable(),
  ]);
};
const beside = () => {
  print(everyTableBeside());
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  fit,
  looks,
  inspect,
  learn,
  figures,
  points,
  "turns-of-boards": turnsOfBoards,
  time,
  verdicts,
  tries,
  choose,
  point,
  questions,
  "light-again": lightAgain,
  tables,
  beside,
  runs: () => {
    const runs = Object.entries(runsFrom()).map(
      ([category, run]) => `"${category}": ${JSON.stringify(run)}`,
    );
    files.writeFileSync(RUNS, `{\n${runs.join(",\n")}\n}\n`);
  },
  "what-runs": () => {
    say(runOf(option("category", "")).what);
  },
  "shapes-that-run": () => {
    say(shapesOf(runOf(option("category", ""))));
  },
  "asked-that-run": () => {
    const category = option("category", "");
    writeJson(option("out", "asked.json"), {
      [category]: askedOf(runOf(category)),
    });
  },
  shapes: () => {
    const asked = readJson<Record<string, readonly { setting: string }[]>>(
      "evals/results/verifier/asked.json",
    )[option("category", "")];
    say(
      [...new Set(asked?.map(({ setting }) => setting.split("-")[1]))].join(
        ",",
      ),
    );
  },
  conditions: () => {
    say(SPOILED.map(conditionName).join("\n"));
  },
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
