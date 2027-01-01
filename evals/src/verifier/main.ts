import {
  CONDITIONS,
  conditionName,
  streamOf,
  type Condition,
} from "@kickout-lane/core";
import { entriesOf, shardOf, type Job } from "../harness/choice.ts";
import { mean } from "../harness/statistics.ts";
import { files, host, readJson, writeJson } from "../sequences/system.ts";
import { SMALLEST_FIRST, choiceOf, type Read } from "./choose.ts";
import { addCrops, everyLook, fitCrops, type Cut } from "./crops.ts";
import { pointedIn, type Look } from "./hits.ts";
import {
  FIT_SEED,
  farOf,
  fitPictures,
  holesOf,
  normalPictures,
} from "./pictures.ts";
import { sheafAt, type Shape, type Sheaf } from "./sheaf.ts";

const [command = "", ...rest] = host.argv.slice(2);
const option = (name: string, fallback: string) =>
  rest[rest.indexOf(`--${name}`) + 1 || rest.length] ?? fallback;
const isAsked = (name: string) => rest.includes(`--${name}`);
const say = (text: string) => {
  files.writeFileSync(1, `${text}\n`);
};
const CLEAN: Condition = { kind: "clean" };
const SPOILED = CONDITIONS.filter(
  (one) => one.kind !== "clean" && one.level !== "severe",
);
const shard = <T>(all: readonly T[]) =>
  shardOf(all, Number(option("shard", "0")), Number(option("of", "1")));
const ofCategory = ({ category }: { readonly category: string }) =>
  option("category", category) === category;

const cutsInto = (sheaf: Sheaf): Cut => {
  const shapes = option("shapes", "box,square").split(",") as Shape[];
  return (image, named, boxes, further) => {
    addCrops(sheaf, shapes, image, named, boxes, further);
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
      fitCrops(picture, condition, cutsInto(sheaf));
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
      .map((entry) => ({ entry, condition })),
  );
};

const looks = async () => {
  const sheaf = sheafAt(option("out", "crops"));
  const holes = holesOf();
  for (const job of jobs()) {
    await everyLook(
      job,
      option("boxes", "true") === "bent" ? "bent" : "true",
      isAsked("far") ? [null, farOf(job.entry.category)] : [null],
      (part) => holes.get(job.entry.id)?.get(part) ?? [],
      cutsInto(sheaf),
    );
  }
  say(`${sheaf.close()} crops of calibration`);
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

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  fit,
  looks,
  choose,
};
const chosen = commands[command];
if (!chosen) {
  throw new Error(`say one of: ${Object.keys(commands).join(", ")}`);
}
await chosen();
