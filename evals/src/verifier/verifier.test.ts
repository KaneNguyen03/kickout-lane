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
import { fitPictures, fitPlan, framesToFit, holesOf } from "./pictures.ts";
import type { About, sheafAt } from "./sheaf.ts";

const CLEAN = { kind: "clean" } as const;

const kept = () => {
  const all: { about: Omit<About, "size">; image: Rgb }[] = [];
  const sheaf: ReturnType<typeof sheafAt> = {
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

describe("the crops that are written", () => {
  const image = blank(1280, 720);
  image.data.fill(255, (300 * 1280 + 500) * 3, (300 * 1280 + 504) * 3);
  const boxes: readonly Box[] = [
    [480, 250, 100, 60],
    [570, 250, 100, 60],
    [900, 250, 100, 60],
  ];

  it("name the part's box and its near neighbours in the crop's own pixels", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, image, named, boxes, { pinsUp: false });
    expect(all.map(({ about }) => about.margin)).toEqual([0.1, 0.2]);
    const [first] = all;
    expect(first?.about.region).toEqual([470, 220, 120, 120]);
    const scale = CROP_SIDE / 120;
    const [x, y, w, h] = first?.about.box ?? [0, 0, 0, 0];
    expect(x).toBeCloseTo(10 * scale, 1);
    expect(y).toBeCloseTo(30 * scale, 1);
    expect([w, h]).toEqual([
      expect.closeTo(100 * scale, 1),
      expect.closeTo(60 * scale, 1),
    ]);
    expect(first?.about.others).toHaveLength(1);
    expect(first?.about.others[0]?.[0]).toBeCloseTo(100 * scale, 1);
  });

  it("turn box and neighbours with the board, and a place turns back", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, image, named, boxes, { pinsUp: true });
    const [turned] = all;
    const { all: straight, sheaf: other } = kept();
    addCrops(other, image, named, boxes, { pinsUp: false });
    const brightest = ({ data }: Rgb) => {
      let best = 0;
      for (let i = 0; i < data.length; i += 3) {
        best = (data[i] ?? 0) > (data[best] ?? 0) ? i : best;
      }
      const pixel = best / 3;
      const cells = 28;
      const size = CROP_SIDE / cells;
      return (
        Math.floor(Math.floor(pixel / CROP_SIDE) / size) * cells +
        Math.floor((pixel % CROP_SIDE) / size)
      );
    };
    for (const one of [turned, straight[0]]) {
      if (!one) {
        throw new Error("no crop");
      }
      const [x, y] = placeOf(one.about, brightest(one.image), 28);
      expect(Math.abs(x - 502)).toBeLessThan(5);
      expect(Math.abs(y - 300)).toBeLessThan(5);
    }
    expect(turned?.about.others[0]?.[0]).toBeLessThan(
      turned?.about.box[0] ?? 0,
    );
  });

  it("show a part smaller at the same size of crop, and never larger", () => {
    const { all, sheaf } = kept();
    addCrops(sheaf, image, named, boxes, {
      pinsUp: false,
      sizes: [null, 50, 5000],
    });
    expect(all.map(({ about }) => about.seenAt)).toEqual([
      120, 60, 120, 140, 70, 140,
    ]);
    expect(new Set(all.map(({ image: { width } }) => width))).toEqual(
      new Set([CROP_SIDE]),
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

  it("are read in three frames in which as many parts as can be are whole", () => {
    for (const picture of pictures.filter((_, i) => i % 300 === 0)) {
      const plan = fitPlan(picture, CLEAN);
      const frames = framesToFit(plan, picture.parts);
      expect(frames).toHaveLength(3);
      const scaled = scaledSize(plan.photo, plan.path);
      for (const frame of frames) {
        const whole = picture.parts.filter((box) =>
          liesInside(place(box, plan.photo, scaled, planPose(plan, frame)).box),
        );
        expect(whole.length).toBe(picture.parts.length);
      }
    }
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
    margin: 0,
    region: at?.parts[part]?.box ?? [0, 0, 0, 0],
    seenAt: 100,
    turned: false,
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
