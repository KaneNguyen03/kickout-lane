import type { Box, Plan, Tracker } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import type { Belt, Shown } from "./boxes.ts";
import { looksIn, truthOf, type Way } from "./looks.ts";

const RULE: Way = { who: "by the rule", crops: 1 };
const PER_FRAME = 40;

const beltOf = (
  starts: readonly number[],
  { frames = 30, defective = starts.map(() => false), w = 100 } = {},
): Belt => {
  const shown = Array.from({ length: frames }, (_, frame): Shown => {
    const boxes = starts.map((x, i): Box => [
      x + PER_FRAME * frame,
      50 + 120 * i,
      w,
      100,
    ]);
    const inside = boxes.flatMap(([x], i) =>
      x >= 1 && x + w <= 1279 ? [i] : [],
    );
    return {
      handed: inside.map((i) => ({ box: boxes[i] ?? [0, 0, 1, 1], of: [i] })),
      whole: inside,
      inside,
      inView: inside,
    };
  });
  return {
    category: "drawn",
    pair: "drawn",
    parts: starts.length,
    defective,
    plan: { path: { direction: 1, speed: PER_FRAME } } as unknown as Plan,
    frames: new Map(shown.map((one, i) => [i, one])),
  };
};
const strange = (
  belt: Belt,
  frame: number,
  bend: (shown: Shown) => Shown,
): Belt => ({
  ...belt,
  frames: new Map(
    [...belt.frames].map(([at, shown]) => [
      at,
      at === frame ? bend(shown) : shown,
    ]),
  ),
});
const track = (number: number, box: Box) => ({
  number,
  box,
  found: true,
  began: 0,
  speed: [null, null] as const,
  lot: 0,
});
const saying = (
  numbersAt: (step: number) => readonly number[],
  between: number | null = null,
): Tracker => {
  let step = -1;
  return {
    step: (_at, boxes) => {
      step += 1;
      const numbers = numbersAt(step);
      return {
        tracks: boxes.flatMap((box, i) => {
          const number = numbers[i];
          return number === undefined ? [] : [track(number, box)];
        }),
        between,
        ended: [],
      };
    },
    end: () => [],
  };
};
const every = (belt: Belt) => [...belt.frames.keys()];
const read = (belt: Belt, way: Way = RULE) =>
  looksIn(belt, every(belt), truthOf(belt), null, way);

describe("who gets enough looks, on belts worked out by hand", () => {
  it("one good part gets four looks and no fifth, a defective one three", () => {
    expect(read(beltOf([10]))).toMatchObject({
      parts: 1,
      three: 1,
      four: 1,
      enough: 1,
      crops: 4,
      spentInVain: 0,
    });
    expect(read(beltOf([10], { defective: [true] }))).toMatchObject({
      three: 1,
      four: 0,
      enough: 1,
      crops: 3,
    });
  });

  it("five parts side by side for ten frames: two get their four looks, with two crops four do, and fair turns give nobody any", () => {
    const belt = beltOf([10, 10, 10, 10, 10], { frames: 10 });
    expect(read(belt)).toMatchObject({
      enough: 2,
      bound: 2,
      crops: 10,
      givenUpWrongly: 0,
    });
    expect(read(belt, { ...RULE, who: "fair turns" })).toMatchObject({
      enough: 0,
      three: 0,
      crops: 10,
      spentInVain: 10,
    });
    expect(read(belt, { ...RULE, crops: 2 })).toMatchObject({
      enough: 4,
      crops: 18,
    });
  });

  it("a part with three frames left waits behind one that has time enough", () => {
    expect(
      read(beltOf([1279 - 100 - 2 * PER_FRAME, 10], { frames: 5 })),
    ).toMatchObject({ enough: 1, givenUpWrongly: 0 });
  });

  it("a part under 64 px wide gets no look, unless the line is left out", () => {
    const narrow = beltOf([10], { w: 60 });
    expect(read(narrow)).toMatchObject({ crops: 0, enough: 0 });
    expect(read(narrow, { ...RULE, narrowest: 0 })).toMatchObject({
      enough: 1,
    });
  });

  it("after a quarter of the width: a part 200 px wide is looked at every second frame", () => {
    const belt = beltOf([10], { w: 200, frames: 7 });
    expect(read(belt)).toMatchObject({ enough: 1 });
    expect(read(belt, { ...RULE, afterAQuarter: true })).toMatchObject({
      crops: 4,
      enough: 1,
    });
    expect(
      read(beltOf([10], { w: 200, frames: 6 }), {
        ...RULE,
        afterAQuarter: true,
      }),
    ).toMatchObject({ crops: 3, enough: 0 });
  });

  it("threes for the defective parts first, then fours, and no choice passes that", () => {
    const belt = beltOf([10, 10, 10, 10], {
      frames: 10,
      defective: [true, true, false, false],
    });
    expect(read(belt)).toMatchObject({ enough: 3, bound: 3, crops: 10 });
    expect(
      read(beltOf([10, 10, 10], { frames: 9, defective: [true, true, true] })),
    ).toMatchObject({ enough: 3, bound: 3 });
  });

  it("a crop on nothing and one on two parts count as such, and as taken from a part that waits", () => {
    const belt = strange(beltOf([10], { frames: 6 }), 0, (shown) => ({
      ...shown,
      handed: [...shown.handed, { box: [900, 400, 100, 100], of: [] }],
    }));
    const numbers = (step: number) => (step === 0 ? [2, 1] : [2]);
    expect(
      looksIn(belt, every(belt), saying(numbers), null, RULE),
    ).toMatchObject({ onNothing: 0, onNothingInstead: 0 });
    const wide = saying(numbers);
    expect(
      looksIn(
        belt,
        every(belt),
        {
          ...wide,
          step: (at, boxes) => {
            const said = wide.step(at, boxes);
            return {
              ...said,
              tracks: said.tracks.map((one) => ({
                ...one,
                lot: one.number === 1 ? 0 : 1,
              })),
            };
          },
        },
        null,
        RULE,
      ),
    ).toMatchObject({ onNothing: 1, onNothingInstead: 1, enough: 1 });
    const both = strange(beltOf([10], { frames: 6 }), 0, (shown) => ({
      ...shown,
      handed: shown.handed.map(({ box }) => ({ box, of: [0, 1] })),
    }));
    expect(
      looksIn(
        both,
        every(both),
        saying(() => [1]),
        null,
        RULE,
      ),
    ).toMatchObject({ onNothing: 1, onNothingInstead: 0 });
  });

  it("looks under a number that was nothing's as well count for nobody, nor do looks spread over two numbers", () => {
    const belt = strange(beltOf([10], { frames: 8 }), 7, (shown) => ({
      ...shown,
      handed: [{ box: [900, 400, 100, 100], of: [] }],
    }));
    expect(
      looksIn(
        belt,
        every(belt),
        saying(() => [1]),
        null,
        RULE,
      ),
    ).toMatchObject({ enough: 0, three: 0, spentInVain: 4 });
    const plain = beltOf([10], { frames: 5 });
    expect(
      looksIn(
        plain,
        every(plain),
        saying((step) => [step < 2 ? 1 : 2]),
        null,
        RULE,
      ),
    ).toMatchObject({ enough: 0, three: 1, crops: 5 });
  });

  it("a part given up by a forecast that was wrong is counted, by the looks that it truly needs", () => {
    const wrong = (defective: boolean) => {
      const belt = beltOf([10, 10], {
        frames: 3,
        defective: [defective, false],
      });
      const slow = saying(() => [1, 2], 1);
      return looksIn(
        belt,
        every(belt),
        {
          ...slow,
          step: (at, boxes) => {
            const said = slow.step(at, boxes);
            return {
              ...said,
              tracks: said.tracks.map((one) => ({
                ...one,
                lot: one.number === 1 ? 1 : 0,
                speed: [one.number === 1 ? 900 : null, null] as const,
              })),
            };
          },
        },
        null,
        RULE,
      );
    };
    expect(wrong(true)).toMatchObject({ givenUpWrongly: 1, enough: 0 });
    expect(wrong(false)).toMatchObject({ givenUpWrongly: 0, enough: 0 });
  });

  it("crops spent in vain are told apart: spare ones, and those of a forecast that was too long", () => {
    const belt = beltOf([10], { frames: 2 });
    expect(
      looksIn(
        belt,
        every(belt),
        saying(() => [1]),
        null,
        RULE,
      ),
    ).toMatchObject({ spentInVain: 2, spare: 0, forecastTooLong: 2 });
    const quick = saying(() => [1], 1);
    expect(
      looksIn(
        belt,
        every(belt),
        {
          ...quick,
          step: (at, boxes) => {
            const said = quick.step(at, boxes);
            return {
              ...said,
              tracks: said.tracks.map((one) => ({
                ...one,
                speed: [900, null] as const,
              })),
            };
          },
        },
        null,
        RULE,
      ),
    ).toMatchObject({ spentInVain: 2, spare: 2, forecastTooLong: 0 });
  });

  it("the picture's shifts must be as many as the frames", () => {
    const belt = beltOf([10], { frames: 4 });
    expect(() => looksIn(belt, every(belt), truthOf(belt), [], RULE)).toThrow(
      "0 shifts of 4 frames",
    );
  });
});
