import {
  conditionName,
  decodeJpeg,
  frameAt,
  planForCondition,
  prepare,
  settingsAt,
  type Condition,
  type Frame,
  type Placed,
  type Plan,
  type Rgb,
  type Settings,
} from "@kickout-lane/core";
import {
  pathSeed,
  sequenceId,
  sequenceSeed,
  shapeSeed,
  type Entry,
} from "./catalogue.ts";
import { files, hasher, now } from "./system.ts";

export const BORDER = 8;

const fixed = (value: number, digits = 3) => value.toFixed(digits);

const placedValues = ({ box, corners, visible }: Placed) => [
  ...[...box, ...corners.flat()].map((value) => fixed(value)),
  fixed(visible, 4),
];

export const truthLine = (frame: Frame) =>
  [
    frame.index,
    frame.micros,
    frame.dropped ? 1 : 0,
    ...frame.parts.flatMap(placedValues),
    "|",
    ...frame.defects.flatMap(placedValues),
  ].join(" ");

const borderPixels = (image: Rgb) => {
  const indices: number[] = [];
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      if (
        y < BORDER ||
        y >= image.height - BORDER ||
        x < BORDER ||
        x >= image.width - BORDER
      ) {
        indices.push(y * image.width + x);
      }
    }
  }
  return Int32Array.from(indices);
};

let ring: Int32Array | null = null;

const addBorder = (image: Rgb, sums: Float64Array) => {
  ring ??= borderPixels(image);
  for (let i = 0; i < ring.length; i += 1) {
    const at = (ring[i] ?? 0) * 3;
    for (let k = 0; k < 3; k += 1) {
      const v = image.data[at + k] ?? 0;
      sums[k] = (sums[k] ?? 0) + v;
      sums[3 + k] = (sums[3 + k] ?? 0) + v * v;
    }
  }
  sums[6] = (sums[6] ?? 0) + ring.length;
};

export const boxesOf = (entry: Entry) => ({
  parts: entry.parts,
  defects: entry.defects,
});

export const planFor = (entry: Entry, condition: Condition): Plan =>
  planForCondition(
    pathSeed(entry),
    sequenceSeed(entry, condition),
    entry,
    condition,
    shapeSeed(entry, condition),
  );

const stats = (values: readonly number[]) => {
  const mean = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
  const spread = Math.sqrt(
    values.reduce((a, b) => a + (b - mean) ** 2, 0) /
      Math.max(1, values.length),
  );
  return [mean, spread] as const;
};

export const degradationFeatures = (plan: Plan) => {
  const fields: (keyof Settings)[] = [
    "light",
    "exposure",
    "defocus",
    "noise",
    "quality",
    "glare",
  ];
  const perFrame = Array.from({ length: plan.path.frames }, (_, t) =>
    settingsAt(plan, t),
  );
  let longest = 0;
  let run = 0;
  for (const dropped of plan.dropped) {
    run = dropped ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return {
    ...Object.fromEntries(
      fields.flatMap((field) => {
        const [mean, spread] = stats(
          perFrame.map((settings) => settings[field]),
        );
        return [
          [`${field}_mean`, mean],
          [`${field}_spread`, spread],
        ];
      }),
    ),
    drops: plan.dropped.filter(Boolean).length / plan.dropped.length,
    longest_drop: longest,
    first_drop: plan.dropped.indexOf(true),
    spot_x: plan.spot.x,
    spot_y: plan.spot.y,
    spot_radius: plan.spot.radius,
    shake: plan.base.shake,
  };
};

export const pathFeatures = (plan: Plan) => ({
  direction: plan.path.direction,
  speed: plan.path.speed,
  wobble: plan.path.wobble,
  entry_y: plan.path.entryY,
  exit_y: plan.path.exitY,
  sway: plan.path.sway,
  tilt: plan.path.tilt,
  drift: plan.path.drift,
  scale: plan.path.scale,
  frames: plan.path.frames,
});

export type SequenceRecord = {
  readonly id: string;
  readonly set: string;
  readonly photo: string;
  readonly category: string;
  readonly label: string;
  readonly condition: string;
  readonly frames: number;
  readonly delivered: number;
  readonly sha256: string;
  readonly ms: number;
  readonly frame_sha256?: readonly (string | null)[];
  readonly features: Record<string, number>;
};

export const makeSequence = (
  entry: Entry,
  condition: Condition,
  photo: Rgb,
  options: {
    readonly perFrame?: boolean;
    readonly onFrame?: (frame: Frame) => void;
  } = {},
): SequenceRecord => {
  const start = now();
  const plan = planFor(entry, condition);
  const scaled = prepare(photo, plan);
  const boxes = boxesOf(entry);
  const digest = hasher();
  const truth: string[] = [];
  const sums = new Float64Array(7);
  const perFrame: (string | null)[] = [];
  let delivered = 0;
  for (let t = 0; t < plan.path.frames; t += 1) {
    const frame = frameAt(plan, scaled, boxes, t);
    truth.push(truthLine(frame));
    if (!frame.image) {
      perFrame.push(null);
      continue;
    }
    delivered += 1;
    options.onFrame?.(frame);
    digest.update(`${frame.index} ${frame.micros}\n`);
    digest.update(frame.image.data);
    addBorder(frame.image, sums);
    if (options.perFrame) {
      perFrame.push(
        hasher()
          .update(frame.image.data)
          .update(truthLine(frame))
          .digest("hex"),
      );
    }
  }
  digest.update(truth.join("\n"));
  const count = sums[6] || 1;
  const border = [0, 1, 2].flatMap((k) => {
    const mean = (sums[k] ?? 0) / count;
    return [
      mean,
      Math.sqrt(Math.max(0, (sums[3 + k] ?? 0) / count - mean * mean)),
    ];
  });
  return {
    id: sequenceId(entry, condition),
    set: entry.set,
    photo: entry.id,
    category: entry.category,
    label: entry.label,
    condition: conditionName(condition),
    frames: plan.path.frames,
    delivered,
    sha256: digest.digest("hex"),
    ms: now() - start,
    ...(options.perFrame ? { frame_sha256: perFrame } : {}),
    features: {
      ...pathFeatures(plan),
      ...degradationFeatures(plan),
      delivered,
      width: entry.width,
      height: entry.height,
      file_bytes: files.readFileSync(entry.file).length,
      border_r: border[0] ?? 0,
      border_r_spread: border[1] ?? 0,
      border_g: border[2] ?? 0,
      border_g_spread: border[3] ?? 0,
      border_b: border[4] ?? 0,
      border_b_spread: border[5] ?? 0,
    },
  };
};

export const decodeEntry = (entry: Entry) =>
  decodeJpeg(files.readFileSync(entry.file));
