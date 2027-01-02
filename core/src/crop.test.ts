import { describe, expect, it } from "vitest";
import { CROP_SIDE, cropOf, squareOf, stretchedOf, turned } from "./crop.ts";
import { blank, type Rgb } from "./image.ts";
import { streamOf } from "./random.ts";
import { resample } from "./scene.ts";

const picture = (width: number, height: number): Rgb => {
  const data = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      data.set([x % 256, y % 256, (x + y) % 256], (y * width + x) * 3);
    }
  }
  return { width, height, data };
};
const at = ({ data, width }: Rgb, x: number, y: number) => [
  ...data.subarray((y * width + x) * 3, (y * width + x) * 3 + 3),
];

const square = (left: number, top: number, size: number) => ({
  left,
  top,
  width: size,
  height: size,
});

describe("the crop of a part", () => {
  it("is a square round the box's middle, of its longer side and the margin on both", () => {
    expect(squareOf([100, 50, 200, 100], 0.1)).toEqual({
      left: 80,
      top: -20,
      width: 240,
      height: 240,
    });
    expect(squareOf([100, 50, 100, 200], 0.2)).toEqual({
      left: 10,
      top: 10,
      width: 280,
      height: 280,
    });
  });

  it("or the box itself with the margin on each side, stretched to the square", () => {
    const region = stretchedOf([100, 50, 200, 100], 0.1);
    expect(region).toEqual({ left: 80, top: 40, width: 240, height: 120 });
    const image = picture(400, 300);
    const crop = cropOf(image, region);
    expect([crop.width, crop.height]).toEqual([CROP_SIDE, CROP_SIDE]);
    const [x = 0, y = 0] = at(crop, 112, 112);
    expect(Math.abs(x - 200)).toBeLessThanOrEqual(1);
    expect(Math.abs(y - 100)).toBeLessThanOrEqual(1);
    const [, down = 0] = at(crop, 112, 222);
    expect(Math.abs(down - 159)).toBeLessThanOrEqual(1);
  });

  it("holds the pixels of its square when nothing has to be scaled", () => {
    const image = picture(400, 300);
    const crop = cropOf(image, square(60, 40, CROP_SIDE));
    expect([crop.width, crop.height]).toEqual([CROP_SIDE, CROP_SIDE]);
    for (const [x, y] of [
      [0, 0],
      [223, 0],
      [17, 200],
    ] as const) {
      expect(at(crop, x, y)).toEqual(at(image, 60 + x, 40 + y));
    }
  });

  it("repeats the picture's edge where it leaves the picture", () => {
    const image = picture(300, 300);
    const crop = cropOf(image, square(-10, 290, CROP_SIDE));
    expect(at(crop, 0, 0)).toEqual(at(image, 0, 290));
    expect(at(crop, 9, 100)).toEqual(at(image, 0, 299));
    expect(at(crop, 30, 5)).toEqual(at(image, 20, 295));
  });

  it("weighs an area when it shrinks: a fine pattern becomes its mean", () => {
    const size = CROP_SIDE * 4;
    const data = new Uint8Array(size * size * 3);
    data.forEach((_, i) => {
      data[i] = Math.floor(i / 3) % 2 === 0 ? 0 : 200;
    });
    const crop = cropOf(
      { width: size, height: size, data },
      square(0, 0, size),
    );
    for (const value of at(crop, 100, 100)) {
      expect(Math.abs(value - 100)).toBeLessThanOrEqual(2);
    }
  });

  it("is to the byte what the core's own scaling gives, larger and smaller", () => {
    const random = streamOf("crops");
    const image = blank(200, 150);
    image.data.forEach((_, i) => {
      image.data[i] = random.integer(256);
    });
    for (const [size, side] of [
      [150, 224],
      [150, 149],
      [131, 40],
      [64, 224],
      [7, 20],
    ] as const) {
      const where = square(20, 0, size);
      const region = cropOf(image, where, size);
      expect(cropOf(image, where, side)).toEqual(
        resample(region, { width: side, height: side }),
      );
    }
  });

  it("is turned by half a turn, and back again by another", () => {
    const image = picture(5, 4);
    const other = turned(image);
    expect(at(other, 0, 0)).toEqual(at(image, 4, 3));
    expect(at(other, 1, 3)).toEqual(at(image, 3, 0));
    expect(turned(other)).toEqual(image);
  });
});
