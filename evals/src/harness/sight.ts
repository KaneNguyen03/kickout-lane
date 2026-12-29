import { place, type Box, type Placed } from "@kickout-lane/core";
import { VIEWS } from "./score.ts";
import type { Scene } from "./types.ts";

export type Sight = {
  readonly scene: Scene;
  readonly placed: readonly {
    readonly frame: number;
    readonly parts: readonly Placed[];
  }[];
  readonly wholeIn: readonly (readonly number[])[];
  readonly middleOf: (part: number) => number | null;
  readonly inTime: (part: number, word: "PASS" | "FAIL") => number | null;
  readonly shownAt: (
    frame: number,
    point: readonly [u: number, v: number],
  ) => readonly [x: number, y: number];
};

export const sightOf = (scene: Scene): Sight => {
  const poses = new Map(scene.frames.map(({ frame, pose }) => [frame, pose]));
  const at = (frame: number, box: Box) => {
    const pose = poses.get(frame);
    if (!pose) {
      throw new Error(`frame ${frame} never arrived`);
    }
    return place(box, scene.photo, scene.scaled, pose);
  };
  const placed = scene.frames.map(({ frame }) => ({
    frame,
    parts: scene.parts.map(({ box }) => at(frame, box)),
  }));
  const wholeIn = scene.parts.map((_, part) =>
    placed.flatMap(({ frame, parts }) =>
      parts[part]?.visible === 1 ? [frame] : [],
    ),
  );
  return {
    scene,
    placed,
    wholeIn,
    middleOf: (part) => {
      const frames = wholeIn[part] ?? [];
      return frames[frames.length >> 1] ?? null;
    },
    inTime: (part, word) => wholeIn[part]?.[VIEWS[word] - 1] ?? null,
    shownAt: (frame, [u, v]) => at(frame, [u, v, 0, 0]).corners[0] ?? [0, 0],
  };
};
