import type { Box, Plan } from "@kickout-lane/core";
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
    expect(read(belt)).toMatchObject({ enough: 2, bound: 2, crops: 10 });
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
});
