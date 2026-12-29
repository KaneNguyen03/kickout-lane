import type { Box } from "@kickout-lane/core";
import type {
  FigureName,
  HandIn,
  HandedSequence,
  HoldReason,
  Reading,
  Scene,
  ScenePart,
  Word,
} from "./types.ts";

type Says = readonly [since: number, word: Word | null, reason?: HoldReason];

type Follow = {
  readonly track: number;
  readonly at: Box;
  readonly from: number;
  readonly to?: number;
  readonly says: readonly Says[];
  readonly score?: number | null;
  readonly peaks?: Readonly<Record<number, readonly [number, number, number]>>;
  readonly aside?: number;
};

type World = {
  readonly parts?: readonly ScenePart[];
  readonly defects?: readonly Box[];
  readonly frames?: readonly number[];
  readonly left?: (frame: number) => number;
  readonly picture?: string;
  readonly condition?: string;
};

export type Case = {
  readonly name: string;
  readonly because: string;
  readonly scenes: readonly Scene[];
  readonly handIn: HandIn;
  readonly readings?: readonly Partial<Reading>[];
  readonly figures?: readonly {
    readonly figure: FigureName;
    readonly condition: string;
    readonly value: number;
    readonly of: number;
    readonly low?: number;
    readonly high?: number;
  }[];
};

const TOP = 260;
const thirteen = Array.from({ length: 13 }, (_, t) => t);
const steps50 = (t: number) => 50 * t - 300;
const steps20 = (t: number) => 20 * t;

const A: Box = [20, 50, 100, 100];
const B: Box = [280, 50, 100, 100];
const DEFECT: Box = [60, 90, 20, 20];
const good = (box: Box): ScenePart => ({
  box,
  defective: false,
  touching: false,
});
const bad = (box: Box): ScenePart => ({
  box,
  defective: true,
  touching: false,
});

const scene = (
  sequence: string,
  {
    parts = [good(B), good(A)],
    defects = [],
    frames = thirteen,
    left = steps50,
    picture = sequence,
    condition = "clean",
  }: World = {},
): Scene => ({
  sequence,
  picture,
  category: "candle",
  condition,
  label: defects.length > 0 ? "anomaly" : "normal",
  photo: { width: 400, height: 200 },
  scaled: { width: 400, height: 200 },
  parts,
  defects,
  frames: frames.map((frame) => ({
    frame,
    pose: {
      x: left(frame) + 200,
      y: TOP + 100,
      angle: 0,
      beltX: 0,
      beltY: 0,
    },
  })),
});

const handed = (
  { sequence, frames }: Scene,
  stood: number | null,
  follows: readonly Follow[],
  left: (frame: number) => number = steps50,
): HandedSequence => ({
  sequence,
  stood,
  frames: frames.flatMap(({ frame }) => {
    const tracks = follows
      .filter(({ from, to = 12 }) => frame >= from && frame <= to)
      .map(({ track, at, says, score = null, peaks = {}, aside = 0 }) => {
        const [, verdict = null, reason] =
          [...says].reverse().find(([since]) => since <= frame) ?? [];
        const peak = peaks[frame];
        const box: Box = [
          left(frame) + at[0] + aside,
          TOP + at[1],
          at[2],
          at[3],
        ];
        return {
          track,
          box,
          verdict,
          ...(reason ? { reason } : {}),
          score,
          peak: peak
            ? ([left(frame) + peak[0], TOP + peak[1], peak[2]] as const)
            : null,
        };
      });
    return tracks.length > 0 ? [{ frame, tracks }] : [];
  }),
});

const file = (...sequences: readonly HandedSequence[]): HandIn => ({
  format: 1,
  inspector: "worked by hand",
  sequences,
});

const one = (
  name: string,
  because: string,
  world: Scene,
  stood: number | null,
  follows: readonly Follow[],
  reading: Partial<Reading>,
  left: (frame: number) => number = steps50,
): Case => ({
  name,
  because,
  scenes: [world],
  handIn: file(handed(world, stood, follows, left)),
  readings: [reading],
});

const spoiled = { parts: [good(B), bad(A)], defects: [DEFECT] } as const;
const passB: Follow = {
  track: 1,
  at: B,
  from: 1,
  says: [
    [1, null],
    [4, "PASS"],
  ],
  score: 0.1,
};
const failA: Follow = {
  track: 2,
  at: A,
  from: 6,
  says: [
    [6, null],
    [8, "FAIL"],
  ],
  score: 0.9,
  peaks: { 9: [70, 100, 0.8] },
};
const passA: Follow = {
  track: 2,
  at: A,
  from: 6,
  says: [
    [6, null],
    [9, "PASS"],
  ],
  score: 0.2,
};

const picture = (
  sequence: string,
  label: "normal" | "anomaly",
  word: Word,
  score: number,
  world: World = {},
) => {
  const made = scene(sequence, {
    parts: [label === "anomaly" ? bad(A) : good(A)],
    defects: label === "anomaly" ? [DEFECT] : [],
    ...world,
  });
  const says: Says[] =
    word === "HOLD"
      ? [[6, "HOLD", "blurred"]]
      : [
          [6, null],
          [9, word],
        ];
  return {
    scene: made,
    handed: handed(made, word === "HOLD" ? null : 9, [
      { track: 1, at: A, from: 6, says, score },
    ]),
  };
};

const several = (
  name: string,
  because: string,
  pictures: readonly ReturnType<typeof picture>[],
  figures: NonNullable<Case["figures"]>,
): Case => ({
  name,
  because,
  scenes: pictures.map(({ scene: made }) => made),
  handIn: file(...pictures.map(({ handed: sequence }) => sequence)),
  figures,
});

const fourParts = (scores: readonly (number | null)[]) => {
  const at = [20, 120, 220, 320].map((x): Box => [x, 50, 60, 100]);
  const world = scene("s", {
    parts: at.map((box, i) => (i === 0 ? bad(box) : good(box))),
    defects: [[30, 90, 20, 20]],
    left: steps20,
  });
  const follows = at.map((box, i): Follow => ({
    track: i,
    at: box,
    from: 0,
    says: [
      [0, null],
      [3, i === 0 ? "FAIL" : "PASS"],
    ],
    score: scores[i] ?? null,
  }));
  return { world, follows };
};

const ranked = (
  name: string,
  because: string,
  scores: readonly (number | null)[],
  within: number,
): Case => {
  const { world, follows } = fourParts(scores);
  return one(name, because, world, 3, follows, { within }, steps20);
};

const touchingBox: Box = [20, 50, 200, 100];
const touchingScene = scene("s", {
  parts: [{ box: touchingBox, defective: false, touching: true }],
  left: steps20,
});
const half = (track: number, x: number, says: readonly Says[]): Follow => ({
  track,
  at: [x, 50, 100, 100],
  from: 0,
  says,
  score: 0.1,
});

const chanceOfOne = 0.0277806;

const from = (start: number) => (t: number) => start + 20 * t;
const quickA: Follow = {
  track: 2,
  at: A,
  from: 0,
  says: [
    [0, null],
    [2, "FAIL"],
  ],
  score: 0.9,
};
const quickB: Follow = {
  track: 1,
  at: B,
  from: 0,
  says: [
    [0, null],
    [3, "PASS"],
  ],
  score: 0.1,
};
const aside = (px: number): readonly Follow[] => [
  { ...quickB, aside: px },
  { ...quickB, track: 2, at: A, aside: px },
];
const besideTouching = scene("s", {
  parts: [
    good([20, 50, 60, 100]),
    { box: [120, 50, 200, 100], defective: false, touching: true },
  ],
  left: steps20,
});
const smallOnTouching = (side: number): readonly Follow[] => [
  { ...quickB, at: [20, 50, 60, 100] },
  { ...quickA, at: [200, 80, side, side] },
];

const TALL: Box = [140, 0, 100, 200];
const passTall: Follow = {
  track: 3,
  at: TALL,
  from: 4,
  says: [
    [4, null],
    [7, "PASS"],
  ],
  score: 0.1,
};
const singles: readonly Box[] = [
  [100, 50, 20, 100],
  [20, 50, 60, 100],
  [140, 50, 60, 100],
];
const twoParts = (sequence: string, follows: readonly Follow[]) => {
  const made = scene(sequence, { left: steps20 });
  return { scene: made, handed: handed(made, 3, follows, steps20) };
};

export const cases: readonly Case[] = [
  one(
    "01 a defective part failed, its neighbour passed",
    "A is whole in view from frame 6, FAIL since 8: 8 - 6 + 1 = 3 frames. A scores 0.9 over B's 0.1. The point (70, 100) is the middle of the defect. Grown by 100/56 = 1.786 a side, the defect covers 23.571 x 23.571 = 555.61 of 20,000 px: 0.02778.",
    scene("s", spoiled),
    8,
    [passB, failA],
    {
      verdict: "FAIL",
      time: 3,
      score: 0.9,
      within: 1,
      peak: { hit: true, chance: chanceOfOne },
      onNothing: 0,
      doubles: 0,
      switches: 0,
      early: 0,
      revised: 0,
      offset: 0,
    },
  ),
  one(
    "02 two good parts passed, the slower one gives the time",
    "B is whole from frame 1, PASS since 5: 5 frames. A is whole from 6, PASS since 9: 4 frames. The slowest is 5.",
    scene("s"),
    9,
    [
      {
        ...passB,
        says: [
          [1, null],
          [5, "PASS"],
        ],
      },
      passA,
    ],
    { verdict: "PASS", time: 5, reason: null, peak: null, within: null },
  ),
  one(
    "03 one part held holds the picture",
    "B passes, A is held as too dark: no FAIL, not every part PASS.",
    scene("s"),
    null,
    [passB, { ...passA, says: [[6, "HOLD", "too dark"]] }],
    { verdict: "HOLD", reason: "too dark", time: null },
  ),
  one(
    "04 a part nobody tracked holds the picture",
    "The inspector's own tracks all say PASS, so it says its verdict stood at 4. A was never tracked.",
    scene("s"),
    4,
    [passB],
    { verdict: "HOLD", reason: "never tracked", time: null },
  ),
  one(
    "05 a good part failed fails a normal picture",
    "B FAIL since 3, the third frame that shows it whole: 3 frames. That is the quickest FAIL.",
    scene("s"),
    3,
    [
      {
        ...passB,
        says: [
          [1, null],
          [3, "FAIL"],
        ],
      },
      passA,
    ],
    { verdict: "FAIL", time: 3 },
  ),
  one(
    "06 a PASS after two whole views does not count",
    "A is whole in frames 6 and 7, PASS since 7: two views of the four a PASS needs.",
    scene("s"),
    7,
    [
      passB,
      {
        ...passA,
        says: [
          [6, null],
          [7, "PASS"],
        ],
      },
    ],
    { verdict: "HOLD", reason: "early verdict", early: 1, time: null },
  ),
  one(
    "07 a FAIL after two whole views does not count",
    "A is whole in frames 6 and 7, FAIL since 7: two views of the three a FAIL needs. Case 01 fails one frame later and counts.",
    scene("s", spoiled),
    7,
    [
      passB,
      {
        ...failA,
        says: [
          [6, null],
          [7, "FAIL"],
        ],
      },
    ],
    { verdict: "HOLD", reason: "early verdict", early: 1 },
  ),
  one(
    "08 a word given on the first sight and never changed is early",
    "A shows a fifth of itself at frame 4 and says PASS from there on: the run began before A was whole, so it never counts.",
    scene("s"),
    4,
    [passB, { ...passA, from: 4, says: [[4, "PASS"]] }],
    { verdict: "HOLD", reason: "early verdict", early: 1 },
  ),
  one(
    "09 a PASS after a FAIL: the last word counts, from its own start",
    "A says FAIL at 8 and 9, PASS since 10: 10 - 6 + 1 = 5 frames, one changed verdict.",
    scene("s", spoiled),
    10,
    [
      passB,
      {
        ...failA,
        says: [
          [6, null],
          [8, "FAIL"],
          [10, "PASS"],
        ],
      },
    ],
    { verdict: "PASS", time: 5, revised: 1 },
  ),
  one(
    "10 two tracks on one part count it once",
    "Tracks 2 and 3 lie on A in the same frames. The picture has two parts, not three.",
    scene("s", spoiled),
    8,
    [passB, failA, { ...failA, track: 3 }],
    { verdict: "FAIL", time: 3, doubles: 1, switches: 0, within: 1 },
  ),
  one(
    "11 a FAIL where there is no part fails the picture",
    "Track 9 stands at left + 150, between the parts, where nothing is: IoU 0 with both.",
    scene("s"),
    3,
    [
      passB,
      passA,
      {
        track: 9,
        at: [150, 50, 80, 80],
        from: 2,
        says: [
          [2, null],
          [3, "FAIL"],
        ],
      },
    ],
    { verdict: "FAIL", time: null, onNothing: 1 },
  ),
  one(
    "12 a part handed from one track to another",
    "Track 2 leaves A at frame 7 as HOLD. Track 3 takes it from 8 and says PASS since 11, its own fourth view (8, 9, 10, 11): 11 - 6 + 1 = 6 frames, on two tracks that never met.",
    scene("s"),
    null,
    [
      passB,
      { ...passA, to: 7, says: [[6, "HOLD", "partly out of view"]] },
      {
        ...passA,
        track: 3,
        from: 8,
        says: [
          [8, null],
          [11, "PASS"],
        ],
      },
    ],
    { verdict: "PASS", time: 6, switches: 1, doubles: 0, early: 0 },
  ),
  one(
    "13 boxes one frame late still lie on their parts, one frame's travel off",
    "At 20 px a frame a box from the frame before overlaps 80 of 120 px: IoU 0.667, over 0.5. Middle to middle it is 20 px off.",
    scene("s", { left: steps20 }),
    3,
    [
      {
        track: 1,
        at: B,
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        aside: -20,
      },
      {
        track: 2,
        at: A,
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        aside: -20,
      },
    ],
    { verdict: "PASS", offset: 20, onNothing: 0 },
    steps20,
  ),
  one(
    "14 boxes 40 px off lie on nothing",
    "60 of 140 px: IoU 0.429, under 0.5. Both tracks are on nothing, both parts were never tracked, and a PASS on nothing passes nothing.",
    scene("s", { left: steps20 }),
    3,
    [
      {
        track: 1,
        at: B,
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        aside: 40,
      },
      {
        track: 2,
        at: A,
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        aside: 40,
      },
    ],
    { verdict: "HOLD", reason: "never tracked", onNothing: 2, offset: null },
    steps20,
  ),
  ranked(
    "15 the defective part scores over two of three good ones",
    "0.9 beats 0.1 and 0.5 and loses to 0.95: 2 of 3 pairs.",
    [0.9, 0.1, 0.5, 0.95],
    2 / 3,
  ),
  ranked(
    "16 one score for every part says nothing",
    "Three ties at a half each: 0.5.",
    [0.7, 0.7, 0.7, 0.7],
    0.5,
  ),
  ranked(
    "17 a part without a score loses its pair",
    "0.9 beats 0.1 and 0.2; the pair with the part that has no score is lost: 2 of 3, not 2 of 2.",
    [0.9, 0.1, null, 0.2],
    2 / 3,
  ),
  one(
    "18 a box of touching capsules is left out of the comparison",
    "The defective part scores 0.4 over the good single part's 0.2: 1 of 1. The touching box's 0.9 is not compared; with it the figure would be a half.",
    scene("s", {
      parts: [
        bad([20, 50, 60, 100]),
        good([100, 50, 60, 100]),
        { box: [200, 50, 180, 100], defective: false, touching: true },
      ],
      defects: [[30, 90, 20, 20]],
      left: steps20,
    }),
    3,
    [
      {
        track: 1,
        at: [20, 50, 60, 100],
        from: 0,
        says: [
          [0, null],
          [3, "FAIL"],
        ],
        score: 0.4,
      },
      {
        track: 2,
        at: [100, 50, 60, 100],
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        score: 0.2,
      },
      {
        track: 3,
        at: [200, 50, 180, 100],
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
        score: 0.9,
      },
    ],
    { within: 1 },
    steps20,
  ),
  one(
    "19 one of two capsules in a touching box held",
    "Each track lies wholly inside the box, so both are on it. One HOLD holds the box, where a single part would pass.",
    touchingScene,
    null,
    [
      half(1, 20, [
        [0, null],
        [3, "PASS"],
      ]),
      half(2, 120, [[0, "HOLD", "moving"]]),
    ],
    { verdict: "HOLD", reason: "moving", doubles: 0, onNothing: 0 },
    steps20,
  ),
  one(
    "20 both capsules in a touching box passed",
    "Both tracks PASS since 3, the fourth frame: 4 frames.",
    touchingScene,
    3,
    [
      half(1, 20, [
        [0, null],
        [3, "PASS"],
      ]),
      half(2, 120, [
        [0, null],
        [3, "PASS"],
      ]),
    ],
    { verdict: "PASS", time: 4, doubles: 0 },
    steps20,
  ),
  one(
    "21 one picture has one point, the highest",
    "The peak on the defect has 0.8, one on the good part 0.9: the picture's point misses.",
    scene("s", spoiled),
    8,
    [{ ...passB, peaks: { 8: [330, 100, 0.9] } }, failA],
    { peak: { hit: false, chance: chanceOfOne } },
  ),
  one(
    "22 a peak on a part not whole in view is not counted",
    "At frame 5 A shows 0.7 of itself, and its peak of 0.99 on the defect is passed over. The next, 0.8 at (100, 60), lies off it.",
    scene("s", spoiled),
    8,
    [
      passB,
      {
        ...failA,
        from: 5,
        says: [
          [5, null],
          [8, "FAIL"],
        ],
        peaks: { 5: [70, 100, 0.99], 9: [100, 60, 0.8] },
      },
    ],
    { peak: { hit: false, chance: chanceOfOne } },
  ),
  one(
    "23 two defects that overlap are one area",
    "Side by side they cover 33.571 x 23.571 = 791.33 px of 20,000: 0.03957, not twice 0.02778.",
    scene("s", { ...spoiled, defects: [DEFECT, [70, 90, 20, 20]] }),
    8,
    [passB, failA],
    { peak: { hit: true, chance: 0.0395663 } },
  ),
  one(
    "24 a point 1 px beside the defect hits, by half a heatmap cell",
    "The defect ends at x = 80 and is grown to 81.786. The point is at 81.",
    scene("s", spoiled),
    8,
    [passB, { ...failA, peaks: { 9: [81, 100, 0.8] } }],
    { peak: { hit: true, chance: chanceOfOne } },
  ),
  one(
    "25 a point 2 px beside the defect misses",
    "82 lies beyond 81.786.",
    scene("s", spoiled),
    8,
    [passB, { ...failA, peaks: { 9: [82, 100, 0.8] } }],
    { peak: { hit: false, chance: chanceOfOne } },
  ),
  one(
    "26 a dropped frame costs time on the clock",
    "Frame 7 never arrived. A is whole in 6, 8 and 9, so its FAIL counts from 9: 9 - 6 + 1 = 4 frames, though 3 arrived.",
    scene("s", { ...spoiled, frames: thirteen.filter((t) => t !== 7) }),
    9,
    [
      passB,
      {
        ...failA,
        says: [
          [6, null],
          [9, "FAIL"],
        ],
      },
    ],
    { verdict: "FAIL", time: 4 },
  ),
  one(
    "27 a frame counted twice across a gap is an early verdict",
    "Frame 7 never arrived. A FAIL since 8 claims three views where 6 and 8 are two.",
    scene("s", { ...spoiled, frames: thirteen.filter((t) => t !== 7) }),
    8,
    [passB, failA],
    { verdict: "HOLD", reason: "early verdict", early: 1 },
  ),
  several(
    "28 a HOLD stays in every denominator but one",
    "Four anomalous pictures: two FAIL, one HOLD, one PASS. Four normal: two PASS, one FAIL, one HOLD. Coverage 6 of 8, Wilson 0.409 to 0.929. Recall 2 of 4, not 2 of 3. False alarm 1 of 4. Wrong among the six with a verdict: 2.",
    [
      picture("a1", "anomaly", "FAIL", 0.9),
      picture("a2", "anomaly", "FAIL", 0.8),
      picture("a3", "anomaly", "HOLD", 0.5),
      picture("a4", "anomaly", "PASS", 0.1),
      picture("n1", "normal", "PASS", 0.1),
      picture("n2", "normal", "PASS", 0.2),
      picture("n3", "normal", "FAIL", 0.7),
      picture("n4", "normal", "HOLD", 0.3),
    ],
    [
      {
        figure: "coverage",
        condition: "clean",
        value: 0.75,
        of: 8,
        low: 0.4093,
        high: 0.9285,
      },
      { figure: "defect recall", condition: "clean", value: 0.5, of: 4 },
      { figure: "false alarm", condition: "clean", value: 0.25, of: 4 },
      { figure: "committed wrong", condition: "clean", value: 1 / 3, of: 6 },
      { figure: "part recall", condition: "clean", value: 0.5, of: 4 },
      { figure: "part false alarm", condition: "clean", value: 0.25, of: 4 },
    ],
  ),
  several(
    "29 a picture's score against another picture's",
    "0.9 beats 0.5 and 0.1; 0.4 beats 0.1 and loses to 0.5: 3 of 4 pairs, whatever the verdicts.",
    [
      picture("a1", "anomaly", "HOLD", 0.9),
      picture("a2", "anomaly", "PASS", 0.4),
      picture("n1", "normal", "FAIL", 0.5),
      picture("n2", "normal", "PASS", 0.1),
    ],
    [{ figure: "picture AUROC", condition: "clean", value: 0.75, of: 4 }],
  ),
  several(
    "30 four sequences of one photograph are one picture",
    "p1 has a verdict under all four mild conditions, p2 under none: a half, over two pictures and not eight sequences. Drawing pictures gives 0 a quarter of the time, so the interval is 0 to 1. Drawing the eight sequences apart would give all HOLD once in 256 and 0.125 to 0.875.",
    ["dim-mild", "jpeg-mild", "noise-mild", "glare-mild"].flatMap(
      (condition) => [
        picture(`p1-${condition}`, "normal", "PASS", 0.1, {
          picture: "p1",
          condition,
        }),
        picture(`p2-${condition}`, "normal", "HOLD", 0.1, {
          picture: "p2",
          condition,
        }),
      ],
    ),
    [
      {
        figure: "coverage",
        condition: "every mild",
        value: 0.5,
        of: 2,
        low: 0,
        high: 1,
      },
    ],
  ),
  one(
    "31 a view seen by another track is not this one's",
    "Track 2 holds A from frame 6 to 12. Track 3 appears on A in frame 9 alone and says FAIL: one view of its own of the three it needs. A is held.",
    scene("s", spoiled),
    9,
    [
      passB,
      { ...passA, says: [[6, "HOLD", "blurred"]] },
      { track: 3, at: A, from: 9, to: 9, says: [[9, "FAIL"]], score: 0.9 },
    ],
    { verdict: "HOLD", early: 1, doubles: 1 },
  ),
  one(
    "32 a view taken beside the part is no view",
    "Track 2 stands 60 px beside A in frames 6 and 7 (40 of 160 px, IoU 0.25) and on it from 8. Its FAIL since 9 rests on 8 and 9: two views of three.",
    scene("s", spoiled),
    9,
    [
      passB,
      { track: 2, at: [80, 50, 100, 100], from: 6, to: 7, says: [[6, null]] },
      {
        ...failA,
        from: 8,
        says: [
          [8, null],
          [9, "FAIL"],
        ],
      },
    ],
    { early: 1, verdict: "HOLD" },
  ),
  one(
    "33 an early word taken back is early all the same, and the last word counts",
    "A says FAIL in frame 6 after one view, null in 7, FAIL since 8 after three. The last word counts: 8 - 6 + 1 = 3 frames.",
    scene("s", spoiled),
    8,
    [
      passB,
      {
        ...failA,
        says: [
          [6, "FAIL"],
          [7, null],
          [8, "FAIL"],
        ],
      },
    ],
    { verdict: "FAIL", time: 3, early: 1, revised: 1 },
  ),
  one(
    "34 a speck on a box of touching capsules is on nothing",
    "The single part covers 6,000 px, so a box on the touching one needs 1,500. One of 10 x 10 px lies wholly inside it and follows nothing.",
    scene("s", {
      parts: [
        good([20, 50, 60, 100]),
        { box: [120, 50, 200, 100], defective: false, touching: true },
      ],
      left: steps20,
    }),
    0,
    [
      {
        track: 1,
        at: [20, 50, 60, 100],
        from: 0,
        says: [
          [0, null],
          [3, "PASS"],
        ],
      },
      { track: 2, at: [200, 90, 10, 10], from: 0, says: [[0, "FAIL"]] },
    ],
    { verdict: "FAIL", onAPart: false, onNothing: 1 },
    steps20,
  ),
  one(
    "35 a defect with less than half of itself in view does not count",
    "At frame 0 the frame's edge cuts 9 px off A, which is whole at 0.91. The defect is 17 px wide and starts at A's edge: 8 of 17 are in view, 0.471. The point on it misses, and with no defect in view chance is 0.",
    scene("s", {
      parts: [good(B), bad(A)],
      defects: [[20, 90, 17, 20]],
      left: from(-29),
    }),
    2,
    [quickB, { ...quickA, peaks: { 0: [33, 100, 0.8] } }],
    { verdict: "FAIL", peak: { hit: false, chance: 0 } },
    from(-29),
  ),
  one(
    "36 a defect with more than half of itself in view counts",
    "The same with a defect 19 px wide: 10 of 19 are in view, 0.526. It hits. Grown it covers 22.571 x 23.571 = 532.04 px, 42.09 of them beside A: 532.04 of 20,042.09 is 0.02655. A was whole at 0.91 in frame 0, so frames 0 to 2 are three views and the FAIL since 2 counts, after 3 frames.",
    scene("s", {
      parts: [good(B), bad(A)],
      defects: [[20, 90, 19, 20]],
      left: from(-29),
    }),
    2,
    [quickB, { ...quickA, peaks: { 0: [33, 100, 0.8] } }],
    {
      verdict: "FAIL",
      time: 3,
      early: 0,
      peak: { hit: true, chance: 0.0265462 },
    },
    from(-29),
  ),
  one(
    "37 a part 0.89 in view is not whole",
    "At frame 0 the frame's edge cuts 11 px off A. Its FAIL since 2 rests on frames 1 and 2: two views of three.",
    scene("s", { ...spoiled, left: from(-31) }),
    2,
    [quickB, quickA],
    { verdict: "HOLD", reason: "early verdict", early: 1 },
    from(-31),
  ),
  one(
    "38 boxes 33 px off still lie on their parts",
    "67 of 133 px: IoU 0.504.",
    scene("s", { left: steps20 }),
    3,
    aside(33),
    { verdict: "PASS", offset: 33, onNothing: 0 },
    steps20,
  ),
  one(
    "39 boxes 34 px off lie on nothing",
    "66 of 134 px: IoU 0.493.",
    scene("s", { left: steps20 }),
    3,
    aside(34),
    { verdict: "HOLD", reason: "never tracked", onNothing: 2 },
    steps20,
  ),
  one(
    "40 a box of a quarter of a single part lies on a touching one",
    "The single part covers 6,000 px, a quarter is 1,500. 39 x 39 is 1,521.",
    besideTouching,
    2,
    smallOnTouching(39),
    { verdict: "FAIL", onAPart: true, onNothing: 0, time: 3 },
    steps20,
  ),
  one(
    "41 a box of less than a quarter lies on nothing",
    "38 x 38 is 1,444.",
    besideTouching,
    2,
    smallOnTouching(38),
    { verdict: "FAIL", onAPart: false, onNothing: 1, time: null },
    steps20,
  ),
  one(
    "42 a defect grows by the median part, not by the largest",
    "The longer sides are 100, 100 and 200 px, the median 100: the defect is grown by 1.786 to 81.786, and a point at 82 misses. By the largest it would reach 83.571, by the mean 82.381. Of the parts' 40,000 px it covers 555.61: 0.01389.",
    scene("s", { ...spoiled, parts: [...spoiled.parts, good(TALL)] }),
    8,
    [passB, { ...failA, peaks: { 9: [82, 100, 0.8] } }, passTall],
    { verdict: "FAIL", peak: { hit: false, chance: 0.0138903 } },
  ),
  one(
    "43 a touching box is measured by the median single part, not by the smallest",
    "The single parts cover 2,000, 6,000 and 6,000 px, so a box on the touching one needs 1,500, and 38 x 38 = 1,444 lies on nothing. By the smallest it would need 500.",
    scene("s", {
      parts: [
        ...singles.map(good),
        { box: [220, 50, 160, 100], defective: false, touching: true },
      ],
      left: steps20,
    }),
    2,
    [
      ...singles.map((at, i) => ({ ...quickB, track: 3 + i, at })),
      { ...quickA, at: [280, 80, 38, 38] },
    ],
    { verdict: "FAIL", onAPart: false, onNothing: 1, time: null },
    steps20,
  ),
  several(
    "44 one early track makes its picture early",
    "In p1 one part of two is passed after one view, in p2 none: 1 picture of 2.",
    [
      twoParts("p1", [
        { ...quickB, says: [[0, "PASS"]] },
        { ...quickB, track: 2, at: A },
      ]),
      twoParts("p2", [quickB, { ...quickB, track: 2, at: A }]),
    ],
    [{ figure: "early verdicts", condition: "clean", value: 0.5, of: 2 }],
  ),
];

export const arithmetic = {
  wilson: [
    {
      hits: 0,
      of: 20,
      low: 0,
      high: 0.1611,
      because: "z² / (n + z²) = 3.8415 / 23.8415",
    },
    {
      hits: 1,
      of: 10,
      low: 0.0179,
      high: 0.4042,
      because:
        "the middle is 0.2110, the half width 0.1931; the plan's 0.018 to 0.404",
    },
    {
      hits: 180,
      of: 200,
      low: 0.8506,
      high: 0.9343,
      because: "the plan's 0.851 to 0.934 for recall 0.90",
    },
    {
      hits: 200,
      of: 400,
      low: 0.4512,
      high: 0.5488,
      because: "the plan's 0.451 to 0.549 for coverage 0.50",
    },
  ],
  paired: [
    {
      onlyFirst: 42,
      onlySecond: 6,
      of: 400,
      value: 0.09,
      half: 0.0328,
      because:
        "√(48 - 36²/400) = 6.690; × 1.96 / 400. The plan's 9.0 ± 3.3 points",
    },
    {
      onlyFirst: 36,
      onlySecond: 0,
      of: 400,
      value: 0.09,
      half: 0.028,
      because:
        "the six wrong in both are not counted: √(36 - 3.24) = 5.724; × 1.96 / 400",
    },
  ],
  nearestRank: [
    {
      values: Array.from({ length: 20 }, (_, i) => 20 - i),
      share: 0.5,
      rank: 10,
      because: "the 10th of 20",
    },
    {
      values: Array.from({ length: 20 }, (_, i) => 20 - i),
      share: 0.95,
      rank: 19,
      because: "the 19th of 20",
    },
  ],
} as const;
