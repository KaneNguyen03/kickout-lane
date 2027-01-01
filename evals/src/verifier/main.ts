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
import { pointedIn, type Look, type Pointed } from "./hits.ts";
import {
  FIT_SEED,
  farOf,
  fitPictures,
  holesOf,
  normalPictures,
} from "./pictures.ts";
import {
  allAnswers,
  averaged,
  lettersOf,
  type Difference,
  type Where,
} from "./questions.ts";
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
      .filter(({ label }) => label === "anomaly" || !isAsked("defective"))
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

const given = () =>
  rest.filter(
    (path, i) => path.endsWith(".json") && !rest[i - 1]?.startsWith("--"),
  );

type Point = {
  readonly condition: string;
  readonly far: boolean;
  readonly name: string;
  readonly pictures: readonly Pointed[];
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

const questions = () => {
  const points = given().flatMap((path) => readJson<Point[]>(path));
  const choices = readJson<{
    readonly choice: Readonly<Record<string, ReturnType<typeof choiceOf>>>;
  }>(option("choice", "evals/results/verifier/second-list.json")).choice;
  const told = Object.fromEntries(
    Object.entries(choices).map(([category, { folds, taken }]) => {
      const expected = entriesOf("calibration").filter(
        (entry) => entry.category === category && entry.label === "anomaly",
      );
      const readAt = (name: string, condition: Condition, far: boolean) => {
        const own = new Map(
          points
            .filter(
              (one) =>
                one.name === name &&
                one.condition === conditionName(condition) &&
                one.far === far,
            )
            .flatMap(({ pictures }) => pictures)
            .map((picture) => [picture.picture, picture]),
        );
        return expected.map(({ id }) => {
          const picture = own.get(id);
          if (!picture) {
            throw new Error(
              `${name} was not read on ${id}, ${conditionName(condition)}${far ? ", far" : ""}`,
            );
          }
          return picture;
        });
      };
      const kept = new Map<string, ReturnType<typeof averaged>>();
      const read = (name: string, where: Where) => {
        const key = `${name} ${where}`;
        const known =
          kept.get(key) ??
          averaged(
            where === "spoiled"
              ? SPOILED.map((condition) => readAt(name, condition, false))
              : [readAt(name, CLEAN, where === "far")],
          );
        kept.set(key, known);
        return known;
      };
      const answers = allAnswers(
        (setting, asked, where) =>
          read(`${setting} ${lettersOf(asked)}`, where),
        folds.map((fold) => fold.taken),
        taken,
      );
      const shown = ({ gain, error }: Difference) =>
        `${gain.toFixed(3)} (${error.toFixed(3)})`;
      for (const [fold, one] of answers.folds.entries()) {
        say(
          `${category} ${fold} ${one.setting}: spoiled ${shown(one.told.noisy)}, clean ${shown(one.told.clean)}; own size ${shown(one.told.sizes)}; light ${shown(one.told.light)}: ${lettersOf(one.answers)}`,
        );
      }
      say(
        `${category} taken: ${answers.taken.setting} ${lettersOf(answers.taken.answers)}`,
      );
      return [category, answers];
    }),
  );
  writeJson(option("out", "answers.json"), told);
};

const commands: Readonly<Record<string, () => void | Promise<void>>> = {
  fit,
  looks,
  choose,
  point,
  questions,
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
