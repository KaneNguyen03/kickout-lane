import { describe, expect, it } from "vitest";
import {
  ANCHORS,
  CONDITIONS,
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
  poseAt,
  prepare,
  render,
  resample,
  sensorNoise,
  settingsAt,
  shakeAt,
  streamOf,
  swingAt,
  glare,
  type Box,
  type Condition,
  type Frame,
  type Kind,
  type Plan,
  type Point,
  type Rgb,
} from "@kickout-lane/core";
import {
  calibrationEntries,
  pathSeed,
  scaledBox,
  sequenceSeed,
  shapeSeed,
  targetSize,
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
  brightShare,
  burstsHold,
  dropsVary,
  findMark,
  flat,
  keepsSomething,
  laplacianVariance,
  markedPhoto,
  marksStand,
  meanSquaredError,
  noiseDiffers,
  noiseFollows,
  persists,
  residual,
  sameAcrossLabels,
  sameBytes,
  setsApart,
  sharesAgree,
  squarePhoto,
  strictlyRises,
  timesHoldGaps,
  truthMatches,
  wholeInView,
} from "./checks.ts";
import { boxesOf, decodeEntry, planFor } from "./make.ts";
import { readJson } from "./system.ts";

const images = readJson<{ images: Parameters<typeof calibrationEntries>[0] }>(
  "data/manifest.json",
).images;
const entries = testEntries(readJson("data/pack/pack.json"), images);
const calibration = calibrationEntries(images);

const plansFor = (
  kind: Kind | "clean",
  level: (typeof LEVELS)[number] = "moderate",
) =>
  entries.map((entry) => ({
    entry,
    plan: planFor(entry, kind === "clean" ? { kind } : { kind, level }),
  }));

const NO_BOXES = { parts: [], defects: [] };

const everyIndex = (plan: Plan) =>
  Array.from({ length: plan.path.frames }, (_, t) => t);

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
  const ys = frameAt(plan, null, boxesOf(entry), t).parts.map(
    ({ box }) => box[1] + box[3] / 2,
  );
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

describe("fifteen broken generators, each caught", () => {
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
    return { box, frame, photo, scaled, pose };
  };

  it("7. the defect's place shifted by the resize", () => {
    const { box, frame, photo, scaled, pose } = squareCase(0);
    const seen = brightBox(frame);
    expect(truthMatches(seen, place(box, photo, scaled, pose)).ok).toBe(true);
    expect(truthMatches(seen, place(box, scaled, scaled, pose)).ok).toBe(false);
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
    const size = { width: 600, height: 550 };
    const photoA = resample(squarePhoto(a.width, a.height, [0, 0, 1, 1]), size);
    const photoB = resample(squarePhoto(b.width, b.height, [0, 0, 1, 1]), size);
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
    const { box, frame, photo, scaled, pose } = squareCase(0.07);
    const seen = brightBox(frame);
    expect(truthMatches(seen, place(box, photo, scaled, pose)).ok).toBe(true);
    expect(
      truthMatches(seen, place(box, photo, scaled, { ...pose, angle: 0 })).ok,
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
      const once = frameAt(plan, scaled, NO_BOXES, 20).image;
      const twice = frameAt(plan, scaled, NO_BOXES, 20).image;
      expect(
        once && twice && once.data.every((v, i) => v === twice.data[i]),
      ).toBe(true);
    } finally {
      Math.random = original;
    }
    const careless = () => {
      const image = frameAt(plan, scaled, NO_BOXES, 20).image;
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
          const frame = frameAt(plan, null, NO_BOXES, t);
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
      frameAt(plan, null, NO_BOXES, t),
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

const HALF = 10;

const centresOf = (frame: Frame, of: "parts" | "defects" = "parts") =>
  frame[of].map(({ corners }): Point => [
    corners.reduce((total, [x]) => total + x, 0) / corners.length,
    corners.reduce((total, [, y]) => total + y, 0) / corners.length,
  ]);

type Ruler = { readonly inset: number; readonly reach: number };

const markedViews = (
  entry: Entry,
  condition: Condition,
  { inset, reach }: Ruler,
) => {
  const { width, height } = entry;
  const marks: Point[] = [
    [inset, inset],
    [width - inset, inset],
    [width - inset, height - inset],
    [inset, height - inset],
    [width / 2, height / 2],
  ];
  const marked = marks.map(([x, y]): Box => [
    x - HALF,
    y - HALF,
    2 * HALF,
    2 * HALF,
  ]);
  const boxes = { parts: marked, defects: marked };
  const plan = planFor(entry, condition);
  const scaled = prepare(markedPhoto(width, height, marks), plan);
  const inView = ([x, y]: Point) =>
    Math.min(x, FRAME.width - x, y, FRAME.height - y) > reach + 2;
  const truths = everyIndex(plan)
    .map((t) => frameAt(plan, null, boxes, t))
    .filter((frame) => !frame.dropped);
  const chosen = new Set(
    marks.flatMap((_, mark) => {
      const seen = truths.filter((frame) => {
        const centre = centresOf(frame)[mark];
        return centre !== undefined && inView(centre);
      });
      return [seen[0], seen[seen.length >> 1], seen[seen.length - 1]].flatMap(
        (frame) => (frame ? [frame.index] : []),
      );
    }),
  );
  const views = [...chosen].map((t) => {
    const frame = frameAt(plan, scaled, boxes, t);
    return centresOf(frame).flatMap((centre, mark) => {
      if (!frame.image || !inView(centre)) {
        return [];
      }
      const seen =
        findMark(frame.image, centre, reach) ?? ([Infinity, 0] as const);
      return [{ frame, mark, seen }];
    });
  });
  return { plan, scaled, boxes, views: views.flat() };
};

type Marked = ReturnType<typeof markedViews>;

const against = (
  cases: readonly Marked[],
  truthOf: (marked: Marked, frame: Frame) => readonly Point[],
) =>
  marksStand(
    cases.flatMap((marked) =>
      marked.views.map(({ frame, mark, seen }) => ({
        frame: frame.index,
        mark,
        seen,
        told: truthOf(marked, frame)[mark] ?? ([0, 0] as const),
      })),
    ),
  );

const moved =
  (dx: number) =>
  (_: Marked, frame: Frame): readonly Point[] =>
    centresOf(frame).map(([x, y]) => [x + dx, y]);

const atTime =
  (late: number) =>
  ({ plan, scaled, boxes }: Marked, { micros }: Frame): readonly Point[] => {
    const t = ((micros + late) * FRAME.fps) / 1_000_000;
    const pose = poseAt(plan.path, plan.photo, t, shakeAt(plan, t));
    return boxes.parts.map(([x, y, w, h]) => {
      const { corners } = place([x, y, w, h], plan.photo, scaled, pose);
      const [first, , third] = corners;
      return [
        ((first?.[0] ?? 0) + (third?.[0] ?? 0)) / 2,
        ((first?.[1] ?? 0) + (third?.[1] ?? 0)) / 2,
      ];
    });
  };

const onePerCategory = [7, 107, 207, 307].flatMap((i) => entries[i] ?? []);

describe("the truth stands where and when the pixels stand", () => {
  const sharp = { inset: 30, reach: 14 };
  const spread = { inset: 90, reach: 28 };

  it.each<[string, Condition, number, Ruler]>([
    ["clean", { kind: "clean" }, 4, sharp],
    ["shake", { kind: "shake", level: "severe" }, 4, sharp],
    ["motion", { kind: "motion", level: "severe" }, 1, spread],
    ["defocus", { kind: "defocus", level: "severe" }, 1, spread],
    ["drops", { kind: "drops", level: "severe" }, 1, sharp],
  ])(
    "16 to 18. a truth half a pixel off, three pixels off or a frame late: %s",
    (_, condition, count, ruler) => {
      const cases = onePerCategory
        .slice(0, count)
        .map((entry) => markedViews(entry, condition, ruler));
      const real = against(cases, (__, frame) => centresOf(frame));
      expect(real.ok, real.why).toBe(true);
      const defects = against(cases, (__, frame) =>
        centresOf(frame, "defects"),
      );
      expect(defects.ok, defects.why).toBe(true);
      const withoutPixels = against(cases, ({ plan, boxes }, frame) =>
        centresOf(frameAt(plan, null, boxes, frame.index), "defects"),
      );
      expect(withoutPixels.ok, withoutPixels.why).toBe(true);
      expect(against(cases, moved(0.5)).ok).toBe(false);
      expect(against(cases, moved(3)).ok).toBe(false);
      expect(
        against(cases, ({ plan, boxes }, frame) =>
          centresOf(frameAt(plan, null, boxes, frame.index - 1)),
        ).ok,
      ).toBe(false);
      const unrounded = against(cases, ({ plan, scaled, boxes }, frame) => {
        const scale = photoScale(plan.photo.height, plan.path);
        const exact = {
          width: scaled.width / scale,
          height: scaled.height / scale,
        };
        return centresOf({
          ...frame,
          parts: boxes.parts.map((box) =>
            place(box, exact, scaled, frame.pose),
          ),
        });
      });
      expect(unrounded.ok, unrounded.why).toBe(false);
      expect(against(cases, atTime(0)).ok).toBe(true);
      expect(against(cases, atTime(33_333)).ok).toBe(false);
    },
  );

  it("a dropped frame's truth is that moment's, as in the clean sequence", () => {
    const cases = plansFor("drops", "severe").slice(0, 20);
    const gaps = cases.flatMap(({ entry, plan }) => {
      const clean = planFor(entry, { kind: "clean" });
      const truth = (from: Plan, t: number) => {
        const { parts, defects } = frameAt(from, null, boxesOf(entry), t);
        return JSON.stringify([parts, defects]);
      };
      return everyIndex(plan)
        .filter((t) => t > 0 && plan.dropped[t])
        .map((t) => ({
          real: truth(plan, t) === truth(clean, t),
          stale: truth(plan, t - 1) === truth(clean, t),
        }));
    });
    expect(gaps.length).toBeGreaterThan(100);
    expect(gaps.every(({ real }) => real)).toBe(true);
    expect(gaps.some(({ stale }) => stale)).toBe(false);
  });

  it("the truth asked for without pixels is the truth given with them", () => {
    const told = (plan: Plan, entry: Entry, scaled: Rgb | null, t: number) => {
      const frame = frameAt(plan, scaled, boxesOf(entry), t);
      return JSON.stringify({ ...frame, image: null });
    };
    const pairs = onePerCategory.flatMap((entry) => {
      const plan = planFor(entry, { kind: "shake", level: "severe" });
      const scaled = prepare(flat(40, entry.width, entry.height), plan);
      const last = plan.path.frames - 1;
      return [0, last >> 1, last].map((t) => ({
        given: told(plan, entry, scaled, t),
        asked: told(plan, entry, null, t),
        before: told(plan, entry, null, t - 1),
      }));
    });
    expect(pairs.length).toBe(12);
    expect(pairs.every(({ given, asked }) => given === asked)).toBe(true);
    expect(pairs.some(({ given, before }) => given === before)).toBe(false);
  });

  it.each([
    [
      "left and right",
      [400, 300, 40, 300],
      (plan: Plan, step: number) => planPose(plan, step / 4),
    ],
    [
      "top and bottom",
      [300, 400, 300, 40],
      (plan: Plan, step: number) => ({
        ...planPose(plan, 0),
        x: FRAME.width / 2,
        y: 4 * step - FRAME.height / 2,
      }),
    ],
  ] as const)(
    "the share in view is the share of the box's own pixels, cut at the %s",
    (_, bar, poseOf) => {
      const [entry] = entries;
      if (!entry) {
        throw new Error("no entry");
      }
      const box: Box = [...bar];
      const base = planOf(pathSeed(entry), "share", entry, NONE);
      const plan: Plan = { ...base, path: { ...base.path, tilt: 0.07 } };
      const scaled = prepare(squarePhoto(entry.width, entry.height, box), plan);
      const area =
        ((box[2] * scaled.width) / entry.width) *
        ((box[3] * scaled.height) / entry.height);
      const poses = Array.from({ length: plan.path.frames * 4 }, (__, step) =>
        poseOf(plan, step),
      );
      const pairs = poses.flatMap((pose) => {
        const told = place(box, entry, scaled, pose);
        if (told.visible <= 0 || told.visible >= 1) {
          return [];
        }
        const [x, y, w, h] = told.box;
        const within = (from: number, size: number, limit: number) =>
          (Math.min(limit, from + size) - Math.max(0, from)) /
          Math.max(1, size);
        return [
          {
            seen: brightShare(render(scaled, pose), area),
            told: told.visible,
            upright: within(x, w, FRAME.width) * within(y, h, FRAME.height),
          },
        ];
      });
      expect(pairs.length).toBeGreaterThan(5);
      const real = sharesAgree(pairs);
      expect(real.ok, real.why).toBe(true);
      expect(
        sharesAgree(pairs.map(({ seen, upright }) => ({ seen, told: upright })))
          .ok,
      ).toBe(false);
    },
  );

  it("a picture of another size than its plan's is refused", () => {
    const [entry] = entries;
    if (!entry) {
      throw new Error("no entry");
    }
    const plan = planFor(entry, { kind: "clean" });
    expect(() =>
      prepare(flat(40, entry.width, entry.height), plan),
    ).not.toThrow();
    expect(() =>
      prepare(flat(40, entry.width, entry.height - 1), plan),
    ).toThrow("its plan");
  });

  it("the belt moves with the photograph's travel, to the pixel", () => {
    const [entry] = entries;
    if (!entry) {
      throw new Error("no entry");
    }
    const plan = planFor(entry, { kind: "clean" });
    const speck = flat(40, 8, 8);
    const [first, second] = [40, 41].map((t) => planPose(plan, t));
    if (!first || !second) {
      throw new Error("no poses");
    }
    const grain = (image: Rgb, x: number) =>
      image.data[(5 * image.width + x) * 3];
    const shiftOf = (before: Rgb, after: Rgb) =>
      Array.from({ length: 81 }, (_, i) => i - 40).find((shift) =>
        Array.from({ length: 900 }, (_, i) => i + 100).every(
          (x) => grain(before, x) === grain(after, x + shift),
        ),
      );
    const travel = second.x - first.x;
    const at = render(speck, first);
    const moved = shiftOf(at, render(speck, second));
    const still = shiftOf(at, render(speck, { ...second, beltX: first.beltX }));
    expect(Math.abs((moved ?? Infinity) - travel)).toBeLessThan(1);
    expect(Math.abs((still ?? Infinity) - travel)).toBeGreaterThan(1);
  });

  it("the calibration's boxes are reckoned as the pack's were", () => {
    const manifest = new Map(images.map((image) => [image.id, image]));
    const reckoned = (scale: typeof scaledBox) =>
      entries.map(({ id, width, height, parts, defects }) => {
        const image = manifest.get(id);
        if (!image) {
          return false;
        }
        const source = [image.width, image.height] as const;
        const size = targetSize(image.width, image.height);
        const boxes = (
          list: readonly { box: (typeof image.defects)[number]["box"] }[],
        ) => list.map(({ box }) => scale(box, source, size));
        return (
          JSON.stringify([size, boxes(image.parts), boxes(image.defects)]) ===
          JSON.stringify([[width, height], parts, defects])
        );
      });
    expect(reckoned(scaledBox).every(Boolean)).toBe(true);
    const nearest: typeof scaledBox = ([x, y, w, h], source, size) => [
      Math.round((x * size[0]) / source[0]),
      Math.round((y * size[1]) / source[1]),
      Math.round((w * size[0]) / source[0]),
      Math.round((h * size[1]) / source[1]),
    ];
    expect(reckoned(nearest).every(Boolean)).toBe(false);
  });
});

describe("what the page says of the noise, the order, the bursts and the pairs", () => {
  const shot = (value: number) => 18 ** 2 * ((0.6 * value) / 128 + 0.63 ** 2);
  const plainNoise = (image: Rgb, change: (value: number) => number) => ({
    ...image,
    data: image.data.map(change),
  });

  it("19. noise that does not grow with the signal", () => {
    const levels = [64, 128, 192];
    const same = (value: number) => value;
    const real = noiseFollows(
      (image) => sensorNoise(image, 18, streamOf("flat")),
      same,
      shot,
      levels,
    );
    expect(real.ok, real.why).toBe(true);
    const random = streamOf("flat");
    const even = (image: Rgb) =>
      plainNoise(image, (value) => value + 18 * random.normal());
    expect(noiseFollows(even, same, shot, levels).ok).toBe(false);
  });

  it("20. the same noise in every frame", () => {
    const entry = onePerCategory[0];
    if (!entry) {
      throw new Error("no entry");
    }
    const photo = decodeEntry(entry);
    const noisy = planFor(entry, { kind: "noise", level: "moderate" });
    const clean = planFor(entry, { kind: "clean" });
    const scaled = prepare(photo, clean);
    const image = (plan: Plan, t: number) =>
      frameAt(plan, scaled, NO_BOXES, t).image ?? flat(0);
    const still = [40, 41].map((t) => image(clean, t));
    const [first, second] = still.map((frame, i) =>
      residual(image(noisy, 40 + i), frame),
    );
    const [a, b] = still.map((frame) =>
      residual(sensorNoise(frame, 18, streamOf("one")), frame),
    );
    if (!first || !second || !a || !b) {
      throw new Error("no frames");
    }
    expect(noiseDiffers(first, second).ok).toBe(true);
    expect(noiseDiffers(a, b).ok).toBe(false);
  });

  it("21. noise that wraps round at white", () => {
    const darkest = (image: Rgb) => image.data.reduce((a, b) => Math.min(a, b));
    const floor = 255 - 6 * Math.sqrt(shot(255));
    expect(
      darkest(sensorNoise(flat(255), 18, streamOf("white"))),
    ).toBeGreaterThan(floor);
    const random = streamOf("white");
    const wrapped = plainNoise(
      flat(255),
      (value) => (value + Math.round(18 * random.normal())) & 255,
    );
    expect(darkest(wrapped)).toBeLessThan(floor);
  });

  it("22. JPEG before the noise, or any other two steps changed about", () => {
    const entry = onePerCategory[0];
    if (!entry) {
      throw new Error("no entry");
    }
    const plan = planOf(pathSeed(entry), "order", entry, {
      light: 0.35,
      exposure: 0.6,
      defocus: 2,
      noise: 18,
      quality: 8,
      glare: 0.6,
      drops: 0,
      shake: 10,
    });
    const t = Math.floor(plan.path.frames / 2);
    const scaled = prepare(decodeEntry(entry), plan);
    const frame = frameAt(plan, scaled, NO_BOXES, t);
    const { settings, blur, pose } = frame;
    const steps: ((image: Rgb) => Rgb)[] = [
      (image) => motionBlur(image, blur[0], blur[1]),
      (image) => defocus(image, settings.defocus),
      (image) => dim(image, settings.light, streamOf(plan.seed, "dim", t)),
      (image) => glare(image, plan.spot, settings.glare),
      (image) =>
        sensorNoise(image, settings.noise, streamOf(plan.seed, "noise", t)),
      (image) => jpegRoundTrip(image, settings.quality),
    ];
    const start = render(scaled, pose);
    const made = (order: typeof steps) =>
      order.reduce((image, step) => step(image), start);
    expect(sameBytes(frame.image, made(steps)).ok).toBe(true);
    for (let i = 0; i + 1 < steps.length; i += 1) {
      const swapped = [
        ...steps.slice(0, i),
        ...steps.slice(i, i + 2).reverse(),
        ...steps.slice(i + 2),
      ];
      expect(sameBytes(frame.image, made(swapped)).ok, `step ${i}`).toBe(false);
    }
  });

  it.each([
    ["mild", 0.05, 1.3],
    ["moderate", 0.15, 1.9],
    ["severe", 0.35, 3.1],
  ] as const)(
    "23. drops one by one, without bursts: %s",
    (level, rate, burst) => {
      const schedules = [...entries, ...calibration].map(
        (entry) => planFor(entry, { kind: "drops", level }).dropped,
      );
      const real = burstsHold(schedules, rate, burst);
      expect(real.ok, real.why).toBe(true);
      const random = streamOf("one by one");
      const single = schedules.map((schedule) =>
        schedule.map(() => random.uniform() < rate),
      );
      expect(burstsHold(single, rate, burst).ok).toBe(false);
    },
  );

  it("24. dim light that only darkens", () => {
    const light = 0.35;
    const meanAt = (value: number) => value * light ** 0.7;
    const varianceAt = (value: number) =>
      light ** -0.6 * ((value * light) / 2 + 1.44);
    const levels = [96, 160, 224];
    const real = noiseFollows(
      (image) => dim(image, light, streamOf("dusk")),
      meanAt,
      varianceAt,
      levels,
    );
    expect(real.ok, real.why).toBe(true);
    const darkened = (image: Rgb) => plainNoise(image, meanAt);
    expect(noiseFollows(darkened, meanAt, varianceAt, levels).ok).toBe(false);
  });

  it("25. paths and shapes keyed by photograph, or shapes by level", () => {
    const byId = new Map(
      [...entries, ...calibration].map((entry) => [entry.id, entry]),
    );
    const pairs = images.flatMap(({ id, partner }) => {
      const first = byId.get(id);
      const second = byId.get(partner ?? "");
      return first && second ? [[first, second] as const] : [];
    });
    expect(pairs.length).toBe(399);
    const shape = (entry: Entry, condition: Condition) => {
      const { path, swing, shake, spot } = planFor(entry, condition);
      return JSON.stringify([
        pathSeed(entry),
        shapeSeed(entry, condition),
        path,
        swing,
        shake,
        spot,
      ]);
    };
    const shared = (keyed: (entry: Entry) => Entry) =>
      pairs.map(([first, second]) =>
        CONDITIONS.every(
          (condition) =>
            shape(keyed(first), condition) === shape(keyed(second), condition),
        ),
      );
    expect(shared((entry) => entry).every(Boolean)).toBe(true);
    const own = (entry: Entry) => ({ ...entry, pair: entry.key });
    expect(shared(own).some(Boolean)).toBe(false);
    const shapes = (seed: typeof shapeSeed) =>
      KINDS.map(
        (kind) =>
          new Set(
            LEVELS.map((level) => seed(entries[0] as Entry, { kind, level })),
          ).size,
      );
    expect(shapes(shape).every((n) => n === 1)).toBe(true);
    expect(shapes(sequenceSeed).every((n) => n === 1)).toBe(false);
  });

  it("26. a shutter open longer than a frame at the swing's peak", () => {
    const peaks = plansFor("motion", "severe").map(({ plan }) => {
      const swings = everyIndex(plan).map((t) => swingAt(plan.swing, t));
      const share = plan.swingShare.exposure ?? 0;
      return {
        real: Math.max(
          ...everyIndex(plan).map((t) => settingsAt(plan, t).exposure),
        ),
        unbounded: plan.base.exposure * (1 + share * Math.max(...swings)),
      };
    });
    expect(peaks.every(({ real }) => real <= 1)).toBe(true);
    expect(peaks.every(({ unbounded }) => unbounded <= 1)).toBe(false);
  });
});

describe("the paths", () => {
  it("show every part wholly in view for at least ten frames", () => {
    const visible = plansFor("clean")
      .slice(0, 60)
      .flatMap(({ entry, plan }) => {
        const frames = everyIndex(plan).map((t) =>
          frameAt(plan, null, boxesOf(entry), t),
        );
        return entry.parts.map((_, i) =>
          frames.map(({ parts }) => parts[i]?.visible ?? 0),
        );
      });
    expect(wholeInView(visible).ok).toBe(true);
  });

  it("keep the level anchors that the sheets were set by", () => {
    expect(ANCHORS).toEqual({
      dim: [1, 0.35, 0.12, 0.04],
      motion: [0, 0.3, 0.6, 1],
      defocus: [0, 2, 4, 8],
      noise: [0, 10, 18, 30],
      jpeg: [100, 15, 8, 4],
      glare: [0, 0.35, 0.6, 0.85],
      drops: [0, 0.05, 0.15, 0.35],
      shake: [0, 4, 10, 24],
    });
  });
});
