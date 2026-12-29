import {
  KINDS,
  LEVELS,
  NONE,
  defocus,
  dim,
  dropScheduleOf,
  glare,
  glareSpotOf,
  jpegRoundTrip,
  levelValue,
  motionBlur,
  sensorNoise,
  shakeMotionOf,
  swingAt,
  swingOf,
  fieldOf,
  type GlareSpot,
  type Kind,
  type Level,
  type Settings,
  type ShakeMotion,
  type Swing,
} from "./degrade.ts";
import type { Rgb } from "./image.ts";
import { streamOf } from "./random.ts";
import {
  FRAME,
  STILL,
  pathOf,
  place,
  poseAt,
  render,
  resample,
  scaledSize,
  type Box,
  type Path,
  type Placed,
  type Pose,
  type Shake,
  type Size,
} from "./scene.ts";

export type Condition =
  { readonly kind: "clean" } | { readonly kind: Kind; readonly level: Level };

export const conditionName = (condition: Condition) =>
  condition.kind === "clean" ? "clean" : `${condition.kind}-${condition.level}`;

export const CONDITIONS: readonly Condition[] = [
  { kind: "clean" },
  ...KINDS.flatMap((kind) => LEVELS.map((level) => ({ kind, level }))),
];

const SWING: Record<Kind, number> = {
  dim: 0.06,
  motion: 0.05,
  defocus: 0.1,
  noise: 0.1,
  jpeg: 0.1,
  glare: 0.1,
  drops: 0,
  shake: 0,
};

export type Plan = {
  readonly path: Path;
  readonly photo: Size;
  readonly base: Settings;
  readonly swing: Swing;
  readonly swingShare: Partial<Record<keyof Settings, number>>;
  readonly dropped: readonly boolean[];
  readonly shake: ShakeMotion;
  readonly spot: GlareSpot;
  readonly seed: string;
};

export const planOf = (
  pathSeed: string,
  seed: string,
  photo: Size,
  base: Settings,
  swingShare: Partial<Record<keyof Settings, number>> = {},
  shapeSeed = seed,
): Plan => {
  const path = pathOf(streamOf(pathSeed), photo);
  const random = streamOf(shapeSeed, "plan");
  const swing = swingOf(random);
  const shake = shakeMotionOf(random);
  const spot = glareSpotOf(random, FRAME.width, FRAME.height);
  const dropped = dropScheduleOf(random, path.frames, base.drops);
  return { path, photo, base, swing, swingShare, dropped, shake, spot, seed };
};

export const planForCondition = (
  pathSeed: string,
  seed: string,
  photo: Size,
  condition: Condition,
  shapeSeed = seed,
): Plan => {
  if (condition.kind === "clean") {
    return planOf(pathSeed, seed, photo, NONE, {}, shapeSeed);
  }
  const field = fieldOf(condition.kind);
  return planOf(
    pathSeed,
    seed,
    photo,
    { ...NONE, [field]: levelValue(condition.kind, condition.level) },
    { [field]: SWING[condition.kind] },
    shapeSeed,
  );
};

export const settingsAt = (plan: Plan, t: number): Settings => {
  const sway = swingAt(plan.swing, t);
  const vary = (field: keyof Settings) =>
    plan.base[field] * (1 + (plan.swingShare[field] ?? 0) * sway);
  return {
    light: Math.min(1, vary("light")),
    exposure: Math.min(1, Math.max(0, vary("exposure"))),
    defocus: Math.max(0, vary("defocus")),
    noise: Math.max(0, vary("noise")),
    quality: Math.min(100, Math.max(1, Math.round(vary("quality")))),
    glare: Math.min(1, Math.max(0, vary("glare"))),
    drops: plan.base.drops,
    shake: plan.base.shake,
  };
};

export const shakeAt = (plan: Plan, t: number): Shake =>
  plan.base.shake <= 0
    ? STILL
    : {
        dx: plan.base.shake * swingAt(plan.shake.x, t),
        dy: plan.base.shake * swingAt(plan.shake.y, t),
        angle:
          plan.base.shake *
          0.05 *
          (Math.PI / 180) *
          swingAt(plan.shake.turn, t),
      };

export const planPose = (plan: Plan, t: number): Pose =>
  poseAt(plan.path, plan.photo, t, shakeAt(plan, t));

export type Frame = {
  readonly index: number;
  readonly micros: number;
  readonly dropped: boolean;
  readonly pose: Pose;
  readonly settings: Settings;
  readonly blur: readonly [number, number];
  readonly parts: readonly Placed[];
  readonly defects: readonly Placed[];
  readonly image: Rgb | null;
};

export const prepare = (photo: Rgb, plan: Plan): Rgb => {
  const { width, height } = plan.photo;
  if (photo.width !== width || photo.height !== height) {
    throw new Error(
      `the picture is ${photo.width} x ${photo.height}, its plan ${width} x ${height}`,
    );
  }
  return resample(photo, scaledSize(photo, plan.path));
};

export const frameAt = (
  plan: Plan,
  scaled: Rgb | null,
  boxes: { readonly parts: readonly Box[]; readonly defects: readonly Box[] },
  index: number,
): Frame => {
  const settings = settingsAt(plan, index);
  const pose = planPose(plan, index);
  const size = scaled ?? scaledSize(plan.photo, plan.path);
  const before = planPose(plan, index - settings.exposure / 2);
  const after = planPose(plan, index + settings.exposure / 2);
  const blur = [after.x - before.x, after.y - before.y] as const;
  const dropped = plan.dropped[index] ?? false;
  const parts = boxes.parts.map((box) => place(box, plan.photo, size, pose));
  const defects = boxes.defects.map((box) =>
    place(box, plan.photo, size, pose),
  );
  const micros = Math.round((index * 1_000_000) / FRAME.fps);
  if (!scaled || dropped) {
    return {
      index,
      micros,
      dropped,
      pose,
      settings,
      blur,
      parts,
      defects,
      image: null,
    };
  }
  let image = render(scaled, pose);
  image = motionBlur(image, blur[0], blur[1]);
  image = defocus(image, settings.defocus);
  image = dim(image, settings.light, streamOf(plan.seed, "dim", index));
  image = glare(image, plan.spot, settings.glare);
  image = sensorNoise(
    image,
    settings.noise,
    streamOf(plan.seed, "noise", index),
  );
  image = jpegRoundTrip(image, settings.quality);
  return {
    index,
    micros,
    dropped,
    pose,
    settings,
    blur,
    parts,
    defects,
    image,
  };
};
