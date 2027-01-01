import {
  CROP_SIDE,
  blank,
  liesInside,
  place,
  planPose,
  scaledSize,
  type Box,
  type Rgb,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { sceneOf } from "../harness/scenes.ts";
import { sightOf } from "../harness/sight.ts";
import { addCrops } from "./crops.ts";
import { placeOf, pointedBy, type Look } from "./hits.ts";
import {
  fitPictures,
  fitPlan,
  framesForLight,
  framesToFit,
  holesOf,
  lookedAtIn,
  normalPictures,
} from "./pictures.ts";
import type { About, Sheaf } from "./sheaf.ts";

const CLEAN = { kind: "clean" } as const;

const kept = () => {
  const all: { about: Omit<About, "pixels">; image: Rgb }[] = [];
  const sheaf: Sheaf = {
    add: (about, image) => {
      all.push({ about, image });
    },
    close: () => all.length,
  };
  return { all, sheaf };
};
const named = {
  picture: "drawn",
  category: "drawn",
  condition: "clean",
  frame: 3,
  at: 0,
  of: [0],
  heldOut: false,
  fold: null,
};
const BOTH = ["box", "square"] as const;
const cellOfTheBrightest = ({ data }: Rgb, cells = 28) => {
  let best = 0;
  for (let i = 0; i < data.length; i += 3) {
    best = (data[i] ?? 0) > (data[best] ?? 0) ? i : best;
  }
  const size = CROP_SIDE / cells;
  const pixel = best / 3;
  return (
    Math.floor(Math.floor(pixel / CROP_SIDE) / size) * cells +
    Math.floor((pixel % CROP_SIDE) / size)
  );
};

describe("the crops that are written", () => {
  const image = blank(1280, 720);
  for (let row = 298; row < 302; row += 1) {
    image.data.fill(255, (row * 1280 + 500) * 3, (row * 1280 + 504) * 3);
  }
  const boxes: readonly Box[] = [
    [480, 250, 100, 60],
    [575, 250, 100, 60],
    [900, 250, 100, 60],
  ];

  it("name the part's box, the frame and the near neighbours in the crop's own pixels", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, BOTH, image, named, boxes, { pinsUp: false });
    const [stretched, square] = all.map(({ about }) => about);
    expect(stretched?.region).toEqual([470, 244, 120, 72]);
    expect(square?.region).toEqual([470, 220, 120, 120]);
    const inside = CROP_SIDE / 1.2;
    [stretched?.box, square?.box].forEach((box) => {
      expect(box?.[0]).toBeCloseTo(inside / 10, 1);
      expect(box?.[2]).toBeCloseTo(inside, 1);
    });
    expect(stretched?.box[3]).toBeCloseTo(inside, 1);
    expect(square?.box[3]).toBeCloseTo(0.6 * inside, 1);
    expect(square?.shown[0]).toBeCloseTo((-470 * CROP_SIDE) / 120, 1);
    for (const one of [stretched, square]) {
      expect(one?.others).toHaveLength(1);
      expect(one?.others[0]?.[0]).toBeCloseTo((105 * CROP_SIDE) / 120, 1);
    }
  });

  it("say where the frame ends", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, ["box"], image, named, [[2, 2, 100, 100]], {
      pinsUp: false,
    });
    const [left = 0, top = 0] = all[0]?.about.shown ?? [];
    expect(left).toBeCloseTo((8 * CROP_SIDE) / 120, 1);
    expect(top).toBeCloseTo((8 * CROP_SIDE) / 120, 1);
  });

  it("turn everything with the board, and a place turns back", () => {
    const hole: Box = [500, 298, 4, 4];
    for (const pinsUp of [false, true]) {
      const { all, sheaf } = kept();
      addCrops(sheaf, BOTH, image, named, boxes, { pinsUp, holes: [hole] });
      for (const { about, image: crop } of all) {
        const cell = cellOfTheBrightest(crop);
        const [x, y] = placeOf(about, cell, 28);
        expect(Math.abs(x - 502)).toBeLessThan(5);
        expect(Math.abs(y - 300)).toBeLessThan(5);
        const [u = 0, v = 0, w = 0, h = 0] = about.holes[0] ?? [];
        const [across, down] = [(cell % 28) * 8 + 4, Math.floor(cell / 28) * 8];
        expect(Math.abs(u + w / 2 - across)).toBeLessThan(9);
        expect(Math.abs(v + h / 2 - down)).toBeLessThan(12);
      }
    }
  });

  it("show a part as if it were farther away, at the same size of crop", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, BOTH, image, named, boxes, {
      pinsUp: false,
      sizes: [null, 20],
    });
    expect(all.map(({ about }) => about.size)).toEqual([null, 20, null, 20]);
    const brightest = all.map(({ image: { width, data } }) => {
      expect(width).toBe(CROP_SIDE);
      return Math.max(...new Set(data));
    });
    expect(brightest[0]).toBeGreaterThan(200);
    expect(brightest[1]).toBeLessThan(160);
    expect(brightest[3]).toBeLessThan(160);
  });

  it("can be the plain box, pixel for pixel", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, ["plain"], image, named, boxes, { pinsUp: false });
    const [only] = all;
    expect([only?.image.width, only?.image.height]).toEqual([100, 60]);
    expect(only?.image.data[(50 * 100 + 21) * 3]).toBe(255);
    expect(only?.about.box).toEqual([0, 0, 100, 60]);
  });

  it("as the plain box is shrunk and drawn out again to its own pixels, and says so", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, ["plain"], image, named, boxes, {
      pinsUp: false,
      sizes: [null, 40, 99.8],
    });
    expect(all.map(({ about }) => about.size)).toEqual([null, 40, null]);
    expect(all.map(({ image: { width, height } }) => [width, height])).toEqual(
      Array.from({ length: 3 }, () => [100, 60]),
    );
    const spot = (50 * 100 + 21) * 3;
    expect(all[2]?.image.data).toEqual(all[0]?.image.data);
    expect(all[1]?.image.data[spot]).toBeLessThan(
      all[0]?.image.data[spot] ?? 0,
    );
  });
});

describe("the pictures of the fit", () => {
  const pictures = fitPictures();

  it("are normal, of no other split, and a fifth of them is held out by its group", () => {
    expect(pictures).toHaveLength(900 + 502 + 400 + 904);
    expect(pictures.every(({ id }) => id.includes("/normal/"))).toBe(true);
    const others = new Set(
      (["test", "calibration"] as const).flatMap((set) =>
        entriesOf(set).map(({ id }) => id),
      ),
    );
    expect(pictures.filter(({ id }) => others.has(id))).toEqual([]);
    for (const category of ["candle", "capsules", "cashew", "pcb1"]) {
      const own = pictures.filter((one) => one.category === category);
      const share = own.filter(({ heldOut }) => heldOut).length / own.length;
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.25);
    }
    expect(pictures.filter(({ pinsUp }) => pinsUp)).toHaveLength(786);
  });

  it("show light three frames in the middle, in which most parts are whole", () => {
    for (const picture of pictures.filter((_, i) => i % 300 === 0)) {
      const plan = fitPlan(picture, CLEAN);
      const frames = framesForLight(plan, picture.parts);
      const all = [...new Set(frames.flat())].sort((a, b) => a - b);
      expect(all, picture.id).toHaveLength(3);
      expect(frames).toHaveLength(picture.parts.length);
      const middle = all[1] ?? 0;
      const half = plan.path.frames / 2;
      expect(Math.abs(middle - half)).toBeLessThan(plan.path.frames / 4);
    }
  });

  it("show each part where it comes, in the middle and where it goes, whole each time", () => {
    for (const picture of pictures.filter((_, i) => i % 300 === 0)) {
      const plan = fitPlan(picture, CLEAN);
      const frames = framesToFit(plan, picture.parts);
      expect(frames).toHaveLength(picture.parts.length);
      const scaled = scaledSize(plan.photo, plan.path);
      const boxAt = (part: number, frame: number) =>
        place(
          picture.parts[part] ?? [0, 0, 0, 0],
          plan.photo,
          scaled,
          planPose(plan, frame),
        ).box;
      frames.forEach((own, part) => {
        expect(own.every((frame) => liesInside(boxAt(part, frame)))).toBe(true);
        const isEverWhole = Array.from(
          { length: plan.path.frames },
          (_, frame) => boxAt(part, frame),
        ).some((box) => liesInside(box) && box[2] >= 64);
        expect(own.length > 0, `${picture.id}, ${part}`).toBe(isEverWhole);
      });
      const all = lookedAtIn(frames);
      expect(all.length).toBeLessThanOrEqual(8);
      expect(all.flatMap(({ parts }) => parts)).toHaveLength(
        frames.flat().length,
      );
      const [first = 0] = frames[0] ?? [];
      const last = frames[0]?.at(-1) ?? 0;
      const travelled = Math.abs(
        (boxAt(0, last)[0] ?? 0) - (boxAt(0, first)[0] ?? 0),
      );
      expect(travelled).toBeGreaterThan(300);
    }
  });

  it("have calibration's normal ones beside them, each in the fold of its pair", () => {
    const normals = normalPictures();
    expect(normals).toHaveLength(200);
    expect(normals.every(({ fold }) => fold !== null)).toBe(true);
    expect(normals.filter(({ pinsUp }) => pinsUp)).toHaveLength(1);
    expect(pictures.every(({ fold }) => fold === null)).toBe(true);
  });
});

describe("the hole where the defect was", () => {
  const holes = holesOf();
  const entries = entriesOf("calibration");

  it("is the defect of each defective part, and no other part has one", () => {
    for (const entry of entries.filter(({ label }) => label === "anomaly")) {
      entry.parts.forEach((_, part) => {
        const own = holes.get(entry.id)?.get(part) ?? [];
        expect(own.length > 0, entry.id).toBe(entry.defective[part]);
        for (const hole of own) {
          expect(entry.defects).toContainEqual(hole);
        }
      });
    }
  });

  it("lies at the same place of the part in the normal partner of a cashew or a board", () => {
    const withHole = entries.filter(
      ({ id, label }) =>
        label === "normal" && (holes.get(id)?.get(0) ?? []).length > 0,
    );
    expect(new Set(withHole.map(({ category }) => category))).toEqual(
      new Set(["cashew", "pcb1"]),
    );
    expect(withHole.length).toBeGreaterThan(90);
    const inPart = ([x, y, w, h]: Box, [u, v, p, q]: Box) => [
      (x - u) / p,
      (y - v) / q,
      w / p,
      h / q,
    ];
    for (const entry of withHole) {
      const other = entries.find(
        ({ pair, label }) => pair === entry.pair && label === "anomaly",
      );
      const [mine, theirs] = [entry, other].map((one) => {
        const [box] = one?.parts ?? [];
        const [hole] = holes.get(one?.id ?? "")?.get(0) ?? [];
        return box && hole ? inPart(hole, box) : [];
      });
      expect(mine).toHaveLength(4);
      mine?.forEach((value, i) => {
        expect(value).toBeCloseTo(theirs?.[i] ?? NaN, 6);
      });
    }
  });
});

describe("where a pointer points", () => {
  const entry = entriesOf("calibration").find(
    ({ category, defective, defects }) =>
      category === "candle" &&
      defects.length === 1 &&
      defective.filter(Boolean).length === 1,
  );
  if (!entry) {
    throw new Error("no candle");
  }
  const sight = sightOf(sceneOf(entry, CLEAN));
  const frame = sight.middleOf(0) ?? 0;
  const at = sight.placed.find((one) => one.frame === frame);
  const lookAt = (part: number, cell: number, value: number): Look => ({
    picture: entry.id,
    category: entry.category,
    condition: "clean",
    frame,
    at: part,
    of: [part],
    fold: 0,
    shape: "plain",
    region: at?.parts[part]?.box ?? [0, 0, 0, 0],
    size: null,
    turned: false,
    turn: 0,
    found: { planted: [cell, value] },
  });
  const bad = entry.defective.indexOf(true);
  const [x, y, w, h] = entry.parts[bad] ?? [0, 0, 1, 1];
  const [u, v, p, q] = entry.defects[0] ?? [0, 0, 0, 0];
  const cellOfDefect =
    Math.floor((28 * (v + q / 2 - y)) / h) * 28 +
    Math.floor((28 * (u + p / 2 - x)) / w);
  const good = entry.defective.indexOf(false);

  it("hits when the highest of all its cells lies on the defect", () => {
    const looks = [lookAt(bad, cellOfDefect, 9), lookAt(good, 400, 5)];
    expect(pointedBy("planted", looks, entry, CLEAN)).toMatchObject({
      hit: true,
      picture: entry.id,
    });
  });

  it("misses when a good part's cell is higher, or the defective part's lies elsewhere", () => {
    for (const looks of [
      [lookAt(bad, cellOfDefect, 5), lookAt(good, 400, 9)],
      [lookAt(bad, cellOfDefect < 392 ? 783 : 0, 9), lookAt(good, 400, 5)],
      [],
    ]) {
      expect(pointedBy("planted", looks, entry, CLEAN).hit).toBe(false);
    }
  });

  it("ranks the defective part among the good ones of its photograph", () => {
    const all = entry.parts.map((_, part) =>
      lookAt(part, 400, part === bad ? 7 : part),
    );
    const { within } = pointedBy("planted", all, entry, CLEAN);
    expect(within).toBe(1);
  });
});
