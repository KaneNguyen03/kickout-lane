import { blank, streamOf, type Condition, type Rgb } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { lookAt } from "../harness/light.ts";
import type { Entry } from "../sequences/catalogue.ts";

const drawn = (width: number, height: number): Rgb => {
  const random = streamOf("a drawn photograph");
  const cells = Array.from({ length: 4000 }, () => random.between(60, 190));
  const image = blank(width, height);
  for (let i = 0; i < width * height; i += 1) {
    const cell = Math.floor(i / width / 13) * 61 + Math.floor((i % width) / 21);
    image.data.fill(cells[cell % 4000] ?? 0, i * 3, i * 3 + 3);
  }
  return image;
};
const entry = {
  ...entriesOf("calibration")[0],
  file: "package.json",
} as Entry;
const photo = drawn(entry.width, entry.height);
const lettersUnder = (condition: Condition) =>
  lookAt(entry, condition, photo).quality;

describe("the look that will read test, on a drawn picture", () => {
  it.each([
    ["shake", "g".repeat(8) + "o".repeat(13) + "I".repeat(79)],
    ["glare", "g".repeat(16) + "C".repeat(84)],
  ] as const)("leaves its letters under severe %s", (kind, letters) => {
    expect(lettersUnder({ kind, level: "severe" })).toBe(letters);
  });
});
