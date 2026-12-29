import { describe, expect, it } from "vitest";
import { cases } from "./cases.ts";
import { accepted, refusalsOf } from "./refusals.ts";
import type { HandedTrack } from "./types.ts";

const [right] = cases;
if (!right) {
  throw new Error("no case");
}
const { handIn, scenes } = right;
const [sequence] = handIn.sequences;
if (!sequence) {
  throw new Error("no sequence");
}

const withTrack = (change: Partial<Record<keyof HandedTrack, unknown>>) => ({
  ...handIn,
  sequences: [
    {
      ...sequence,
      frames: sequence.frames.map((frame, i) =>
        i === 0
          ? {
              ...frame,
              tracks: frame.tracks.map((track) => ({ ...track, ...change })),
            }
          : frame,
      ),
    },
  ],
});
const withSequence = (change: object) => ({
  ...handIn,
  sequences: [{ ...sequence, ...change }],
});
const [firstFrame, ...otherFrames] = sequence.frames;
if (!firstFrame) {
  throw new Error("no frame");
}

describe("what a hand-in is refused for, in words", () => {
  it("takes the right one", () => {
    expect(refusalsOf(handIn, scenes)).toEqual([]);
    expect(accepted(handIn, scenes)).toBe(handIn);
  });

  it.each<[string, unknown, string]>([
    ["another format", { ...handIn, format: 2 }, "not a hand-in of format 1"],
    ["no name", { ...handIn, inspector: "" }, "has no name"],
    [
      "a sequence nobody gave out",
      withSequence({ sequence: "elsewhere" }),
      "nobody gave it out",
    ],
    [
      "a sequence left out",
      { ...handIn, sequences: [] },
      "given out and not handed in",
    ],
    [
      "a sequence twice",
      { ...handIn, sequences: [sequence, sequence] },
      "handed in twice",
    ],
    [
      "a frame that never arrived",
      withSequence({ frames: [{ ...firstFrame, frame: 99 }] }),
      "never arrived",
    ],
    [
      "frames out of order",
      withSequence({ frames: [...otherFrames, firstFrame] }),
      "handed in after frame",
    ],
    [
      "the same frame twice in a row",
      withSequence({ frames: [firstFrame, firstFrame, ...otherFrames] }),
      "handed in after frame",
    ],
    [
      "a track twice in one frame",
      withSequence({
        frames: [
          {
            ...firstFrame,
            tracks: [...firstFrame.tracks, ...firstFrame.tracks],
          },
          ...otherFrames,
        ],
      }),
      "is there twice",
    ],
    ["a box without numbers", withTrack({ box: [1, 2, 3] }), "four finite"],
    ["a box without size", withTrack({ box: [1, 2, 0, 4] }), "has no size"],
    [
      "a box outside the frame",
      withTrack({ box: [1280, 0, 10, 10] }),
      "wholly outside",
    ],
    ["another verdict", withTrack({ verdict: "MAYBE" }), "is not PASS, FAIL"],
    ["a HOLD without a reason", withTrack({ verdict: "HOLD" }), "without its"],
    [
      "a reason beside a PASS",
      withTrack({ verdict: "PASS", reason: "blurred" }),
      "a reason beside",
    ],
    [
      "an unknown reason",
      withTrack({ verdict: "HOLD", reason: "tired" }),
      "is not a reason for HOLD",
    ],
    ["a score that is no number", withTrack({ score: NaN }), "its score is"],
    ["a peak that is no point", withTrack({ peak: [1, 2] }), "its peak is"],
    [
      "a peak outside the frame",
      withTrack({ peak: [1, 721, 0.5] }),
      "outside the frame",
    ],
    [
      "a track that ends without a word",
      withSequence({ frames: [firstFrame], stood: null }),
      "ends without a word",
    ],
    [
      "a time its own frames contradict",
      withSequence({ stood: 5 }),
      "its frames say 8",
    ],
  ])("%s", (_, file, words) => {
    expect(refusalsOf(file, scenes).join("\n")).toContain(words);
    expect(() => accepted(file, scenes)).toThrow("not scored");
  });
});
