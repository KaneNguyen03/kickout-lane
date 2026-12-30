import {
  FRAME,
  KINDS,
  blank,
  clampByte,
  copyOf,
  glare,
  frameAt,
  jpegRoundTrip,
  levelValue,
  motionBlur,
  prepare,
  resample,
  sensorNoise,
  streamOf,
  type Condition,
  type Frame,
  type Plan,
  type QualityWord,
  type Rgb,
} from "@kickout-lane/core";
import { opaqueName } from "../harness/scenes.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { boxesOf, planFor } from "../sequences/make.ts";
import { sha256 } from "../sequences/system.ts";
import { readerOfFrames, type Read } from "./readings.ts";

const CLEAN: Condition = { kind: "clean" };
const EACH = 5;

export const convolved = (image: Rgb, taps: readonly number[]): Rgb => {
  const reach = (taps.length - 1) / 2;
  const along = (source: Rgb, dx: 0 | 1, dy: 0 | 1) => {
    const { width, height, data } = source;
    const out = blank(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        for (let k = 0; k < 3; k += 1) {
          let total = 0;
          for (let i = 0; i < taps.length; i += 1) {
            const px = Math.min(width - 1, Math.max(0, x + dx * (i - reach)));
            const py = Math.min(height - 1, Math.max(0, y + dy * (i - reach)));
            total += (taps[i] ?? 0) * (data[(py * width + px) * 3 + k] ?? 0);
          }
          out.data[(y * width + x) * 3 + k] = clampByte(total);
        }
      }
    }
    return out;
  };
  return along(along(image, 1, 0), 0, 1);
};

export const bell = (sigma: number) => {
  const reach = Math.ceil(3 * sigma);
  const raw = Array.from({ length: 2 * reach + 1 }, (_, i) =>
    Math.exp(-((i - reach) ** 2) / (2 * sigma * sigma)),
  );
  const total = raw.reduce((sum, value) => sum + value, 0);
  return raw.map((value) => value / total);
};

const compressedAt = (image: Rgb, scale: number) =>
  resample(
    jpegRoundTrip(
      resample(image, {
        width: Math.round(FRAME.width * scale),
        height: Math.round(FRAME.height * scale),
      }),
      levelValue("jpeg", "severe"),
    ),
    FRAME,
  );

type Fault = {
  readonly name: string;
  readonly right: readonly QualityWord[];
  readonly made: (image: Rgb, frame: Frame, plan: Plan) => Rgb;
};

const RAIL = { top: 24, bottom: 64, light: 236 } as const;
const WANDERS = { across: 60, down: 25, frames: 40 } as const;

export const OTHER_FAULTS: readonly Fault[] = [
  {
    name: "noise, then smeared as a phone's cleaning does",
    right: ["too noisy"],
    made: (image, { index }, { seed }) =>
      convolved(
        sensorNoise(
          image,
          levelValue("noise", "severe"),
          streamOf("otherwise", seed, index),
        ),
        [0.25, 0.5, 0.25],
      ),
  },
  {
    name: "compressed at 960 px, then enlarged",
    right: ["too compressed"],
    made: (image) => compressedAt(image, 0.75),
  },
  {
    name: "compressed at 1920 px, then reduced",
    right: ["too compressed"],
    made: (image) => compressedAt(image, 1.5),
  },
  {
    name: "blurred downwards, across the belt's travel",
    right: ["blurred", "moving"],
    made: (image, _, { path }) =>
      motionBlur(image, 0, path.speed * levelValue("motion", "severe")),
  },
  {
    name: "blurred softly, not by a disc",
    right: ["blurred"],
    made: (image) =>
      convolved(image, bell(levelValue("defocus", "severe") / 2)),
  },
  {
    name: "a lamp's reflection that wanders a little",
    right: ["too much glare"],
    made: (image, { index }, { spot }) => {
      const turn = (2 * Math.PI * index) / WANDERS.frames;
      return glare(
        image,
        {
          ...spot,
          x: spot.x + WANDERS.across * Math.sin(turn),
          y: spot.y + WANDERS.down * Math.cos(turn),
        },
        levelValue("glare", "severe"),
      );
    },
  },
  {
    name: "clean, with a white rail beside the belt",
    right: [],
    made: (image) => {
      const out = copyOf(image);
      out.data.fill(
        RAIL.light,
        RAIL.top * image.width * 3,
        RAIL.bottom * image.width * 3,
      );
      return out;
    },
  },
];

export const RIGHT_WORDS: Readonly<Record<string, readonly QualityWord[]>> = {
  dim: ["too dark"],
  motion: ["blurred", "moving"],
  defocus: ["blurred"],
  noise: ["too noisy"],
  jpeg: ["too compressed"],
  glare: ["too much glare"],
  shake: ["moving"],
};

export const onToTheEdge = (photo: Rgb): Rgb => {
  const across = 5;
  const down = 3;
  const { width, height } = photo;
  const out = blank(width * across, height * down);
  for (let y = 0; y < out.height; y += 1) {
    const row = Math.floor(y / height);
    const from =
      (row % 2 === 1 ? y % height : height - 1 - (y % height)) * width;
    for (let x = 0; x < out.width; x += 1) {
      const column = Math.floor(x / width);
      const at =
        (from + (column % 2 === 0 ? x % width : width - 1 - (x % width))) * 3;
      const to = (y * out.width + x) * 3;
      out.data[to] = photo.data[at] ?? 0;
      out.data[to + 1] = photo.data[at + 1] ?? 0;
      out.data[to + 2] = photo.data[at + 2] ?? 0;
    }
  }
  return out;
};

export const WITHOUT_BELT = "without our belt: ";
const beltless: readonly { name: string; condition: Condition }[] = [
  { name: `${WITHOUT_BELT}clean`, condition: CLEAN },
  ...KINDS.filter((kind) => kind !== "drops").map((kind) => ({
    name: `${WITHOUT_BELT}${kind}-severe`,
    condition: { kind, level: "severe" } as Condition,
  })),
];

export const sampleOf = (entries: readonly Entry[]) => {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const name = `${entry.category}/${entry.label}`;
    groups.set(name, [...(groups.get(name) ?? []), entry]);
  }
  const order = ({ id }: Entry) => sha256(`kickout-lane-otherwise-1:${id}`);
  return [...groups.values()].flatMap((group) =>
    [...group].sort((a, b) => (order(a) < order(b) ? -1 : 1)).slice(0, EACH),
  );
};

export const OTHER_NAMES = [
  ...OTHER_FAULTS.map(({ name }) => name),
  ...beltless.map(({ name }) => name),
];

export const conditionOf = (name: string): Condition =>
  beltless.find((item) => item.name === name)?.condition ?? CLEAN;

export const readOtherwise = (entry: Entry, name: string, photo: Rgb): Read => {
  const fault = OTHER_FAULTS.find((item) => item.name === name);
  const condition = conditionOf(name);
  const plan = planFor(entry, condition);
  const scaled = prepare(photo, plan);
  const shown = fault ? scaled : onToTheEdge(scaled);
  const boxes = boxesOf(entry);
  const reader = readerOfFrames();
  for (let t = 0; t < plan.path.frames; t += 1) {
    const frame = frameAt(plan, shown, boxes, t);
    reader.onFrame(
      frame.image && fault
        ? {
            ...frame,
            image: fault.made(frame.image, frame, plan),
          }
        : frame,
    );
  }
  return {
    sequence: opaqueName(entry, condition),
    set: entry.set,
    id: entry.id,
    condition: name,
    sha256: null,
    ...reader.read(),
  };
};
