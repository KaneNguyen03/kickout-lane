import type { Condition } from "@kickout-lane/core";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { files, host, readJson, writeJson } from "../sequences/system.ts";
import {
  addCrops,
  addCutouts,
  everyLook,
  fitCrops,
  middleLooks,
} from "./crops.ts";
import { pointedIn, type Look } from "./hits.ts";
import { fitPictures, pinsUpOf } from "./pictures.ts";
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
  hits,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
