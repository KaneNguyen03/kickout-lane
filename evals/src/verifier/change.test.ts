import {
  CROP_SIDE,
  blank,
  streamOf,
  type Box,
  type Rgb,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import {
  bareOf,
  paintedOver,
  quartered,
  quarteredBox,
  withFingers,
} from "./change.ts";
import { addCrops } from "./crops.ts";
import { placeOf } from "./hits.ts";
import type { About, Sheaf } from "./sheaf.ts";
import { placeFor } from "./trials.ts";

const filled = (width: number, height: number, value: number): Rgb => {
  const image = blank(width, height);
  image.data.fill(value);
  return image;
};
const draw = (image: Rgb, [x, y, w, h]: Box, value: number) => {
  for (let row = y; row < y + h; row += 1) {
    image.data.fill(
      value,
      (row * image.width + x) * 3,
      (row * image.width + x + w) * 3,
    );
  }
};
const at = ({ width, data }: Rgb, x: number, y: number) =>
  data[(y * width + x) * 3] ?? -1;

describe("a part that is turned", () => {
  it("goes round by a quarter, its boxes with it", () => {
    const image = blank(4, 3);
    draw(image, [3, 0, 1, 1], 9);
    const out = quartered(image);
    expect([out.width, out.height]).toEqual([3, 4]);
    expect(at(out, 2, 3)).toBe(9);
    expect(quarteredBox([3, 0, 1, 1], 3)).toEqual([2, 3, 1, 1]);
  });

  it("is pointed at in the same place of the frame, whichever way it is turned", () => {
    const image = filled(1280, 720, 60);
    const part: Box = [300, 200, 160, 120];
    const spot: Box = [330, 290, 12, 12];
    draw(image, spot, 250);
    for (const shape of ["box", "square", "plain"] as const) {
      for (const pinsUp of [false, true]) {
        const all: { about: Omit<About, "pixels">; image: Rgb }[] = [];
        const sheaf: Sheaf = {
          add: (about, crop) => {
            all.push({ about, image: crop });
          },
          close: () => all.length,
        };
        const named = {
          picture: "drawn",
          category: "drawn",
          condition: "clean",
          frame: 0,
          at: 0,
          of: [0],
          heldOut: false,
          fold: null,
        };
        addCrops(sheaf, [shape], image, named, [part], {
          pinsUp,
          holes: [spot],
          turns: [0, 90, 180],
        });
        expect(all.map(({ about }) => about.turn)).toEqual([0, 90, 180]);
        for (const { about, image: crop } of all) {
          let best = 0;
          for (let i = 0; i < crop.data.length; i += 3) {
            best = (crop.data[i] ?? 0) > (crop.data[best] ?? 0) ? i : best;
          }
          const [x, y] = [
            (best / 3) % crop.width,
            Math.floor(best / 3 / crop.width),
          ];
          const [hx = 0, hy = 0, hw = 0, hh = 0] = about.holes[0] ?? [];
          expect(x).toBeGreaterThanOrEqual(hx - 2);
          expect(x).toBeLessThanOrEqual(hx + hw + 2);
          expect(y).toBeGreaterThanOrEqual(hy - 2);
          expect(y).toBeLessThanOrEqual(hy + hh + 2);
          const cell =
            Math.floor((y * 28) / crop.height) * 28 +
            Math.floor((x * 28) / crop.width);
          const [u, v] = placeOf(about, cell, 28);
          expect(
            Math.hypot(u - 336, v - 296),
            `${shape} ${about.turn}`,
          ).toBeLessThan((16 * 200) / CROP_SIDE);
        }
      }
    }
  });
});

describe("a defect that is painted over", () => {
  it("takes the colour of what lies round it, and nothing else changes", () => {
    const image = filled(100, 80, 120);
    draw(image, [40, 30, 20, 10], 10);
    const out = paintedOver(image, [[40, 30, 20, 10]]);
    expect(out.data.every((value) => value === 120)).toBe(true);
    expect(at(image, 45, 35)).toBe(10);
    const half = paintedOver(image, [[40, 30, 5, 10]]);
    expect(at(half, 41, 35)).toBeGreaterThan(60);
    expect(at(half, 50, 35)).toBe(10);
  });

  it("is painted to the frame's edge too", () => {
    const image = filled(50, 50, 90);
    draw(image, [0, 0, 10, 10], 0);
    expect(at(paintedOver(image, [[-5, -5, 15, 15]]), 0, 0)).toBe(90);
  });
});

describe("a part on bare ground", () => {
  it("keeps its own pixels, and all the rest gets the middle colour of what lies near", () => {
    const image = filled(200, 150, 70);
    draw(image, [50, 50, 40, 30], 200);
    draw(image, [95, 55, 3, 3], 250);
    const out = bareOf(image, [50, 50, 40, 30]);
    expect(at(out, 60, 60)).toBe(200);
    expect(at(out, 96, 56)).toBe(70);
    expect(at(out, 0, 0)).toBe(70);
  });
});

describe("what is no known part", () => {
  it("fingers cover a third to two thirds of it", () => {
    const part: Box = [60, 60, 100, 80];
    for (let i = 0; i < 12; i += 1) {
      const image = filled(240, 200, 0);
      const out = withFingers(image, part, streamOf("fingers", i));
      let covered = 0;
      for (let y = 60; y < 140; y += 1) {
        for (let x = 60; x < 160; x += 1) {
          covered += at(out, x, y) > 0 ? 1 : 0;
        }
      }
      const share = covered / (100 * 80);
      expect(share).toBeGreaterThan(0.22);
      expect(share).toBeLessThan(0.72);
      expect(at(out, 0, 0)).toBe(0);
    }
  });

  it("belt lies beyond the photograph, and cloth in it and on no part", () => {
    const cloth: Box = [0, 0, 600, 600];
    const part: Box = [200, 200, 150, 150];
    for (let i = 0; i < 20; i += 1) {
      const random = streamOf("places", i);
      const belt = placeFor("belt alone", part, cloth, [part], random);
      expect(belt?.[0]).toBeGreaterThanOrEqual(600);
      const free = placeFor("cloth alone", part, cloth, [part], random);
      expect((free?.[0] ?? 999) + 150).toBeLessThanOrEqual(600);
      const isOff =
        (free?.[0] ?? 0) + 150 <= 200 ||
        (free?.[0] ?? 0) >= 350 ||
        (free?.[1] ?? 0) + 150 <= 200 ||
        (free?.[1] ?? 0) >= 350;
      expect(isOff).toBe(true);
    }
    const none = placeFor(
      "belt alone",
      part,
      [0, 0, 1280, 720],
      [part],
      streamOf("none"),
    );
    expect(none).toBeNull();
  });
});
