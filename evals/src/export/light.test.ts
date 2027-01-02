import {
  FRAME,
  STRANGE,
  answerFrom,
  asPythonKeepsIt,
  blank,
  heatOf,
  labOf,
  lightOf,
  lightVerifier,
  lookByLight,
  plainCrop,
  plainRegion,
  readingFrom,
  streamOf,
  turned,
  type Box,
  type LightFile,
  type Rgb,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { files, hasher, readJson } from "../sequences/system.ts";
import { addCrops } from "../verifier/crops.ts";
import { toldOf } from "../verifier/learned.ts";
import { frozenRatio } from "../verifier/look/readers.ts";
import type { About } from "../verifier/sheaf.ts";
import { PICTURES, drawnPicture, nameOf } from "./drawn.ts";
import {
  CELLS,
  LIGHT,
  cutFor,
  pathOf,
  textOf,
  verifierOf,
  type Category,
} from "./files.ts";

type Told = readonly [cell: number, score: number, middle: number, null];
type Kept = {
  readonly cells: string | null;
  readonly told: Readonly<Record<Category, Told>>;
  readonly exact: Readonly<Record<Category, readonly [number, number]>>;
};
const KEPT = "evals/results/export";
const OPENCVS_COLOURS =
  "b3067516fa862bb008af4ffb4da5555722524a70776bf7ffd523a90f4331480c";

const { atob } = globalThis as unknown as {
  readonly atob: (text: string) => string;
};
const unpacked = (text: string) =>
  new Float32Array(
    Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0)).buffer,
  );
const apart = (a: Float32Array, b: Float32Array) => ({
  size: a.length,
  otherBits: a.reduce((n, one, i) => n + (Object.is(one, b[i]) ? 0 : 1), 0),
});
const told = ({ cell, score, middle }: ReturnType<typeof readingFrom>) => [
  cell,
  score,
  middle,
  null,
];

describe("light as Python reads it", () => {
  it("has OpenCV's answer on every colour there is", () => {
    const hashed = hasher();
    for (let red = 0; red < 256; red += 1) {
      const data = new Uint8Array(256 * 256 * 3);
      for (let i = 0; i < 256 * 256; i += 1) {
        data.set([red, i >> 8, i & 255], i * 3);
      }
      hashed.update(labOf({ width: 256, height: 256, data }).data);
    }
    expect(hashed.digest("hex")).toBe(OPENCVS_COLOURS);
  });

  it("gives the same cells, distances and readings on drawn pictures, to the last bit", () => {
    const { pictures } = readJson<{
      readonly pictures: readonly (Kept & { readonly name: string })[];
    }>(`${KEPT}/drawn.json`);
    expect(pictures.map(({ name }) => name)).toEqual(PICTURES.map(nameOf));
    expect(pictures.filter(({ cells }) => cells !== null)).toHaveLength(16);
    pictures.forEach(({ name, cells, told: theirs, exact }, i) => {
      const drawn = PICTURES[i];
      if (!drawn) {
        throw new Error(`${name} is not drawn here`);
      }
      const maps = lightOf(drawnPicture(drawn));
      if (cells !== null) {
        expect(apart(unpacked(cells), maps), name).toEqual({
          size: 3920,
          otherBits: 0,
        });
      }
      for (const category of LIGHT) {
        const heat = heatOf(verifierOf(category).good, maps);
        const reading = readingFrom(heat);
        expect(told(reading), `${name}, ${category}`).toEqual(theirs[category]);
        expect(heat[reading.cell], name).toBe(exact[category][0]);
      }
    });
  });

  it("rounds an exact half to the even digit, as Python does", () => {
    const numbers = [3.03125, 3.09375, 7.12345, 24.00005, 0.15625, 0.21875];
    expect(numbers.map((one) => asPythonKeepsIt(Math.fround(one)))).toEqual([
      3.0312, 3.0938, 7.1234, 24, 0.1562, 0.2188,
    ]);
  });

  it("gives the same readings from the cells of real parts", () => {
    for (const category of LIGHT) {
      const few = readJson<
        readonly {
          readonly picture: string;
          readonly cells: string;
          readonly told: Told;
          readonly exact: readonly [number, number];
        }[]
      >(`${KEPT}/few-${category}.json`);
      expect(few).toHaveLength(4);
      for (const { picture, cells, told: theirs, exact } of few) {
        const heat = heatOf(verifierOf(category).good, unpacked(cells));
        expect(told(readingFrom(heat)), picture).toEqual(theirs);
        expect(Math.max(...heat), picture).toBe(exact[0]);
      }
    }
  });
});

describe("the statistics that the browser loads", () => {
  it("are the frozen ones, number by number", () => {
    for (const category of LIGHT) {
      expect(files.readFileSync(pathOf(category), "utf8")).toBe(
        textOf(cutFor(category)),
      );
      const { slope, height, limit } = verifierOf(category);
      const { all } = frozenRatio(category);
      expect({ slope, height, limit }).toEqual(all);
    }
  });

  it("are refused when they are another category's, or not whole", () => {
    const file = readJson<LightFile>(pathOf("cashew"));
    expect(() => lightVerifier(file, "candle")).toThrow(
      "the statistics of cashew, not candle",
    );
    for (const broken of [
      { ...file, mean: file.mean.slice(1) },
      { ...file, whitening: file.whitening.slice(CELLS) },
      { ...file, mean: [NaN, ...file.mean.slice(1)] },
      { ...file, limit: Infinity },
    ]) {
      expect(() => lightVerifier(broken, "cashew")).toThrow("not whole");
    }
  });
});

const LIGHTS_RUN = { what: "light", folds: [], all: "light" };
const noise = drawnPicture({ ...FRAME, seed: 0 });
const PART: Box = [400.3, 200.7, 300.4, 160.2];

const withBoard = (pinsUp: boolean): Rgb => {
  const image: Rgb = { ...noise, data: noise.data.slice() };
  const fill = (
    [x, y, w, h]: Box,
    colourAt: (x: number, y: number) => readonly number[],
  ) => {
    for (let row = Math.round(y); row < y + h; row += 1) {
      for (let column = Math.round(x); column < x + w; column += 1) {
        image.data.set(colourAt(column, row), (row * image.width + column) * 3);
      }
    }
  };
  const [x, y, w, h] = PART;
  fill([x - 120, y - 120, w + 240, h + 240], () => [120, 120, 120]);
  fill([x, y + 0.2 * h, w, 0.6 * h], () => [30, 60, 150]);
  fill([x + 0.3 * w, pinsUp ? y : y + 0.8 * h, 0.4 * w, 0.2 * h], (column) =>
    column % 8 < 4 ? [220, 220, 210] : [40, 40, 40],
  );
  return image;
};

const byTheFrozen = (image: Rgb, box: Box, category: Category) => {
  const kept: { about: Omit<About, "pixels">; crop: Rgb }[] = [];
  addCrops(
    {
      add: (about, crop) => {
        kept.push({ about, crop });
      },
      close: () => kept.length,
    },
    ["plain"],
    image,
    {
      picture: "drawn",
      category,
      condition: "clean",
      frame: 0,
      at: 0,
      of: [0],
      heldOut: false,
      fold: null,
    },
    [box],
    { pinsUp: category === "pcb1" ? "read" : false },
  );
  const [one] = kept;
  if (!one) {
    throw new Error("no crop was cut");
  }
  const { cell, score, middle } = readingFrom(
    heatOf(verifierOf(category).good, lightOf(one.crop)),
  );
  return {
    ...one,
    told: toldOf(
      { ...one.about, found: { light: [cell, score, middle] } },
      box,
      LIGHTS_RUN,
      frozenRatio(category),
    ),
  };
};

describe("a look for the machine", () => {
  it("is cut and turned as the frozen crop is, at the edges and over them too", () => {
    const [, , w, h] = PART;
    const places: readonly Box[] = [
      PART,
      [-0.4 * w, 200.5, w, h],
      [400.5, -0.3 * h, w, h],
      [FRAME.width - 0.6 * w, 200.5, w, h],
      [400.5, FRAME.height - 0.7 * h, w, h],
      [700.2, 300.9, 1.4, 6.3],
      [0, 0, 30, 12],
    ];
    const pictures = [noise, withBoard(true), withBoard(false)];
    const turns = new Set<boolean>();
    for (const category of LIGHT) {
      for (const image of pictures) {
        for (const box of places) {
          const theirs = byTheFrozen(image, box, category);
          const mine = lookByLight(image, box, verifierOf(category));
          const region = plainRegion(image, box);
          const crop = region && plainCrop(image, region);
          const named = `${category}, ${box.join(" ")}`;
          expect(mine?.turned, named).toBe(theirs.about.turned);
          expect(crop && mine?.turned ? turned(crop) : crop, named).toEqual(
            theirs.crop,
          );
          expect(mine?.ratio, named).toBe(theirs.told.ratio);
          expect(mine?.score, named).toBe(theirs.told.value);
          expect(mine?.point[0], named).toBeCloseTo(theirs.told.point[0], 9);
          expect(mine?.point[1], named).toBeCloseTo(theirs.told.point[1], 9);
          expect(mine?.look === STRANGE, named).toBe(
            theirs.told.said === STRANGE,
          );
          turns.add(theirs.about.turned);
        }
      }
    }
    expect([...turns].sort()).toEqual([false, true]);
    const [up, down] = [true, false].map((pinsUp) =>
      lookByLight(withBoard(pinsUp), PART, verifierOf("pcb1")),
    );
    expect([up?.turned, down?.turned]).toEqual([true, false]);
  });

  it("has the frozen ratio, limit, point and square, whatever was read", () => {
    const random = streamOf("kickout-lane-export-test-1");
    let strange = 0;
    let beyondTheClip = 0;
    for (let i = 0; i < 600; i += 1) {
      const category = LIGHT[i % LIGHT.length] ?? "candle";
      const learned = frozenRatio(category);
      const { limit } = learned.all;
      const reading = {
        cell: Math.floor(random.between(0, CELLS)),
        score: random.between(0, 40),
        middle: i % 10 === 0 ? limit : random.between(0.5 * limit, 1.2 * limit),
      };
      const box: Box = [
        random.between(0, 900),
        random.between(0, 400),
        random.between(20, 300),
        random.between(20, 300),
      ];
      const region = plainRegion(blank(FRAME.width, FRAME.height), box);
      if (!region) {
        throw new Error("the box lies in the frame");
      }
      const isTurned = i % 2 === 0;
      const mine = answerFrom(
        reading,
        verifierOf(category),
        box,
        region,
        isTurned,
      );
      const theirs = toldOf(
        {
          picture: "drawn",
          category,
          condition: "clean",
          frame: 0,
          at: 0,
          of: [0],
          fold: null,
          shape: "plain",
          region: [region.left, region.top, region.width, region.height],
          size: null,
          turned: isTurned,
          turn: 0,
          found: { light: [reading.cell, reading.score, reading.middle] },
        },
        box,
        LIGHTS_RUN,
        learned,
      );
      strange += theirs.said === STRANGE ? 1 : 0;
      beyondTheClip += Math.abs(theirs.ratio) > 1.5 ? 1 : 0;
      expect(mine?.ratio).toBe(theirs.ratio);
      expect(mine?.look === STRANGE).toBe(theirs.said === STRANGE);
      if (mine && mine.look !== STRANGE && theirs.said !== STRANGE) {
        const [a, b] = [mine.look.defectInPart, theirs.said.defectInPart];
        expect(mine.look.ratio).toBe(theirs.said.ratio);
        a?.forEach((side, k) => {
          expect(side).toBeCloseTo(b?.[k] ?? NaN, 9);
        });
      }
    }
    expect(strange).toBeGreaterThan(100);
    expect(beyondTheClip).toBeGreaterThan(100);
  });

  it("is none of a box that holds nothing, and of a reading that is no number", () => {
    const verifier = verifierOf("candle");
    const none: readonly Box[] = [
      [100, 100, 0, 50],
      [100, 100, 50, 0],
      [100.5, 100, 0, 50],
      [100, 100.5, 50, 0],
      [100, 100, -20, 50],
      [NaN, 100, 50, 50],
      [100, 100, 50, Infinity],
      [-80, 100, 50, 50],
      [100, FRAME.height + 1, 50, 50],
    ];
    for (const box of none) {
      expect(lookByLight(noise, box, verifier), box.join(" ")).toBeNull();
    }
    const region = { left: 0, top: 0, width: 50, height: 50 };
    for (const reading of [
      { cell: 0, score: NaN, middle: 1 },
      { cell: 0, score: 1, middle: NaN },
      { cell: 0, score: Infinity, middle: 1 },
    ]) {
      expect(
        answerFrom(reading, verifier, [0, 0, 50, 50], region, false),
      ).toBeNull();
    }
  });
});
