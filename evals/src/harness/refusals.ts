import { FRAME } from "@kickout-lane/core";
import { HOLD_REASONS, type HandIn, type Scene } from "./types.ts";

type Loose = Readonly<Record<string, unknown>>;

const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const listOf = (value: unknown): readonly unknown[] | null =>
  Array.isArray(value) ? value : null;
const areFinite = (value: unknown, count: number) => {
  const list = listOf(value);
  return list?.length === count && list.every(Number.isFinite)
    ? (list as readonly number[])
    : null;
};
const shown = (value: unknown) => JSON.stringify(value) ?? "nothing";

const trackRefusals = (track: unknown, where: string): string[] => {
  if (!isObject(track) || !Number.isInteger(track.track)) {
    return [`${where}: a track without a whole number`];
  }
  const here = `${where}, track ${shown(track.track)}`;
  const refused: string[] = [];
  const box = areFinite(track.box, 4);
  if (!box) {
    refused.push(`${here}: its box is not four finite numbers`);
  } else {
    const [x = 0, y = 0, w = 0, h = 0] = box;
    if (w <= 0 || h <= 0) {
      refused.push(`${here}: its box has no size`);
    } else if (
      x >= FRAME.width ||
      y >= FRAME.height ||
      x + w <= 0 ||
      y + h <= 0
    ) {
      refused.push(`${here}: its box lies wholly outside the frame`);
    }
  }
  const { verdict, reason, score, peak } = track;
  if (
    verdict !== null &&
    verdict !== "PASS" &&
    verdict !== "FAIL" &&
    verdict !== "HOLD"
  ) {
    refused.push(`${here}: ${shown(verdict)} is not PASS, FAIL, HOLD or null`);
  }
  if (verdict === "HOLD" && reason === undefined) {
    refused.push(`${here}: a HOLD without its reason`);
  } else if (verdict !== "HOLD" && reason !== undefined) {
    refused.push(`${here}: a reason beside ${shown(verdict)}`);
  } else if (
    reason !== undefined &&
    !HOLD_REASONS.some((known) => known === reason)
  ) {
    refused.push(`${here}: ${shown(reason)} is not a reason for HOLD`);
  }
  if (score !== null && !Number.isFinite(score)) {
    refused.push(`${here}: its score is neither a finite number nor null`);
  }
  if (peak !== null) {
    const point = areFinite(peak, 3);
    if (!point) {
      refused.push(
        `${here}: its peak is neither three finite numbers nor null`,
      );
    } else {
      const [x = 0, y = 0] = point;
      if (x < 0 || y < 0 || x > FRAME.width || y > FRAME.height) {
        refused.push(`${here}: its peak lies outside the frame`);
      }
    }
  }
  return refused;
};

const stoodFrom = (frames: readonly Loose[]) => {
  const said = new Map<unknown, { word: unknown; since: number }>();
  for (const { frame, tracks } of frames) {
    for (const track of listOf(tracks) ?? []) {
      if (isObject(track)) {
        const before = said.get(track.track);
        if (before?.word !== track.verdict) {
          said.set(track.track, {
            word: track.verdict,
            since: Number(frame),
          });
        }
      }
    }
  }
  const words = [...said.values()];
  const sinceOf = (word: string) =>
    words.filter((item) => item.word === word).map(({ since }) => since);
  const failed = sinceOf("FAIL");
  if (failed.length > 0) {
    return Math.min(...failed);
  }
  const passed = sinceOf("PASS");
  return words.length > 0 && passed.length === words.length
    ? Math.max(...passed)
    : null;
};

const sequenceRefusals = (
  handed: Loose,
  arrived: ReadonlySet<number>,
): string[] => {
  const name = `sequence ${shown(handed.sequence)}`;
  const frames = listOf(handed.frames);
  if (!frames?.every(isObject)) {
    return [`${name}: its frames are not a list of frames`];
  }
  const refused: string[] = [];
  const last = new Map<unknown, unknown>();
  let before = -1;
  for (const { frame, tracks } of frames) {
    const where = `${name}, frame ${shown(frame)}`;
    if (!Number.isInteger(frame) || !arrived.has(Number(frame))) {
      refused.push(`${where}: it never arrived`);
      continue;
    }
    if (Number(frame) <= before) {
      refused.push(`${where}: it is handed in after frame ${before}`);
    }
    before = Number(frame);
    const list = listOf(tracks);
    if (!list) {
      refused.push(`${where}: its tracks are not a list`);
      continue;
    }
    const ids = list.map((track) => (isObject(track) ? track.track : null));
    for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) < i))) {
      refused.push(`${where}: track ${shown(id)} is there twice`);
    }
    for (const track of list) {
      refused.push(...trackRefusals(track, where));
      if (isObject(track)) {
        last.set(track.track, track.verdict);
      }
    }
  }
  for (const [track, word] of last) {
    if (word === null) {
      refused.push(
        `${name}, track ${shown(track)}: it ends without a word; a part that leaves undecided is a HOLD with its reason`,
      );
    }
  }
  const stood = stoodFrom(frames);
  if (refused.length === 0 && handed.stood !== stood) {
    refused.push(
      `${name}: it says its verdict stood from ${shown(handed.stood)}, its frames say ${shown(stood)}`,
    );
  }
  return refused;
};

export const refusalsOf = (
  handIn: unknown,
  scenes: readonly Pick<Scene, "sequence" | "frames">[],
): string[] => {
  if (!isObject(handIn) || handIn.format !== 1) {
    return ["the file is not a hand-in of format 1"];
  }
  if (typeof handIn.inspector !== "string" || handIn.inspector === "") {
    return ["the inspector has no name"];
  }
  const sequences = listOf(handIn.sequences);
  if (!sequences?.every(isObject)) {
    return ["the sequences are not a list of sequences"];
  }
  const given = new Map(scenes.map((scene) => [scene.sequence, scene]));
  const names = sequences.map(({ sequence }) => sequence);
  return [
    ...scenes.flatMap(({ sequence }) =>
      names.includes(sequence)
        ? []
        : [`sequence ${shown(sequence)}: it was given out and not handed in`],
    ),
    ...sequences.flatMap((handed, i) => {
      const scene = given.get(String(handed.sequence));
      if (!scene) {
        return [`sequence ${shown(handed.sequence)}: nobody gave it out`];
      }
      if (names.indexOf(handed.sequence) < i) {
        return [`sequence ${shown(handed.sequence)}: it is handed in twice`];
      }
      return sequenceRefusals(
        handed,
        new Set(scene.frames.map(({ frame }) => frame)),
      );
    }),
  ];
};

export const accepted = (
  handIn: unknown,
  scenes: readonly Pick<Scene, "sequence" | "frames">[],
): HandIn => {
  const refused = refusalsOf(handIn, scenes);
  if (refused.length > 0) {
    throw new Error(
      `this hand-in is not scored:\n${refused.slice(0, 20).join("\n")}${refused.length > 20 ? `\nand ${refused.length - 20} more` : ""}`,
    );
  }
  return handIn as HandIn;
};
