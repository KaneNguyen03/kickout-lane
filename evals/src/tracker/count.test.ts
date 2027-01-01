import type { Box, Tracker } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import type { Belt, Handed, Shown } from "./boxes.ts";
import { countsOf, followed } from "./count.ts";

const boxes = Array.from({ length: 4 }, (_, i): Box => [i * 100, 0, 90, 90]);
const at = (place: number, ...of: number[]): Handed => ({
  box: [...(boxes[place] ?? [0, 0, 0, 0])] as unknown as Box,
  of,
});

const read = (
  frames: readonly (readonly (readonly [Handed, number | null])[])[],
  parts = 2,
) => {
  const shown = frames.map((frame): Shown => ({
    handed: frame.map(([handed]) => handed),
    whole: [0, 1].slice(0, parts),
    inside: [0, 1].slice(0, parts),
    inView: [0, 1].slice(0, parts),
  }));
  const belt = {
    parts,
    frames: new Map(shown.map((one, i) => [i, one])),
  } as unknown as Belt;
  let step = 0;
  const said: Tracker = {
    step: () => {
      const tracks = (frames[step] ?? []).flatMap(([{ box }, number]) =>
        number === null
          ? []
          : [
              {
                number,
                box,
                found: true,
                began: 0,
                speed: [null, null] as const,
                lot: 0,
              },
            ],
      );
      step += 1;
      return { tracks, between: null, ended: [] };
    },
    end: () => [],
  };
  return countsOf(
    belt,
    followed(
      belt,
      shown.map((_, i) => i),
      said,
    ),
  );
};

describe("what is counted, on cases worked out by hand", () => {
  it("two parts that keep their numbers", () => {
    const frame = [
      [at(0, 0), 1],
      [at(1, 1), 2],
    ] as const;
    expect(read([frame, frame, frame])).toEqual({
      parts: 2,
      kept: 2,
      shared: 0,
      lost: 0,
      exchanged: 0,
      foundAgain: 0,
      twoUnderOne: 0,
      onNothing: 0,
      tracks: 2,
    });
  });

  it("two parts that exchange their numbers are both shared, and two are exchanged", () => {
    expect(
      read([
        [
          [at(0, 0), 1],
          [at(1, 1), 2],
        ],
        [
          [at(0, 0), 2],
          [at(1, 1), 1],
        ],
      ]),
    ).toMatchObject({ shared: 2, exchanged: 2, foundAgain: 2, twoUnderOne: 2 });
  });

  it("a part found again under a new number is lost, and costs its neighbour nothing", () => {
    expect(
      read([
        [
          [at(0, 0), 1],
          [at(1, 1), 2],
        ],
        [
          [at(0, 0), 3],
          [at(1, 1), 2],
        ],
      ]),
    ).toMatchObject({ kept: 1, lost: 1, shared: 0, foundAgain: 1 });
  });

  it("a number that goes on to a stranger, or to nothing, is shared", () => {
    expect(
      read([[[at(0, 0), 1]], [[at(3), 1]], [[at(0, 0), 1]]], 1),
    ).toMatchObject({ shared: 1, kept: 0, onNothing: 0 });
    expect(read([[[at(0, 0), 1]], [[at(3), 5]]], 1)).toMatchObject({
      kept: 1,
      onNothing: 1,
      tracks: 2,
    });
  });

  it("a box round two others is another part's; a box round itself and another is not", () => {
    const others = [
      [[at(0, 0), 1]],
      [[at(2, 1, 2), 1]],
      [[at(0, 0), 1]],
    ] as const;
    expect(read(others, 1)).toMatchObject({ kept: 0, shared: 1 });
    const own = [[[at(0, 0), 1]], [[at(2, 0, 1), 1]], [[at(0, 0), 1]]] as const;
    expect(read(own, 1)).toMatchObject({ kept: 1, shared: 0 });
  });

  it("a whole view without a number is a loss, and a box round both is a view of neither", () => {
    expect(read([[[at(0, 0), null]], [[at(0, 0), 1]]], 1)).toMatchObject({
      lost: 1,
    });
    expect(
      read([
        [
          [at(0, 0), 1],
          [at(1, 1), 2],
        ],
        [[at(0, 0, 1), 1]],
        [
          [at(0, 0), 1],
          [at(1, 1), 2],
        ],
      ]),
    ).toMatchObject({ kept: 2, exchanged: 0 });
  });
});
