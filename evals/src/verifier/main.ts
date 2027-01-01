import {
  CONDITIONS,
  conditionName,
  cropOf,
  decodeJpeg,
  frameAt,
  liesPinsUp,
  prepare,
  squareOf,
  streamOf,
  type Condition,
} from "@kickout-lane/core";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { mean } from "../harness/statistics.ts";
import { files, host, readJson, writeJson } from "../sequences/system.ts";
import {
  MARGINS,
  addCrops,
  addCutouts,
  everyLook,
  fitCrops,
  inCrop,
  middleLooks,
  type Cut,
} from "./crops.ts";
import { SMALLEST_FIRST, choiceOf, foldOf, type Read } from "./choose.ts";
import { pointedIn, type Look } from "./hits.ts";
import {
  FIT_SEED,
  fitPictures,
  fitPlan,
  framesToFit,
  holesOf,
  normalPictures,
} from "./pictures.ts";
import { sheafAt } from "./sheaf.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const say = (text: string) => {
  files.writeFileSync(1, `${text}\n`);
};
const CLEAN: Condition = { kind: "clean" };
const shard = <T>(all: readonly T[]) =>
  shardOf(all, Number(option("shard", "0")), Number(option("of", "1")));
const ofCategory = ({ category }: { readonly category: string }) =>
  option("category", category) === category;
const prefix = () => option("out", "crops");

const SPOILED = CONDITIONS.filter(
  (one) => one.kind !== "clean" && one.level !== "severe",
);
const isAsked = (name: string) => rest.includes(`--${name}`);

const WAYS = {
  crops: addCrops,
  cutouts: addCutouts,
} as const;
const cutsInto = (sheaf: ReturnType<typeof sheafAt>): Cut => {
  const cut = WAYS[option("as", "crops") === "cutouts" ? "cutouts" : "crops"];
  return (image, named, boxes, further) => {
    cut(sheaf, image, named, boxes, further);
  };
};

const fit = () => {
  const sheaf = sheafAt(prefix());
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
    for (const condition of isAsked("spoiled") ? [CLEAN, spoiled] : [CLEAN]) {
      fitCrops(picture, condition, cutsInto(sheaf));
    }
  }
  say(`${sheaf.close()} crops of ${pictures.length} pictures of the fit`);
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
      .map((entry) => ({ entry, condition })),
  );
};

const looks = async () => {
  const sheaf = sheafAt(prefix());
  const holes = holesOf();
  const add = cutsInto(sheaf);
  for (const job of jobs()) {
    if (option("frames", "every") === "middle") {
      middleLooks(job, add);
    } else {
      await everyLook(
        job,
        option("boxes", "true") === "bent" ? "bent" : "true",
        (part) => holes.get(job.entry.id)?.get(part) ?? [],
        add,
      );
    }
  }
  say(`${sheaf.close()} ${option("as", "crops")} of calibration`);
};

const turn = () => {
  const right = new Map<string, readonly [right: number, of: number]>();
  const boards = shard(
    fitPictures().filter(({ category }) => category === "pcb1"),
  );
  boards.forEach((picture, i) => {
    for (const condition of [CLEAN, SPOILED[i % SPOILED.length] ?? CLEAN]) {
      const plan = fitPlan(picture, condition);
      const scaled = prepare(
        decodeJpeg(files.readFileSync(picture.file)),
        plan,
      );
      for (const index of framesToFit(plan, picture.parts)) {
        const { image, parts } = frameAt(
          plan,
          scaled,
          { parts: picture.parts, defects: [] },
          index,
        );
        const box = parts[0]?.box;
        if (!image || !box) {
          continue;
        }
        for (const margin of MARGINS) {
          const square = squareOf(box, margin);
          const crop = cropOf(image, square);
          const isUp = liesPinsUp(crop, inCrop(box, square, false));
          const key = `${conditionName(condition)}, margin ${margin}`;
          const [found, all] = right.get(key) ?? [0, 0];
          right.set(key, [found + (isUp === picture.pinsUp ? 1 : 0), all + 1]);
        }
      }
    }
  });
  writeJson(option("out", "turn.json"), Object.fromEntries(right));
};

const hits = () => {
  const read = rest
    .filter((path) => path.endsWith(".json") && path !== option("out", ""))
    .flatMap((path) => readJson<Look[]>(path));
  const names = [
    ...new Set(read.flatMap(({ found }) => Object.keys(found))),
  ].sort();
  const pointed = pointedIn(read, names, "calibration", CLEAN);
  for (const { name, pictures } of pointed) {
    const row = ["candle", "capsules", "cashew", "pcb1"].map((category) => {
      const own = pictures.filter((one) => one.category === category);
      const within = own.flatMap((one) =>
        one.within === null ? [] : [one.within],
      );
      const mean =
        within.reduce((sum, value) => sum + value, 0) / within.length;
      return `${category} ${own.filter(({ hit }) => hit).length} of ${own.length}${within.length > 0 ? `, ${mean.toFixed(3)} within ${within.length}` : ""}`;
    });
    say(`${name}: ${row.join("; ")}`);
  }
  writeJson(option("out", "pointed.json"), pointed);
};

const choose = () => {
  const read = rest
    .filter((path) => path.endsWith(".json") && path !== option("out", ""))
    .flatMap((path) => readJson<Look[]>(path));
  const pointed = pointedIn(read, SMALLEST_FIRST, "calibration", CLEAN);
  const told = Object.fromEntries(
    ["candle", "capsules", "cashew", "pcb1"].map((category) => {
      const own: Read = new Map(
        pointed.map(({ name, pictures }) => [
          name,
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

const folds = () => {
  writeJson(
    option("out", "folds.json"),
    Object.fromEntries(
      entriesOf("calibration").map(({ id, pair }) => [id, foldOf(pair)]),
    ),
  );
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  fit,
  looks,
  turn,
  hits,
  choose,
  folds,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
