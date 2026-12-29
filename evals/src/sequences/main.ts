import {
  ANCHORS,
  BELT,
  CONDITIONS,
  FRAME,
  KINDS,
  LEVELS,
  conditionName,
  defocus,
  frameAt,
  jpegRoundTrip,
  levelValue,
  motionBlur,
  prepare,
  sensorNoise,
  streamOf,
  type Kind,
  type Rgb,
} from "@kickout-lane/core";
import {
  BASE,
  SUBSET_SEED,
  SUBSET_SIZE,
  calibrationEntries,
  subsetOf,
  testEntries,
  type Entry,
} from "./catalogue.ts";
import {
  boxesOf,
  decodeEntry,
  makeSequence,
  planFor,
  type SequenceRecord,
} from "./make.ts";
import { encodePng } from "./png.ts";
import { sheetFor } from "./sheets.ts";
import { files, host, readJson, writeJson } from "./system.ts";

const args = host.argv.slice(2);
const command = args[0] ?? "";
const option = (name: string, fallback = "") => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? fallback : (args[at + 1] ?? fallback);
};
const rest = () => {
  const out: string[] = [];
  for (let i = 1; i < args.length; i += 1) {
    const value = args[i] ?? "";
    if (value.startsWith("--")) {
      i += 1;
      continue;
    }
    out.push(value);
  }
  return out;
};

const manifestImages = () =>
  readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
    "data/manifest.json",
  ).images;
const tests = () =>
  testEntries(readJson("data/pack/pack.json"), manifestImages());
const calibrations = () =>
  calibrationEntries(
    readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
      "data/manifest.json",
    ).images,
  );

const entriesOf = (set: string): Entry[] =>
  set === "test"
    ? tests()
    : set === "calibration"
      ? calibrations()
      : [...tests(), ...calibrations()];

export const sampleEntries = (entries: readonly Entry[]) => {
  const subset = subsetOf(entries);
  const chosen: Entry[] = [];
  for (const category of ["candle", "capsules", "cashew", "pcb1"]) {
    const id = subset.find((name) => name.startsWith(`${category}/anomaly/`));
    const entry = entries.find((item) => item.id === id);
    if (entry) {
      chosen.push(entry);
    }
  }
  return chosen;
};

const hash = () => {
  const entries = entriesOf(option("set", "test"));
  const shard = Number(option("shard", "0"));
  const of = Number(option("of", "1"));
  const limit = Number(option("photos", String(entries.length)));
  const records: SequenceRecord[] = [];
  entries.slice(0, limit).forEach((entry, index) => {
    if (index % of !== shard) {
      return;
    }
    const photo = decodeEntry(entry);
    for (const condition of CONDITIONS) {
      records.push(makeSequence(entry, condition, photo));
    }
  });
  writeJson(option("out", "sequences-shard.json"), records);
};

const sample = () => {
  const records: SequenceRecord[] = [];
  const limit = Number(option("photos", "4"));
  for (const entry of sampleEntries(tests()).slice(0, limit)) {
    const photo = decodeEntry(entry);
    for (const condition of CONDITIONS) {
      records.push(makeSequence(entry, condition, photo, { perFrame: true }));
    }
  }
  writeJson(option("out", "sequences-sample.json"), records);
};

const merge = () => {
  const records = rest().flatMap((path) => readJson<SequenceRecord[]>(path));
  const byPhoto = new Map<string, SequenceRecord[]>();
  for (const record of records) {
    const key = `${record.set}/${record.photo}`;
    byPhoto.set(key, [...(byPhoto.get(key) ?? []), record]);
  }
  const entries = entriesOf("all");
  const madeFiles = new Map<string, string>();
  for (const item of readJson<{ id: string; sha256: string }[]>(
    "data/pack/pack.json",
  )) {
    madeFiles.set(`test/${item.id}`, item.sha256);
  }
  const calibrationList = option("calibration");
  if (calibrationList) {
    for (const item of readJson<{ id: string; sha256: string }[]>(
      calibrationList,
    )) {
      madeFiles.set(`calibration/${item.id}`, item.sha256);
    }
  }
  const setOf = (set: string) =>
    entries
      .filter((entry) => entry.set === set)
      .map((entry) => {
        const own = byPhoto.get(`${set}/${entry.id}`) ?? [];
        return {
          id: entry.id,
          key: entry.key,
          file_sha256: madeFiles.get(`${set}/${entry.id}`) ?? null,
          frames: own[0]?.frames ?? null,
          sequences: Object.fromEntries(
            CONDITIONS.map((condition) => {
              const found = own.find(
                (record) => record.condition === conditionName(condition),
              );
              return [
                conditionName(condition),
                found ? [found.delivered, found.sha256] : null,
              ];
            }),
          ),
        };
      });
  writeJson(option("out", "data/sequences.json"), {
    format: 1,
    base: BASE,
    frame: FRAME,
    belt: BELT,
    conditions: CONDITIONS.map(conditionName),
    anchors: ANCHORS,
    subset: {
      seed: SUBSET_SEED,
      per_category_and_label: SUBSET_SIZE,
      test: subsetOf(entries),
    },
    sets: { test: setOf("test"), calibration: setOf("calibration") },
  });
  const features = option("features");
  if (features) {
    writeJson(
      features,
      records.map((record) => ({
        id: record.id,
        set: record.set,
        photo: record.photo,
        category: record.category,
        label: record.label,
        condition: record.condition,
        ms: record.ms,
        features: record.features,
      })),
    );
  }
};

const sheets = () => {
  const folder = option("out", "data/extracted/sheets");
  files.mkdirSync(folder, { recursive: true });
  const entries = tests();
  const subset = subsetOf(entries);
  const nth = Number(option("nth", "1"));
  const kinds = option("kinds", KINDS.join(",")).split(",");
  const rows = ["candle", "capsules", "cashew", "pcb1"].map((category) => {
    const id = subset.filter((name) => name.startsWith(`${category}/anomaly/`))[
      nth - 1
    ];
    const entry = entries.find((item) => item.id === id);
    if (!entry) {
      throw new Error(`no anomalous ${category} picture in the subset`);
    }
    return { entry, photo: decodeEntry(entry) };
  });
  const keys = [];
  for (const kind of KINDS.filter((name) => kinds.includes(name))) {
    for (const blind of [true, false]) {
      const { image, key } = sheetFor(kind, rows, blind);
      files.writeFileSync(
        `${folder}/${kind}${blind ? "-blind" : "-levels"}.png`,
        encodePng(image),
      );
      if (blind) {
        keys.push(key);
      }
    }
  }
  writeJson(`${folder}/key.json`, keys);
};

const frames = () => {
  const folder = option("out", "data/extracted/frames");
  files.mkdirSync(folder, { recursive: true });
  const id = option("photo", "cashew/normal/016");
  const name = option("condition", "clean");
  const entry = tests().find((item) => item.id === id);
  const condition = CONDITIONS.find((item) => conditionName(item) === name);
  if (!entry || !condition) {
    throw new Error(`no photograph ${id} or no condition ${name}`);
  }
  const plan = planFor(entry, condition);
  const scaled = prepare(decodeEntry(entry), plan);
  const count = Math.min(Number(option("count", "45")), plan.path.frames);
  const first = Math.floor((plan.path.frames - count) / 2);
  for (let t = first; t < first + count; t += 1) {
    const { image } = frameAt(plan, scaled, boxesOf(entry), t);
    if (image) {
      files.writeFileSync(
        `${folder}/${String(t).padStart(4, "0")}.png`,
        encodePng(image),
      );
    }
  }
};

const anotherHand = () => {
  const folder = option("out", "data/extracted/another-hand");
  files.mkdirSync(folder, { recursive: true });
  const entries = tests();
  const subset = subsetOf(entries);
  const crops = [];
  const outputs = [];
  for (const category of ["candle", "capsules", "cashew", "pcb1"]) {
    const id = subset.find((name) => name.startsWith(`${category}/anomaly/`));
    const entry = entries.find((item) => item.id === id);
    if (!entry) {
      continue;
    }
    const photo = decodeEntry(entry);
    const width = 320;
    const height = 240;
    const left = Math.floor((photo.width - width) / 16) * 8;
    const top = Math.floor((photo.height - height) / 16) * 8;
    const data = new Uint8Array(width * height * 3);
    for (let y = 0; y < height; y += 1) {
      data.set(
        photo.data.subarray(
          ((top + y) * photo.width + left) * 3,
          ((top + y) * photo.width + left + width) * 3,
        ),
        y * width * 3,
      );
    }
    const clean: Rgb = { width, height, data };
    const name = category;
    files.writeFileSync(`${folder}/${name}-clean.rgb`, clean.data);
    crops.push({ name, id: entry.id, width, height });
    for (const level of LEVELS) {
      const made: Record<string, Rgb> = {
        jpeg: jpegRoundTrip(clean, levelValue("jpeg", level)),
        noise: sensorNoise(
          clean,
          levelValue("noise", level),
          streamOf("another-hand", name, level),
        ),
        defocus: defocus(clean, levelValue("defocus", level)),
        motion: motionBlur(clean, 20 * levelValue("motion", level), 0),
      };
      for (const [kind, image] of Object.entries(made)) {
        const file = `${name}-${kind}-${level}.rgb`;
        files.writeFileSync(`${folder}/${file}`, image.data);
        outputs.push({
          crop: name,
          kind,
          level,
          value:
            kind === "motion"
              ? 20 * levelValue("motion", level)
              : levelValue(kind as Kind, level),
          file,
        });
      }
    }
  }
  writeJson(`${folder}/index.json`, { crops, outputs });
};

const commands: Record<string, () => void> = {
  hash,
  sample,
  merge,
  sheets,
  frames,
  "another-hand": anotherHand,
};
const run = commands[command];
if (!run) {
  host.exitCode = 2;
  throw new Error(
    `usage: main.ts ${Object.keys(commands).join("|")} [options]`,
  );
}
run();
