import { streamOf } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { ratioFrom, ratioOf, weighed, type Sample } from "./ratio.ts";

const bell = (random: ReturnType<typeof streamOf>) =>
  Array.from({ length: 12 }, () => random.uniform()).reduce(
    (sum, value) => sum + value,
    -6,
  );
const drawn = (count: number, apart: number, condition = "clean"): Sample[] => {
  const random = streamOf("ratio test", condition);
  return Array.from({ length: 2 * count }, (_, i) => ({
    picture: `picture ${i}`,
    condition,
    isBad: i < count,
    score: 10 + 2 * bell(random) + (i < count ? apart : 0),
  }));
};

describe("the ratio of a score", () => {
  it("is how much likelier the score is from a defective part, where that is known", () => {
    const { slope, height } = ratioFrom(drawn(20000, 3));
    expect(slope).toBeCloseTo(3 / 4, 1);
    expect(-height / slope).toBeCloseTo(11.5, 1);
    expect(ratioOf({ slope: 2, height: -3 }, 4)).toBe(5);
  });

  it("is near nought everywhere when the score knows nothing", () => {
    const own = ratioFrom(drawn(20000, 0));
    for (const score of [6, 10, 14]) {
      expect(Math.abs(ratioOf(own, score))).toBeLessThan(0.1);
    }
  });

  it("weighs the sides alike, the conditions within a side, and the pictures within a condition", () => {
    const one = (isBad: boolean, condition: string, picture: string) => ({
      isBad,
      condition,
      picture,
      score: 0,
    });
    expect(
      weighed([
        one(true, "clean", "a"),
        one(true, "clean", "a"),
        one(true, "clean", "b"),
        one(true, "dim", "a"),
        one(false, "clean", "a"),
      ]),
    ).toEqual([1 / 16, 1 / 16, 1 / 8, 1 / 4, 1 / 2]);
  });

  it("does not move when a picture is looked at more often", () => {
    const samples = drawn(200, 3);
    const often = samples.flatMap((one, i) =>
      Array.from({ length: i % 7 === 0 ? 9 : 1 }, () => one),
    );
    const [own, other] = [ratioFrom(samples), ratioFrom(often)];
    expect(other.slope).toBeCloseTo(own.slope, 8);
    expect(other.height).toBeCloseTo(own.height, 8);
  });

  it("is refused where one side is missing or the two never meet", () => {
    const samples = drawn(50, 3);
    expect(() => ratioFrom(samples.filter(({ isBad }) => isBad))).toThrow(
      "good parts and defective ones",
    );
    expect(() => ratioFrom(drawn(50, 100))).toThrow("no ratio fits");
  });
});
