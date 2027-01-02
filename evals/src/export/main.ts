import {
  FRAME,
  conditionName,
  lookByLight,
  type Condition,
  type Rgb,
} from "@kickout-lane/core";
import type { Seen } from "../evidence/seen.ts";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import { nearestRank } from "../harness/statistics.ts";
import { files, host, now, readJson } from "../sequences/system.ts";
import { CLEAN, SPOILED } from "../verifier/answered.ts";
import { everyLook } from "../verifier/crops.ts";
import type { Look } from "../verifier/hits.ts";
import { frozenRatio } from "../verifier/look/readers.ts";
import type { About } from "../verifier/sheaf.ts";
import {
  NUMBERS_A_CROP,
  besideOne,
  pythonsAnswer,
  together,
} from "./compare.ts";
import {
  CELLS,
  LIGHT,
  verifierOf,
  writeFiles,
  type Category,
} from "./files.ts";
import { FAULTS, bent } from "./faults.ts";
import { reportFrom, type Part } from "./report.ts";
import { ROWS, cropsInto, type Own, type Row } from "./rows.ts";
import { everyTable } from "./tables.ts";
import { wordsBeside, type Both } from "./words.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => {
  files.writeFileSync(1, `${text}\n`);
};
const oneOf = <T extends string>(name: string, all: readonly T[]): T => {
  const found = all.find((one) => one === option(name, all[0] ?? ""));
  if (!found) {
    throw new Error(`--${name} is one of: ${all.join(", ")}`);
  }
  return found;
};
const EVERY: readonly Condition[] = [CLEAN, ...SPOILED];
const category = (): Category => oneOf("category", LIGHT);
const row = (): Row => oneOf("row", ROWS);
const boxes = () => oneOf("boxes", ["true", "bent"] as const);
const condition = () =>
  EVERY.find(
    (one) =>
      conditionName(one) === oneOf("condition", EVERY.map(conditionName)),
  ) ?? CLEAN;
const jobs = (): readonly Job[] =>
  shardOf(
    entriesOf("calibration").filter((entry) => entry.category === category()),
    Number(option("shard", "0")),
    Number(option("of", "1")),
  ).map((entry) => ({ entry, condition: condition() }));
const at = () => option("at", "crops");

const seenIn = () => {
  const seen = new Map(
    readJson<readonly Seen[]>(option("seen", "")).map((one) => [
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

const crops = async () => {
  const own = await cropsInto(
    at(),
    row(),
    jobs(),
    boxes(),
    verifierOf(category()),
    row() === "looks" ? seenIn() : null,
  );
  files.writeFileSync(`${at()}-own.json`, JSON.stringify(own));
};

const linesOf = (path: string) =>
  files
    .readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => line !== "");

const beside = async () => {
  const [verifier, learned] = [verifierOf(category()), frozenRatio(category())];
  const abouts = linesOf(`${at()}.jsonl`).map(
    (line) => JSON.parse(line) as About,
  );
  const own = readJson<readonly Own[]>(`${at()}-own.json`);
  const looks = readJson<readonly Look[]>(`${at()}-python.json`);
  const pixels = files.readFileSync(`${at()}.bin`);
  const raw = files.readFileSync(`${at()}.f32`);
  const numbers = new Float32Array(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
  );
  if (
    own.length !== abouts.length ||
    looks.length !== abouts.length ||
    numbers.length !== abouts.length * NUMBERS_A_CROP
  ) {
    throw new Error(
      `${abouts.length} crops, ${own.length} answers, ${looks.length} readings`,
    );
  }
  let from = 0;
  const both = new Map<string, Both>();
  const tallies = abouts.map((about, i) => {
    const [width, height] = about.pixels;
    const crop: Rgb = {
      width,
      height,
      data: pixels.subarray(from, from + width * height * 3),
    };
    from += crop.data.length;
    const [look, mine] = [looks[i], own[i]];
    if (!look || !mine || look.picture !== mine.picture) {
      throw new Error(`crop ${i} has no reading of its own`);
    }
    const start = i * NUMBERS_A_CROP;
    const split = start + NUMBERS_A_CROP - CELLS;
    both.set(`${mine.picture} ${mine.frame} ${mine.at}`, {
      python: pythonsAnswer(look, mine, learned),
      typescript: mine.answer,
    });
    return besideOne(
      crop,
      {
        look,
        cells: numbers.subarray(start, split),
        heat: numbers.subarray(split, start + NUMBERS_A_CROP),
      },
      mine,
      verifier,
      learned,
    );
  });
  const words = [];
  if (row() === "looks") {
    const seen = seenIn();
    for (const job of jobs()) {
      words.push(
        ...(await wordsBeside(job, boxes(), seen(job), (frame, handed) => {
          const found = both.get(`${job.entry.id} ${frame} ${handed}`);
          if (!found) {
            throw new Error(`${job.entry.id} was not looked at in ${frame}`);
          }
          return found;
        })),
      );
    }
  }
  const part: Part = {
    row: row(),
    category: category(),
    condition: conditionName(condition()),
    boxes: boxes(),
    processor: option("processor", ""),
    tally: together(tallies),
    words: {
      numbers: words.reduce((sum, one) => sum + one.numbers, 0),
      looks: words.reduce((sum, one) => sum + one.looks, 0),
      changed: words.flatMap(({ changed }) => changed),
    },
  };
  files.writeFileSync(option("out", "part.json"), `${JSON.stringify(part)}\n`);
};

const report = () => {
  const parts = rest
    .filter((path) => /\/part-.*\.json$/.test(path))
    .map((path) => readJson<Part>(path));
  const told = reportFrom(
    parts,
    option("commit", ""),
    option("run", ""),
    ...(rest.includes("--few") ? [0] : []),
  );
  files.writeFileSync(
    option("out", "report.json"),
    `${JSON.stringify(told, null, 1)}\n`,
  );
  say(JSON.stringify(told, null, 1));
  if (told.red.length > 0) {
    throw new Error(`RED: ${told.red.join("; ")}`);
  }
};

const MEASURED = 300;
const WARMING = 30;
const time = async () => {
  const verifier = verifierOf(category());
  const taken: number[] = [];
  for (const job of jobs()) {
    if (taken.length >= MEASURED + WARMING) {
      break;
    }
    await everyLook(
      job,
      "true",
      [null],
      () => [],
      (image, named, all) => {
        const box = all[named.at];
        if (box) {
          const start = now();
          lookByLight(image, box, verifier);
          taken.push(now() - start);
        }
      },
    );
  }
  const own = taken.slice(WARMING, WARMING + MEASURED);
  say(
    JSON.stringify({
      category: category(),
      processor: option("processor", ""),
      frame: [FRAME.width, FRAME.height],
      crops: own.length,
      median: nearestRank(own, 0.5),
      p95: nearestRank(own, 0.95),
    }),
  );
};

const plant = () => {
  const folder = option("in", "");
  if (folder === "" || files.existsSync(`${folder}/.git`)) {
    throw new Error("a fault is planted in a copy without .git, never here");
  }
  const name = oneOf("fault", Object.keys(FAULTS) as (keyof typeof FAULTS)[]);
  const path = `${folder}/${FAULTS[name].file}`;
  files.writeFileSync(
    path,
    bent(files.readFileSync(path, "utf8"), FAULTS[name]),
  );
  say(`planted: ${name}`);
};

const tables = () => {
  say(
    everyTable()
      .map((table) =>
        [table[0] ?? [], (table[0] ?? []).map(() => "---"), ...table.slice(1)]
          .map((cells) => `| ${cells.join(" | ")} |`)
          .join("\n"),
      )
      .join("\n\n"),
  );
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  tables,
  faults: () => {
    say(Object.keys(FAULTS).join("\n"));
  },
  plant,
  files: writeFiles,
  conditions: () => {
    say(EVERY.map(conditionName).join("\n"));
  },
  crops,
  beside,
  report,
  time,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
