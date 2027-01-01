import { describe, expect, it } from "vitest";
import { framesLeft, looksOf } from "./crops.ts";
import type { QualityWord } from "./gate.ts";
import type { Box } from "./scene.ts";
import type { KnownSpeed } from "./track.ts";

const WHOLE: Box = [500, 200, 100, 100];
const NARROW: Box = [500, 200, 50, 160];
const CUT: Box = [0, 200, 40, 100];
const track = (box: Box, found = true) => ({
  number: 1,
  began: 0,
  box,
  found,
  speed: [null, null] as const,
  lot: 0,
});

const wordAfter = (
  frames: readonly (readonly [
    box: Box,
    held: QualityWord | null,
    crops: number,
  ])[],
  needed = 4,
) => {
  const looks = looksOf();
  for (const [box, held, crops] of frames) {
    looks
      .choose({ tracks: [track(box)], between: 33 }, held, crops)
      .forEach((number) => {
        looks.looked(number, needed);
      });
  }
  return looks.leave([1]);
};
const times = <T>(count: number, one: T) =>
  Array.from({ length: count }, () => one);

describe("the word with which a track ends", () => {
  it.each([
    [
      "never wholly in the frame",
      times(5, [CUT, null, 1] as const),
      "partly out of view",
    ],
    [
      "under 64 px wide in most of its frames",
      [...times(3, [NARROW, null, 1] as const), [WHOLE, null, 1] as const],
      "too small",
    ],
    [
      "wide enough in most of them",
      [
        ...times(2, [NARROW, null, 1] as const),
        ...times(4, [WHOLE, null, 1] as const),
      ],
      "enough looks",
    ],
    [
      "looked at often enough",
      times(4, [WHOLE, null, 1] as const),
      "enough looks",
    ],
    [
      "the crops went to others",
      times(9, [WHOLE, null, 0] as const),
      "not enough looks",
    ],
    [
      "gone too soon, and the gate held nothing",
      times(2, [WHOLE, null, 1] as const),
      "not enough looks",
    ],
    [
      "held in most of its frames",
      [
        ...times(3, [WHOLE, "blurred", 1] as const),
        ...times(5, [WHOLE, "moving", 1] as const),
        ...times(2, [WHOLE, null, 1] as const),
      ],
      "moving",
    ],
    [
      "held at times, though there was time enough",
      [
        ...times(3, [WHOLE, "blurred", 1] as const),
        ...times(6, [WHOLE, null, 0] as const),
      ],
      "not enough looks",
    ],
  ] as const)("%s", (_, frames, word) => {
    expect(wordAfter(frames)).toEqual([{ number: 1, word }]);
  });

  it("a part that needs three has enough with three", () => {
    expect(wordAfter(times(3, [WHOLE, null, 1] as const), 3)).toEqual([
      { number: 1, word: "enough looks" },
    ]);
  });

  it("a held frame gives no crop", () => {
    expect(
      looksOf().choose({ tracks: [track(WHOLE)], between: 33 }, "too dark", 2),
    ).toEqual([]);
  });
});

describe("how many worked frames a part stays wholly in the frame", () => {
  const at = (box: Box, speed: KnownSpeed) => framesLeft({ box, speed }, 100);

  it.each([
    ["to the right", [1000, 200, 100, 100], [0.5, 0], 1 + 3],
    ["to the left", [180, 200, 100, 100], [-0.5, 0], 1 + 3],
    ["downwards", [600, 500, 100, 100], [0, 0.5], 1 + 2],
    ["standing still", [600, 500, 100, 100], [0, 0], Infinity],
    ["no speed known", [600, 500, 100, 100], [null, null], Infinity],
    ["only the way down known", [600, 500, 100, 100], [null, 0.5], 1 + 2],
    ["out exactly on a worked frame", [629, 300, 100, 100], [0.55, 0], 1 + 10],
    ["cut already", [0, 500, 100, 100], [0.5, 0], 0],
  ] as const)("%s", (_, box, speed, left) => {
    expect(at(box, speed)).toBe(left);
  });
});
