import {
  FRAME,
  TRACKING,
  trackerOf,
  verdictsOf,
  type Box,
  type Gone,
  type Said,
  type Tracked,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { sceneOf } from "../harness/scenes.ts";
import { readerOf } from "../harness/score.ts";
import type {
  HandedFrame,
  HandedSequence,
  HandedTrack,
  Reading,
} from "../harness/types.ts";
import { qualityFrom } from "../quality/marks.ts";
import { beltOf, type Belt, type Kind } from "../tracker/boxes.ts";
import { PLAYED, RATES, type Schedule } from "../tracker/worked.ts";
import { truthOf, type At, type Scorer, type Truth } from "./scorers.ts";
import type { Seen, SeenAt } from "./seen.ts";

const [CAMERA = PLAYED.laptop] = RATES;
export type Line = {
  readonly name: string;
  readonly at: Schedule;
  readonly crops: number;
};
export const LINES = {
  phone: { name: "173 ms, one crop", at: PLAYED.phone, crops: 1 },
  second: { name: "223 ms, two crops", at: PLAYED.phoneWithTwo, crops: 2 },
  camera: { name: "30 a second, two crops", at: CAMERA, crops: 2 },
  laptop: { name: "74 ms, two crops", at: PLAYED.laptop, crops: 2 },
} satisfies Readonly<Record<string, Line>>;

export type Followed = {
  readonly sequence: string;
  readonly read: ReturnType<typeof readerOf>;
  readonly line: Line;
  readonly boxes: Kind;
  readonly belt: Belt;
  readonly truth: Truth;
  readonly seen: SeenAt;
  readonly worked: readonly number[];
  readonly tracked: readonly Tracked[];
  readonly atTheEnd: readonly number[];
};
export type OfNumber = Gone & {
  readonly lookedAt: readonly (readonly number[])[];
  readonly looks: readonly At[];
  readonly mostlyOnNothing: boolean;
};
export type Judged = {
  readonly reading: Reading;
  readonly handed: HandedSequence;
  readonly numbers: readonly OfNumber[];
};

const timeOf = (frame: number) => (frame * 1000) / FRAME.fps;
const inFrame = ([x, y, w, h]: Box) =>
  w > 0 &&
  h > 0 &&
  x < FRAME.width &&
  y < FRAME.height &&
  x + w > 0 &&
  y + h > 0;

export const followed = async (
  job: Job,
  boxes: Kind,
  line: Line,
  seen: Pick<Seen, "at">,
): Promise<Followed> => {
  const belt = beltOf(job, boxes);
  const worked = await line.at.worked(belt.plan);
  const own = seen.at[line.at.name];
  if (own?.shifts.length !== worked.length) {
    throw new Error(
      `${own?.shifts.length ?? "no"} frames seen of ${worked.length}`,
    );
  }
  const tracker = trackerOf(TRACKING);
  const tracked = worked.map((frame, i) => {
    const [dx, dy, sure] = own.shifts[i] ?? [null, null, null];
    return tracker.step(
      timeOf(frame),
      belt.frames.get(frame)?.handed.map(({ box }) => box) ?? [],
      { dx, dy, sure },
    );
  });
  const scene = sceneOf(job.entry, job.condition);
  return {
    sequence: scene.sequence,
    read: readerOf(scene),
    line,
    boxes,
    belt,
    truth: truthOf(job),
    seen: own,
    worked,
    tracked,
    atTheEnd: tracker.end(),
  };
};

const wordsOf = (said: Said | null): Pick<HandedTrack, "verdict" | "reason"> =>
  said?.verdict === "HOLD"
    ? { verdict: "HOLD", reason: said.reason }
    : { verdict: said?.verdict ?? null };

const stoodIn = (frames: readonly HandedFrame[]) => {
  const since = new Map<number, { verdict: string | null; frame: number }>();
  for (const { frame, tracks } of frames) {
    for (const { track, verdict } of tracks) {
      if (since.get(track)?.verdict !== verdict) {
        since.set(track, { verdict, frame });
      }
    }
  }
  const last = [...since.values()];
  const failed = last.filter(({ verdict }) => verdict === "FAIL");
  const at = (failed.length > 0 ? failed : last).map(({ frame }) => frame);
  return failed.length > 0
    ? Math.min(...at)
    : last.length > 0 && last.every(({ verdict }) => verdict === "PASS")
      ? Math.max(...at)
      : null;
};

export const judged = (
  {
    sequence,
    read,
    line,
    boxes,
    belt,
    truth,
    seen,
    worked,
    tracked,
    atTheEnd,
  }: Followed,
  scorer: Pick<Scorer, "looking">,
  draw = 0,
): Judged => {
  const verdicts = verdictsOf();
  const eye = scorer.looking(truth, `${line.name}, ${boxes}`, draw);
  const gone = new Map<number, Gone>();
  const lookedAt = new Map<number, (readonly number[])[]>();
  const looks = new Map<number, At[]>();
  const boxesOf = new Map<number, { on: number; nothing: number }>();
  const leave = (ended: readonly number[]) => {
    verdicts.leave(ended).forEach((one) => gone.set(one.number, one));
  };
  const shown = worked.map((frame, i) => {
    const { tracks, between, ended } = tracked[i] ?? {
      tracks: [],
      between: null,
      ended: [],
    };
    const handedIn = belt.frames.get(frame)?.handed ?? [];
    const partsIn = new Map(handedIn.map(({ box, of }) => [box, of]));
    const movement = seen.movementKnown[i] === "1" ? [] : ["moving" as const];
    const chosen = verdicts.choose(
      { tracks, between },
      timeOf(frame),
      { word: qualityFrom(seen.marks[i] ?? "").word, notKnown: movement },
      line.crops,
    );
    for (const { number, box, found } of tracks) {
      const parts = partsIn.get(box) ?? [];
      const own = boxesOf.get(number) ?? { on: 0, nothing: 0 };
      boxesOf.set(number, own);
      own.on += found ? 1 : 0;
      own.nothing += found && parts.length === 0 ? 1 : 0;
      if (chosen.includes(number)) {
        const at = {
          frame,
          handed: handedIn.findIndex((one) => one.box === box),
        };
        verdicts.looked(number, eye(parts, at));
        looks.set(number, [...(looks.get(number) ?? []), at]);
        lookedAt.set(number, [...(lookedAt.get(number) ?? []), parts]);
      }
    }
    const handedNow = tracks
      .filter(({ box }) => inFrame(box))
      .map(({ number, box }): HandedTrack => {
        const { said, sum, views } = verdicts.told(number);
        return {
          track: number,
          box,
          ...wordsOf(said),
          score: views > 0 ? sum : null,
          peak: null,
        };
      });
    leave(ended);
    return { frame, tracks: handedNow };
  });
  leave(atTheEnd);
  const lastOf = new Map(
    shown.flatMap(({ frame, tracks }) =>
      tracks.map(({ track }) => [track, frame] as const),
    ),
  );
  const frames = shown.map(({ frame, tracks }) => ({
    frame,
    tracks: tracks.map((track) =>
      lastOf.get(track.track) === frame
        ? { ...track, ...wordsOf(gone.get(track.track)?.said ?? null) }
        : track,
    ),
  }));
  const handed = { sequence, stood: stoodIn(frames), frames };
  return {
    handed,
    reading: read(handed),
    numbers: [...gone.values()].map((one) => {
      const { on, nothing } = boxesOf.get(one.number) ?? { on: 0, nothing: 0 };
      return {
        ...one,
        lookedAt: lookedAt.get(one.number) ?? [],
        looks: looks.get(one.number) ?? [],
        mostlyOnNothing: 2 * nothing > on,
      };
    }),
  };
};
