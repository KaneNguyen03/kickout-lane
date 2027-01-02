import {
  NO_EVIDENCE,
  STRANGE,
  THRESHOLD,
  conditionName,
  withLook,
  type Box,
  type Plan,
} from "@kickout-lane/core";
import { countsOf, type One } from "../evidence/count.ts";
import {
  LINES,
  followed,
  judged,
  type Followed,
  type Judged,
  type Line,
} from "../evidence/judge.ts";
import type { Seen } from "../evidence/seen.ts";
import type { Job } from "../harness/choice.ts";
import { mean } from "../harness/statistics.ts";
import type { HandedSequence, Reading } from "../harness/types.ts";
import { qualityFrom } from "../quality/marks.ts";
import type { Kind } from "../tracker/boxes.ts";
import type { Look } from "./hits.ts";
import { toldOf, type Learned, type Told } from "./learned.ts";
import type { Run } from "./runs.ts";

export const SUMS: readonly Line[] = [LINES.phone, LINES.second, LINES.camera];
const AGREES = 0.3;

export type Answers = (frame: number, handed: number) => Told;
export type OfAPart = {
  readonly bad: boolean;
  readonly least: number | null;
  readonly word: string;
  readonly stood: "bad" | "good" | null;
  readonly strange: number;
  readonly ratios: readonly number[];
  readonly threeAgree: boolean;
  readonly threeAgreeAndBad: boolean;
};
export type Inspected = {
  readonly picture: string;
  readonly category: string;
  readonly condition: string;
  readonly boxes: Kind;
  readonly line: string;
  readonly one: One;
  readonly reading: Reading;
  readonly parts: readonly OfAPart[];
};

export const framesAskedFor = async (
  plan: Plan,
  seen: Pick<Seen, "at">,
  lines = SUMS,
): Promise<readonly number[]> => {
  const asked = new Set<number>();
  for (const { at } of lines) {
    const own = seen.at[at.name];
    const worked = await at.worked(plan);
    if (own?.marks.length !== worked.length) {
      throw new Error(`${at.name}: ${worked.length} frames were not all seen`);
    }
    worked.forEach((frame, i) => {
      if (
        !qualityFrom(own.marks[i] ?? "").word &&
        own.movementKnown[i] === "1"
      ) {
        asked.add(frame);
      }
    });
  }
  return [...asked].sort((a, b) => a - b);
};

const shared = (a: Box, b: Box) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
const agree = (a: Box, b: Box) => {
  const both = shared(a, b);
  return both > 0 && both >= AGREES * (a[2] * a[3] + b[2] * b[3] - both);
};
export const anyThreeAgree = (boxes: readonly Box[]) =>
  boxes.some((a, i) =>
    boxes.some(
      (b, j) =>
        j > i &&
        agree(a, b) &&
        boxes.some((c, k) => k > j && agree(a, c) && agree(b, c)),
    ),
  );

const views = (told: readonly Told[]) =>
  told.flatMap(({ said }) => (said === STRANGE ? [] : [said]));
const boxesIn = (said: ReturnType<typeof views>) =>
  said.flatMap(({ defectInPart }) => (defectInPart ? [defectInPart] : []));

const handedWith = (
  { handed, numbers }: Judged,
  answers: Answers,
): HandedSequence => {
  const looks = new Map(
    numbers.map((one) => [
      one.number,
      one.looks
        .map(({ frame, handed: at }) => ({ frame, told: answers(frame, at) }))
        .filter(({ told }) => told.said !== STRANGE),
    ]),
  );
  return {
    ...handed,
    frames: handed.frames.map(({ frame, tracks }) => ({
      frame,
      tracks: tracks.map((track) => {
        const own = (looks.get(track.track) ?? []).filter(
          (look) => look.frame <= frame,
        );
        const last = own.at(-1);
        return {
          ...track,
          score: mean(own.map(({ told }) => told.ratio)),
          peak:
            last?.frame === frame
              ? ([...last.told.point, last.told.ratio] as const)
              : null,
        };
      }),
    })),
  };
};

const partsOf = (
  { numbers }: Judged,
  { truth, belt }: Followed,
  answers: Answers,
): readonly OfAPart[] =>
  numbers.flatMap(({ said, looks, lookedAt }) => {
    const [part, ...others] = new Set(lookedAt.flat());
    if (
      part === undefined ||
      others.length > 0 ||
      lookedAt.some((parts) => parts.length !== 1)
    ) {
      return [];
    }
    const told = looks.map(({ frame, handed }) => answers(frame, handed));
    const { sum, strange } = told.reduce(
      (evidence, one) => withLook(evidence, one.said),
      NO_EVIDENCE,
    );
    const own = views(told);
    const bad = belt.defective[part] === true;
    const defect = bad ? (truth.defectInPart[part] ?? null) : null;
    return [
      {
        bad,
        least: defect && Math.min(defect[2], defect[3]),
        word: said.verdict,
        stood: sum >= THRESHOLD ? "bad" : sum <= -THRESHOLD ? "good" : null,
        strange,
        ratios: own.map(({ ratio }) => Number(ratio.toFixed(3))),
        threeAgree: anyThreeAgree(boxesIn(own)),
        threeAgreeAndBad: anyThreeAgree(
          boxesIn(own.filter(({ ratio }) => ratio > 0)),
        ),
      },
    ];
  });

export const inspected = async (
  job: Job,
  boxes: Kind,
  seen: Pick<Seen, "at">,
  looks: readonly Look[],
  run: Run,
  learned: Learned,
  lines = SUMS,
): Promise<readonly Inspected[]> => {
  const byPlace = new Map(
    looks.map((look) => [`${look.frame}:${look.at}`, look]),
  );
  const rows: Inspected[] = [];
  for (const line of lines) {
    const belt = await followed(job, boxes, line, seen);
    const told = new Map<string, Told>();
    const answers: Answers = (frame, handed) => {
      const key = `${frame}:${handed}`;
      const known = told.get(key);
      if (known) {
        return known;
      }
      const look = byPlace.get(key);
      const box = belt.belt.frames.get(frame)?.handed[handed]?.box;
      if (!look || !box) {
        throw new Error(`${job.entry.id} was not looked at: ${key}`);
      }
      const own = toldOf(look, box, run, learned);
      told.set(key, own);
      return own;
    };
    const found = judged(belt, {
      looking: () => (_, at) => {
        if (!at) {
          throw new Error("a look needs its frame");
        }
        return answers(at.frame, at.handed).said;
      },
    });
    const handed = handedWith(found, answers);
    const reading = belt.read(handed);
    rows.push({
      picture: job.entry.id,
      category: job.entry.category,
      condition: conditionName(job.condition),
      boxes,
      line: line.name,
      one: countsOf({ ...found, reading }, belt.truth, job.entry.pair),
      reading,
      parts: partsOf(found, belt, answers),
    });
  }
  return rows;
};
