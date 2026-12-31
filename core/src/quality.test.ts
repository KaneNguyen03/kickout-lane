import { describe, expect, it } from "vitest";
import { defocus, dim, glare, motionBlur, sensorNoise } from "./degrade.ts";
import { blank, type Rgb } from "./image.ts";
import { MEASURES } from "./gate.ts";
import { meterOf, type Numbers } from "./quality.ts";
import { streamOf } from "./random.ts";

const WIDTH = 640;
const HEIGHT = 360;

const cloth = (shiftX = 0, shiftY = 0, width = WIDTH, height = HEIGHT): Rgb => {
  const random = streamOf("cloth");
  const side = 64;
  const cells = Array.from({ length: side * side }, () =>
    random.between(60, 190),
  );
  const image = blank(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const column = Math.floor((x - shiftX + 640) / 12) % side;
      const row = Math.floor((y - shiftY + 640) / 12) % side;
      const value = Math.round(cells[row * side + column] ?? 0);
      image.data.fill(value, (y * width + x) * 3, (y * width + x) * 3 + 3);
    }
  }
  return image;
};
const read = (image: Rgb) => meterOf()(image, 0);
const steps = MEASURES.blurred?.of ?? (() => null);
const detail = (numbers: Numbers) => steps(numbers) ?? NaN;
const clean = cloth();
const noise = (level: number) =>
  sensorNoise(clean, level, streamOf("grain", level));

describe("the numbers of a frame", () => {
  it("light falls when the lamp is turned down, and with nothing else", () => {
    const { light } = read(clean);
    expect(light).toBeGreaterThan(100);
    expect(read(dim(clean, 0.12, streamOf("dim"))).light).toBeLessThan(
      0.5 * light,
    );
    for (const image of [
      defocus(clean, 4),
      noise(18),
      motionBlur(clean, 9, 0),
    ]) {
      expect(read(image).light / light).toBeCloseTo(1, 1);
    }
  });

  it("detail falls with a lens out of focus and with a blur in one direction, and not with the light", () => {
    const sharp = detail(read(clean));
    expect(detail(read(defocus(clean, 4)))).toBeLessThan(0.75 * sharp);
    expect(detail(read(motionBlur(clean, 12, 0)))).toBeLessThan(0.75 * sharp);
    expect(detail(read(motionBlur(clean, 0, 12)))).toBeLessThan(0.75 * sharp);
    const dark = blank(WIDTH, HEIGHT);
    clean.data.forEach((value, i) => {
      dark.data[i] = Math.round(value / 2);
    });
    expect(detail(read(dark)) / sharp).toBeCloseTo(1, 1);
  });

  it("grain reads the noise that was laid on, and little without it", () => {
    expect(read(clean).grain).toBeLessThan(1);
    const [some = 0, more = 0, most = 0] = [10, 18, 30].map(
      (level) => read(noise(level)).grain,
    );
    expect(some).toBeGreaterThan(3);
    expect(more).toBeGreaterThan(1.4 * some);
    expect(most).toBeGreaterThan(1.4 * more);
  });
});

it("a canvas gives four bytes a pixel, and the numbers are the same", () => {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
    data.set(clean.data.subarray(i * 3, i * 3 + 3), i * 4);
    data[i * 4 + 3] = 255;
  }
  expect(meterOf()({ width: WIDTH, height: HEIGHT, data }, 0)).toEqual(
    read(clean),
  );
});

describe("the movement between two frames", () => {
  it.each([
    [0, 0],
    [17, 0],
    [23, -6],
    [-9, 11],
  ])("reads a shift of %s and %s px", (x, y) => {
    const read = meterOf();
    read(clean, 0);
    const { dx, dy } = read(cloth(x, y), 1000 / 30);
    expect(Math.abs((dx ?? NaN) - x)).toBeLessThan(1.1);
    expect(Math.abs((dy ?? NaN) - y)).toBeLessThan(1.1);
  });

  it("the first frame has none, and a gap in time is no faster movement", () => {
    const read = meterOf();
    expect(read(clean, 0)).toMatchObject({ dx: null, dy: null, jerk: null });
    read(cloth(10), 1000 / 30);
    const steady = read(cloth(20), 2000 / 30);
    expect(steady.jerk).toBeCloseTo(0, 0);
    const afterGap = read(cloth(40), 4000 / 30);
    expect(afterGap.jerk).toBeCloseTo(0, 0);
    const shaken = read(cloth(50, 14), 5000 / 30);
    expect(shaken.jerk).toBeGreaterThan(10);
  });

  it.each([
    ["of the same shape", WIDTH / 2, HEIGHT / 2],
    ["as wide as before", WIDTH, HEIGHT / 2],
    ["as high as before", WIDTH / 2, HEIGHT],
  ])("a picture of another size, %s, is not compared", (_, width, height) => {
    const read = meterOf();
    read(clean, 0);
    expect(read(cloth(4), 1000 / 30).shaken).toBeNull();
    expect(read(cloth(8), 2000 / 30).shaken).not.toBeNull();
    const smaller = [12, 16].map((x, i) =>
      read(cloth(x, 0, width, height), ((3 + i) * 1000) / 30),
    );
    expect(smaller[0]).toMatchObject({ dx: null, sure: null, shaken: null });
    expect(smaller[1]?.dx ?? NaN).toBeCloseTo(4, 0);
  });

  it("a row of like parts on a plain belt says that it cannot tell one place from the next", () => {
    const row = (shift: number) => {
      const image = blank(WIDTH, HEIGHT);
      image.data.fill(80);
      for (let y = 100; y < 260; y += 1) {
        for (let x = 0; x < WIDTH; x += 1) {
          if ((x - shift + 640) % 40 < 24) {
            image.data.fill(180, (y * WIDTH + x) * 3, (y * WIDTH + x) * 3 + 3);
          }
        }
      }
      return image;
    };
    const read = meterOf();
    read(row(0), 0);
    const moved = read(row(30), 1000 / 30);
    expect(((moved.dx ?? 0) + 400) % 40).toBeCloseTo(30, 0);
    expect(moved.sure).toBeLessThan(1.05);
    const other = meterOf();
    other(clean, 0);
    expect(other(cloth(30), 1000 / 30).sure).toBeGreaterThan(1.5);
  });
});

describe("the shake of the last half second", () => {
  const at = (frame: number) => (frame * 1000) / 30;
  const shaken = (
    frames: readonly (readonly [x: number, y: number])[],
    every = 1,
  ) => {
    const read = meterOf();
    return frames.map(([x, y], i) => read(cloth(x, y), at(i * every)).shaken);
  };

  it("is not known until there are two shifts, and stays for half a second", () => {
    const still = Array.from({ length: 24 }, (_, i) => [4 * i, 0] as const);
    const once = still.map(([x], i) => [x, i === 5 ? 20 : 0] as const);
    const seen = shaken(once);
    expect(seen.slice(0, 2)).toEqual([null, null]);
    expect(seen[4] ?? NaN).toBeLessThan(3);
    expect(seen[5] ?? NaN).toBeGreaterThan(15);
    expect(seen[19] ?? NaN).toBeGreaterThan(15);
    expect(seen[23] ?? NaN).toBeLessThan(3);
  });

  it("counts half a second by the clock, so that at eight frames a second it holds four", () => {
    const once = Array.from(
      { length: 9 },
      (_, i) => [8 * i, i === 3 ? 30 : 0] as const,
    );
    const seen = shaken(once, 4);
    expect(seen[3] ?? NaN).toBeGreaterThan(5);
    expect(seen[7] ?? NaN).toBeGreaterThan(5);
    expect(seen[8] ?? NaN).toBeGreaterThan(5);
    expect(shaken([...once, [72, 0], [80, 0]], 4).at(-1) ?? NaN).toBeLessThan(
      2,
    );
  });
});

describe("a shift that fits another place as well counts for nothing", () => {
  const black = blank(WIDTH, HEIGHT);
  const passing = (blackAt: number, shakenAt = -1) => {
    const read = meterOf();
    return Array.from({ length: 24 }, (_, i) =>
      read(
        i === blackAt ? black : cloth(20 * i, i === shakenAt ? 20 : 0),
        (i * 1000) / 30,
      ),
    );
  };

  it("not for a jerk, on either side of it", () => {
    const seen = passing(12);
    [12, 13].forEach((i) => {
      expect(seen[i]?.sure ?? NaN).toBeLessThan(1.2);
    });
    expect(seen.slice(12, 15).map(({ jerk }) => jerk)).toEqual([
      null,
      null,
      null,
    ]);
    expect(seen[15]?.jerk ?? NaN).toBeLessThan(3);
    seen.slice(2).forEach(({ shaken }) => {
      expect(shaken ?? NaN).toBeLessThan(3);
    });
  });

  it("and it ends no memory: the jerk before it and the travel stay", () => {
    const seen = passing(14, 12);
    expect(seen[16]?.shaken ?? NaN).toBeGreaterThan(15);
    expect(passing(-1)[15]?.lifted).not.toBeNull();
    expect(seen[15]?.lifted).not.toBeNull();
  });

  it("not as travel: a plain belt with a white rail that stands still gets no word on glare", () => {
    const still = blank(WIDTH, HEIGHT);
    still.data.fill(72);
    still.data.fill(236, 0, 40 * WIDTH * 3);
    const read = meterOf();
    const seen = Array.from({ length: 24 }, (_, i) =>
      read(still, (i * 1000) / 30),
    );
    expect(seen.map(({ lifted }) => lifted)).toEqual(seen.map(() => null));
  });
});

describe("a lamp stays where it is while the picture moves on", () => {
  const LAMP = { x: 320, y: 180, radius: 110 };
  const lifted = (
    pictureAt: (frame: number) => Rgb,
    frames = 24,
  ): number | null => {
    const read = meterOf();
    return (
      Array.from({ length: frames }, (_, i) =>
        read(pictureAt(i), (i * 1000) / 30),
      ).at(-1)?.lifted ?? null
    );
  };
  const withPatch = (image: Rgb, left: number, value: number, width = 130) => {
    for (let y = 100; y < 230; y += 1) {
      const from = Math.max(0, left);
      const to = Math.min(WIDTH, left + width);
      if (to > from) {
        image.data.fill(value, (y * WIDTH + from) * 3, (y * WIDTH + to) * 3);
      }
    }
    return image;
  };

  it("a white part that travels is no lamp, and a lamp is one", () => {
    const part = lifted((i) => withPatch(cloth(20 * i), 20 * i, 240));
    expect(part ?? NaN).toBeLessThan(0.25);
    const [some, much] = [0.35, 0.85].map((strength) =>
      lifted((i) => glare(cloth(20 * i), LAMP, strength)),
    );
    expect(much ?? NaN).toBeGreaterThan(0.75);
    expect(some ?? NaN).toBeLessThan(0.6);
  });

  it("a white sheet under everything is no lamp", () => {
    const sheet = lifted((i) => {
      const image = blank(WIDTH, HEIGHT);
      image.data.fill(225);
      return withPatch(image, 20 * i, 90, 40);
    });
    expect(sheet ?? NaN).toBeLessThan(0.1);
  });

  it("a white rail that stands beside the belt is taken for one", () => {
    const rail = lifted((i) => {
      const image = cloth(20 * i);
      image.data.fill(236, 0, 40 * WIDTH * 3);
      return image;
    });
    expect(rail ?? NaN).toBeGreaterThan(0.75);
  });

  it("nothing is known of a lamp while the picture stands still", () => {
    expect(lifted(() => glare(clean, LAMP, 0.85))).toBeNull();
    expect(lifted((i) => glare(cloth(20 * i), LAMP, 0.85), 4)).toBeNull();
  });
});
