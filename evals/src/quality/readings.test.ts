import { blank, meterOf, streamOf, type Frame } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { kept, readerOfFrames } from "./readings.ts";

const WIDTH = 640;
const HEIGHT = 360;
const random = streamOf("a drawn belt");
const cells = Array.from({ length: 3000 }, () => random.between(60, 190));

const belt = (moved: number) => {
  const image = blank(WIDTH, HEIGHT);
  for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
    const cell =
      Math.floor(i / WIDTH / 13) * 61 + Math.floor(((i % WIDTH) + moved) / 21);
    image.data.fill(cells[cell] ?? 0, i * 3, i * 3 + 3);
  }
  return image;
};
const LOST = 6;
const film = Array.from({ length: 14 }, (_, index) => ({
  index,
  micros: Math.round((index * 1_000_000) / 30),
  image: index === LOST ? null : belt(4 * index),
})) as readonly Pick<Frame, "index" | "micros" | "image">[] as readonly Frame[];

const byAMeterOfItsOwn = (indices: readonly number[]) => {
  const meter = meterOf();
  return indices.flatMap((index) => {
    const { image = null, micros = NaN } = film[index] ?? {};
    return image ? [kept(meter(image, micros / 1000))] : [];
  });
};

describe("the reader of a frame's numbers", () => {
  it("reads all that arrives, and every fourth again as a phone would that saw no other", () => {
    const reader = readerOfFrames();
    film.forEach(reader.onFrame);
    const { frames, numbers, slow } = reader.read();
    expect(frames).toEqual([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13]);
    expect(numbers).toEqual(byAMeterOfItsOwn(frames));
    expect(slow.frames).toEqual([0, 4, 9, 13]);
    expect(slow.numbers).toEqual(byAMeterOfItsOwn([0, 4, 9, 13]));
    expect(slow.numbers).not.toEqual(
      slow.frames.map((index) => numbers[frames.indexOf(index)]),
    );
  });
});
