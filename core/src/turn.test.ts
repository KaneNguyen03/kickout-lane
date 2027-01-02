import { describe, expect, it } from "vitest";
import { turned } from "./crop.ts";
import { blank } from "./image.ts";
import type { Box } from "./scene.ts";
import { liesPinsUp, pinsOf } from "./turn.ts";

const BOX: Box = [20, 50, 184, 110];

const board = (light: number) => {
  const image = blank(224, 224);
  const fill = (
    [x, y, w, h]: Box,
    colour: readonly [number, number, number],
  ) => {
    for (let row = y; row < y + h; row += 1) {
      for (let column = x; column < x + w; column += 1) {
        image.data.set(
          colour.map((value) => value * light),
          (row * 224 + column) * 3,
        );
      }
    }
  };
  fill([0, 0, 224, 224], [120, 120, 120]);
  fill(BOX, [30, 60, 150]);
  for (let pin = 0; pin < 6; pin += 1) {
    fill([80 + 12 * pin, 160, 4, 18], [220, 220, 210]);
  }
  return image;
};
const BACK: Box = [20, 64, 184, 110];

describe("which way a board lies", () => {
  it("is read from where its pins stand out of the blue", () => {
    for (const light of [1, 0.3]) {
      expect(liesPinsUp(board(light), BOX)).toBe(false);
      expect(liesPinsUp(turned(board(light)), BACK)).toBe(true);
    }
  });

  it("is not told of a crop without a board", () => {
    expect(pinsOf(blank(224, 224), BOX)).toBeNull();
    expect(liesPinsUp(blank(224, 224), BOX)).toBe(false);
  });
});
