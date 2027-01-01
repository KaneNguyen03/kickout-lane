import {
  CONDITIONS,
  conditionName,
  cropOf,
  decodeJpeg,
  frameAt,
  pinsOf,
  prepare,
  squareOf,
  type Condition,
} from "@kickout-lane/core";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { files, host, readJson, writeJson } from "../sequences/system.ts";
import {
  MARGINS,
  addCrops,
  addCutouts,
  everyLook,
  fitCrops,
  inCrop,
  middleLooks,
} from "./crops.ts";
import { pointedIn, type Look } from "./hits.ts";
import { fitPictures, fitPlan, framesToFit, pinsUpOf } from "./pictures.ts";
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

const fit = () => {
  const sheaf = sheafAt(prefix());
  const pictures = shard(fitPictures().filter(ofCategory));
  for (const picture of pictures) {
    fitCrops(picture, CLEAN, sheaf);
  }
  say(`${sheaf.close()} crops of ${pictures.length} pictures of the fit`);
};

const jobs = (): readonly Job[] =>
  shard(
    entriesOf("calibration")
      .filter(ofCategory)
      .map((entry) => ({ entry, condition: CLEAN })),
  );

const WAYS = {
  crops: addCrops,
  cutouts: addCutouts,
} as const;

const looks = async () => {
  const sheaf = sheafAt(prefix());
  const pinsUp = pinsUpOf();
  const cut = WAYS[option("as", "crops") === "cutouts" ? "cutouts" : "crops"];
  const add: Parameters<typeof middleLooks>[2] = (image, named, boxes, up) => {
    cut(sheaf, image, named, boxes, up);
  };
  for (const job of jobs()) {
    const up = pinsUp.get(job.entry.id) === true;
    if (option("frames", "every") === "middle") {
      middleLooks(job, up, add);
    } else {
      await everyLook(job, "true", up, add);
    }
  }
  say(`${sheaf.close()} ${option("as", "crops")} of calibration`);
};

const turn = () => {
  const ways = {
    "a seventh of the blue": undefined,
    "40 of 255": (r: number, _: number, b: number) => b - r > 40,
    "20 of 255": (r: number, _: number, b: number) => b - r > 20,
    "a quarter of the blue": (r: number, _: number, b: number) =>
      b - r > 0.25 * Math.max(b, 1),
  };
  const right = new Map<string, [right: number, of: number, up: number]>();
  const boards = shard(
    fitPictures().filter(({ category }) => category === "pcb1"),
  );
  boards.forEach((picture, i) => {
    const spoiled = CONDITIONS.filter(
      (one) => one.kind !== "clean" && one.level !== "severe",
    );
    for (const condition of [CLEAN, spoiled[i % spoiled.length] ?? CLEAN]) {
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
          for (const [name, isBlue] of Object.entries(ways)) {
            const pins = pinsOf(crop, inCrop(box, square, false), isBlue);
            const isUp = pins !== null && pins.above > pins.below;
            const key = `${conditionName(condition)}, margin ${margin}, ${name}`;
            const own = right.get(key) ?? [0, 0, 0];
            right.set(key, [
              own[0] + (isUp === picture.pinsUp ? 1 : 0),
              own[1] + 1,
              own[2] + (picture.pinsUp ? 1 : 0),
            ]);
          }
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

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  fit,
  looks,
  turn,
  hits,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
