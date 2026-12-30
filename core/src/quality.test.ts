import { describe, expect, it } from "vitest";
import {
  defocus,
  dim,
  glare,
  jpegRoundTrip,
  motionBlur,
  sensorNoise,
} from "./degrade.ts";
import { blank, type Rgb } from "./image.ts";
import { meterOf, type Numbers } from "./quality.ts";
import { streamOf } from "./random.ts";

const WIDTH = 640;
const HEIGHT = 360;

const cloth = (shiftX = 0, shiftY = 0): Rgb => {
  const random = streamOf("cloth");
  const side = 64;
  const cells = Array.from({ length: side * side }, () =>
    random.between(60, 190),
  );
  const image = blank(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const column = Math.floor((x - shiftX + 640) / 12) % side;
      const row = Math.floor((y - shiftY + 640) / 12) % side;
      const value = Math.round(cells[row * side + column] ?? 0);
      image.data.fill(value, (y * WIDTH + x) * 3, (y * WIDTH + x) * 3 + 3);
    }
  }
  return image;
};
const read = (image: Rgb) => meterOf()(image, 0);
const detail = ({ across, down }: Numbers) =>
  Math.min(across[0] / across[1], down[0] / down[1]);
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
    expect(detail(read(defocus(clean, 4)))).toBeLessThan(0.5 * sharp);
    expect(detail(read(motionBlur(clean, 12, 0)))).toBeLessThan(0.5 * sharp);
    expect(detail(read(motionBlur(clean, 0, 12)))).toBeLessThan(0.5 * sharp);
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

  it("blocks show after a hard compression, and not in the clean picture or in noise", () => {
    expect(read(clean).block).toBeLessThan(1.3);
    expect(read(noise(18)).block).toBeLessThan(1.3);
    expect(read(jpegRoundTrip(noise(10), 6)).block).toBeGreaterThan(1.5);
  });

  it("a hard compression leaves whole patches without any detail, and noise none", () => {
    expect(read(noise(10)).flat).toBe(0);
    expect(read(jpegRoundTrip(noise(10), 6)).flat).toBeGreaterThan(0.2);
  });

  it("glare lifts the darkest part of the picture", () => {
    const spot = { x: 320, y: 180, radius: 110 };
    expect(read(glare(clean, spot, 0.85)).dark).toBeGreaterThan(
      read(clean).dark + 20,
    );
  });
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
