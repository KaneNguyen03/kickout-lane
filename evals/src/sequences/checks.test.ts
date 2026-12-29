import { describe, expect, it } from "vitest";
import {
  ANCHORS,
  FRAME,
  KINDS,
  LEVELS,
  NONE,
  defocus,
  dim,
  frameAt,
  jpegRoundTrip,
  levelValue,
  motionBlur,
  place,
  planOf,
  planPose,
  photoScale,
  prepare,
  render,
  resample,
  sensorNoise,
  settingsAt,
  streamOf,
  glare,
  type Box,
  type Kind,
  type Plan,
  type Rgb,
} from "@kickout-lane/core";
import {
  calibrationEntries,
  pathSeed,
  sequenceSeed,
  testEntries,
  type Entry,
} from "./catalogue.ts";
import {
  anchorsRise,
  beltColourNear,
  beltIsBlind,
  blurFitsMotion,
  blurFollows,
  brightBox,
  dropsVary,
  keepsSomething,
  laplacianVariance,
  meanSquaredError,
  noiseDiffers,
  persists,
  residual,
  sameAcrossLabels,
  setsApart,
  squarePhoto,
  strictlyRises,
  timesHoldGaps,
  truthMatches,
  wholeInView,
} from "./checks.ts";
import { decodeEntry, planFor } from "./make.ts";
import { readJson } from "./system.ts";

const images = readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
  "data/manifest.json",
).images;
const entries = testEntries(readJson("data/pack/pack.json"), images);
const calibration = calibrationEntries(
  readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
    "data/manifest.json",
  ).images,
);

const plansFor = (
  kind: Kind | "clean",
  level: (typeof LEVELS)[number] = "moderate",
) =>
  entries.map((entry) => ({
    entry,
    plan: planFor(entry, kind === "clean" ? { kind } : { kind, level }),
  }));

const texture = (width = 320, height = 180): Rgb => {
  const random = streamOf("checks", "texture");
  const data = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i += 1) {
    const v = 40 + random.integer(180);
    data[i * 3] = v;
    data[i * 3 + 1] = v;
    data[i * 3 + 2] = v;
  }
  return { width, height, data };
};

const midPartY = (entry: Entry, plan: Plan) => {
  const t = Math.floor(plan.path.frames / 2);
  const pose = planPose(plan, t);
  const scale = photoScale(entry.height, plan.path);
  const size = {
    width: Math.round(entry.width * scale),
    height: Math.round(entry.height * scale),
  };
  const ys = entry.parts.map((box) => {
    const placed = place(box, scale, size, pose);
    return placed.box[1] + placed.box[3] / 2;
  });
  return ys.reduce((a, b) => a + b, 0) / Math.max(1, ys.length);
};

const photoCrop = (): Rgb => {
  const entry =
    entries.find((item) => item.id === "cashew/anomaly/038") ?? entries[0];
  if (!entry) {
    throw new Error("no entry");
  }
  const photo = decodeEntry(entry);
  const width = 320;
  const height = 180;
  const left = Math.floor((photo.width - width) / 2);
  const top = Math.floor((photo.height - height) / 2);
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
  return { width, height, data };
};

const realCrop = photoCrop();

describe("the fifteen broken generators, each caught", () => {
  it("1. a degradation that begins anew in each frame", () => {
    const plan = plansFor("dim")[0]?.plan;
    if (!plan) {
      throw new Error("no plan");
    }
    const held = Array.from(
      { length: plan.path.frames },
      (_, t) => settingsAt(plan, t).light,
    );
    const anew = held.map(
      (_, t) => plan.base.light * (1 + 0.06 * streamOf("anew", t).normal()),
    );
    expect(persists(held).ok).toBe(true);
    expect(persists(anew).ok).toBe(false);
  });

  it("2. blur across the motion", () => {
    const sharp = texture();
    expect(blurFollows(sharp, motionBlur(sharp, 12, 1.5), 12, 1.5).ok).toBe(
      true,
    );
    expect(blurFollows(sharp, motionBlur(sharp, 1.5, 12), 12, 1.5).ok).toBe(
      false,
    );
  });

  it("3. noise from one seed for all sequences", () => {
    const clean = texture();
    const [first, second] = plansFor("noise").map(({ plan }) => plan);
    if (!first || !second) {
      throw new Error("no plans");
    }
    const own = (plan: Plan) =>
      residual(sensorNoise(clean, 14, streamOf(plan.seed, "noise", 5)), clean);
    const shared = residual(
      sensorNoise(clean, 14, streamOf("one seed", 5)),
      clean,
    );
    expect(noiseDiffers(own(first), own(second)).ok).toBe(true);
    expect(noiseDiffers(shared, shared).ok).toBe(false);
  });

  it("4. a level that saturates", () => {
    const clean = realCrop;
    const apply: Record<string, (value: number) => Rgb> = {
      dim: (value) => dim(clean, value, streamOf("level", "dim")),
      motion: (value) => motionBlur(clean, 20 * value, 0),
      defocus: (value) => defocus(clean, value),
      noise: (value) => sensorNoise(clean, value, streamOf("level", "noise")),
      jpeg: (value) => jpegRoundTrip(clean, value),
      glare: (value) => glare(clean, { x: 160, y: 90, radius: 60 }, value),
    };
    for (const [kind, make] of Object.entries(apply)) {
      const values = LEVELS.map((level) => levelValue(kind as Kind, level));
      const damage = values.map((value) =>
        meanSquaredError(make(value), clean),
      );
      expect(strictlyRises(damage).ok, kind).toBe(true);
      expect(keepsSomething(make(values[2] ?? 0), clean).ok, kind).toBe(true);
      const saturated = [values[0], values[2], values[2]].map((value) =>
        meanSquaredError(make(value ?? 0), clean),
      );
      expect(strictlyRises(saturated).ok, kind).toBe(false);
    }
    expect(keepsSomething(dim(clean, 0.0005, streamOf("dark")), clean).ok).toBe(
      false,
    );
    for (const kind of KINDS) {
      expect(anchorsRise(kind).ok, kind).toBe(true);
    }
    const blurs = [0, 2, 4, 8].map((radius) =>
      laplacianVariance(defocus(clean, radius)),
    );
    expect(strictlyRises(blurs.map((v) => -v)).ok).toBe(true);
  });

  it("5. anomalous photographs always placed lower in the frame", () => {
    const real = plansFor("clean").map(({ entry, plan }) => ({
      label: entry.label,
      value: midPartY(entry, plan),
    }));
    const lowered = plansFor("clean").map(({ entry, plan }) => ({
      label: entry.label,
      value: midPartY(entry, plan) + (entry.label === "anomaly" ? 40 : 0),
    }));
    expect(sameAcrossLabels(real, "height of the parts").ok).toBe(true);
    expect(sameAcrossLabels(lowered, "height of the parts").ok).toBe(false);
  });

  it("6. a frame dropped in every sequence at the same place", () => {
    const real = plansFor("drops").map(({ plan }) => plan.dropped);
    const fixed = real.map((schedule) =>
      schedule.map((_, index) => index === 10),
    );
    expect(dropsVary(real).ok).toBe(true);
    expect(dropsVary(fixed).ok).toBe(false);
  });

  const squareCase = (tilt: number) => {
    const entry = entries[0];
    if (!entry) {
      throw new Error("no entry");
    }
    const box: Box = [300, 200, 120, 90];
    const photo = squarePhoto(entry.width, entry.height, box);
    const plan = planOf(pathSeed(entry), "square", entry, NONE);
    const tilted: Plan = { ...plan, path: { ...plan.path, tilt } };
    const scaled = prepare(photo, tilted);
    const t = Math.floor(tilted.path.frames / 2);
    const pose = planPose(tilted, t);
    const frame = render(scaled, pose);
    const scale = photoScale(entry.height, tilted.path);
    return { box, frame, scale, scaled, pose, entry };
  };

  it("7. the defect's place shifted by the resize", () => {
    const { box, frame, scale, scaled, pose } = squareCase(0);
    const seen = brightBox(frame);
    expect(truthMatches(seen, place(box, scale, scaled, pose)).ok).toBe(true);
    expect(truthMatches(seen, place(box, 1, scaled, pose)).ok).toBe(false);
  });

  it("8. a path whose speed depends on the label", () => {
    const real = plansFor("clean").map(({ entry, plan }) => ({
      label: entry.label,
      value: plan.path.speed,
    }));
    const faster = real.map((item) => ({
      ...item,
      value: item.value * (item.label === "anomaly" ? 1.15 : 1),
    }));
    expect(sameAcrossLabels(real, "speed").ok).toBe(true);
    expect(sameAcrossLabels(faster, "speed").ok).toBe(false);
  });

  it("9. a belt that shows the photograph's own cloth", () => {
    const [a, b] = [entries[0], entries[150]];
    if (!a || !b) {
      throw new Error("no entries");
    }
    const plan = planOf(pathSeed(a), "belt", a, NONE);
    const pose = planPose(plan, Math.floor(plan.path.frames / 2));
    const photoA = resample(squarePhoto(a.width, a.height, [0, 0, 1, 1]), 0.6);
    const photoB = resample(squarePhoto(b.width, b.height, [0, 0, 1, 1]), 0.6);
    photoB.data.fill(200);
    const first = render(photoA, pose);
    const second = render(photoB, pose);
    const outside = (x: number, y: number) =>
      beltColourNear(first, x, y) && y < 30;
    expect(beltIsBlind(first, second, outside).ok).toBe(true);
    const tinted = {
      ...second,
      data: second.data.map((v, i) =>
        outside(
          Math.floor(i / 3) % FRAME.width,
          Math.floor(i / 3 / FRAME.width),
        )
          ? 200
          : v,
      ),
    };
    expect(beltIsBlind(first, tinted, outside).ok).toBe(false);
  });

  it("10. truth boxes that ignore the rotation", () => {
    const { box, frame, scale, scaled, pose } = squareCase(0.07);
    const seen = brightBox(frame);
    expect(truthMatches(seen, place(box, scale, scaled, pose)).ok).toBe(true);
    expect(
      truthMatches(seen, place(box, scale, scaled, { ...pose, angle: 0 })).ok,
    ).toBe(false);
  });

  it("11. a generator that is not deterministic", () => {
    const entry = entries[3];
    if (!entry) {
      throw new Error("no entry");
    }
    const photo = squarePhoto(entry.width, entry.height, [100, 100, 50, 50]);
    const plan = planFor(entry, { kind: "noise", level: "mild" });
    const scaled = prepare(photo, plan);
    const original = Math.random;
    Math.random = () => {
      throw new Error("Math.random was called");
    };
    try {
      const once = frameAt(plan, scaled, { parts: [], defects: [] }, 20).image;
      const twice = frameAt(plan, scaled, { parts: [], defects: [] }, 20).image;
      expect(
        once && twice && once.data.every((v, i) => v === twice.data[i]),
      ).toBe(true);
    } finally {
      Math.random = original;
    }
    const careless = () => {
      const image = frameAt(plan, scaled, { parts: [], defects: [] }, 20).image;
      return image
        ? image.data.map((v) =>
            Math.min(255, v + Math.floor(Math.random() * 2)),
          )
        : null;
    };
    const a = careless();
    const b = careless();
    expect(a && b && a.every((v, i) => v === b[i])).toBe(false);
  });

  it("12. calibration and test sharing a seed or a path", () => {
    const pick = (entry: Entry) => ({
      seed: sequenceSeed(entry, { kind: "clean" }),
      path: pathSeed(entry),
      photo: entry.key,
    });
    expect(setsApart(entries.map(pick), calibration.map(pick)).ok).toBe(true);
    const careless = (entry: Entry) => ({
      ...pick(entry),
      seed: sequenceSeed({ ...entry, set: "test" }, { kind: "clean" }),
      path: pathSeed({ ...entry, set: "test" }),
    });
    const shared = calibration.map((entry, i) => ({
      ...careless(entry),
      photo: entries[i % entries.length]?.key ?? "",
    }));
    expect(
      setsApart(
        entries.map(pick),
        shared.map((item, i) => ({
          ...item,
          seed: pick(entries[i % entries.length] ?? (entries[0] as Entry)).seed,
        })),
      ).ok,
    ).toBe(false);
  });

  it("13. a blur whose length ignores the speed", () => {
    const frames = plansFor("motion")
      .slice(0, 40)
      .flatMap(({ entry, plan }) =>
        [10, 30, 50].map((t) => {
          const frame = frameAt(
            plan,
            { width: 1, height: 1, data: new Uint8Array(3) },
            { parts: [], defects: [] },
            t,
            false,
          );
          const step = Math.hypot(
            planPose(plan, t + 0.5).x - planPose(plan, t - 0.5).x,
            planPose(plan, t + 0.5).y - planPose(plan, t - 0.5).y,
          );
          return {
            blur: frame.blur,
            step,
            exposure: frame.settings.exposure,
            entry,
          };
        }),
      );
    expect(blurFitsMotion(frames).ok).toBe(true);
    const constant = frames.map((frame) => ({
      ...frame,
      blur: [10, 0] as const,
    }));
    expect(blurFitsMotion(constant).ok).toBe(false);
  });

  it("14. dropped frames hidden by numbering the delivered ones again", () => {
    const { plan } = plansFor("drops", "severe")[5] ?? {};
    if (!plan) {
      throw new Error("no plan");
    }
    const all = Array.from({ length: plan.path.frames }, (_, t) =>
      frameAt(
        plan,
        { width: 1, height: 1, data: new Uint8Array(3) },
        { parts: [], defects: [] },
        t,
        false,
      ),
    );
    const delivered = all.filter((frame) => !frame.dropped);
    expect(timesHoldGaps(delivered, plan.dropped).ok).toBe(true);
    const renumbered = delivered.map((frame, i) => ({
      ...frame,
      index: i,
      micros: Math.round((i * 1_000_000) / FRAME.fps),
    }));
    expect(timesHoldGaps(renumbered, plan.dropped).ok).toBe(false);
  });

  it("15. a JPEG level that ignores its quality", () => {
    const clean = realCrop;
    const levels = LEVELS.map((level) =>
      meanSquaredError(jpegRoundTrip(clean, levelValue("jpeg", level)), clean),
    );
    expect(strictlyRises(levels).ok).toBe(true);
    const ignored = LEVELS.map(() =>
      meanSquaredError(jpegRoundTrip(clean, 90), clean),
    );
    expect(strictlyRises(ignored).ok).toBe(false);
  });
});

describe("the paths", () => {
  it("show every part wholly in view for at least ten frames", () => {
    const visible = plansFor("clean")
      .slice(0, 60)
      .flatMap(({ entry, plan }) => {
        const scale = photoScale(entry.height, plan.path);
        const size = {
          width: Math.round(entry.width * scale),
          height: Math.round(entry.height * scale),
        };
        return entry.parts.map((box) =>
          Array.from(
            { length: plan.path.frames },
            (_, t) => place(box, scale, size, planPose(plan, t)).visible,
          ),
        );
      });
    expect(wholeInView(visible).ok).toBe(true);
  });

  it("keep the level anchors that the sheets were set by", () => {
    expect(ANCHORS).toEqual({
      dim: [1, 0.35, 0.12, 0.04],
      motion: [0, 0.3, 0.6, 1],
      defocus: [0, 2, 4, 8],
      noise: [0, 6, 18, 30],
      jpeg: [100, 30, 8, 4],
      glare: [0, 0.35, 0.6, 0.85],
      drops: [0, 0.05, 0.15, 0.35],
      shake: [0, 4, 10, 24],
    });
  });
});
