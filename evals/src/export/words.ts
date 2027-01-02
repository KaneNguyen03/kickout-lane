import {
  conditionName,
  type Look as Said,
  type Verified,
} from "@kickout-lane/core";
import {
  followed,
  judged,
  type Followed,
  type Judged,
} from "../evidence/judge.ts";
import type { Seen } from "../evidence/seen.ts";
import type { Job } from "../harness/choice.ts";
import type { Kind } from "../tracker/boxes.ts";
import { SUMS } from "../verifier/inspect.ts";
import type { Told } from "../verifier/learned.ts";

export type Changed = {
  readonly picture: string;
  readonly condition: string;
  readonly boxes: Kind;
  readonly line: string;
  readonly number: number;
  readonly part: "good" | "defective" | "no single part";
  readonly python: string;
  readonly typescript: string;
};
export type Words = {
  readonly numbers: number;
  readonly looks: number;
  readonly changed: readonly Changed[];
};
export type Both = {
  readonly python: Pick<Told, "said">;
  readonly typescript: Pick<Verified, "look"> | null;
};
export type Asked = (frame: number, handed: number) => Both;

const wordOf = (said: {
  readonly verdict?: string | null;
  readonly reason?: string;
}) => [said.verdict ?? "no word", said.reason ?? ""].join(" ").trim();

const storiesOf = ({ handed, numbers }: Judged) => {
  const inFrames = new Map<number, string[]>();
  for (const { frame, tracks } of handed.frames) {
    for (const { track, ...said } of tracks) {
      const own = inFrames.get(track) ?? [];
      inFrames.set(track, own);
      own.push(`${frame} ${wordOf(said)}`);
    }
  }
  return new Map(
    numbers.map((one) => [
      one.number,
      {
        last: wordOf(one.said),
        looks: one.looks.length,
        parts: one.lookedAt,
        whole: JSON.stringify([
          one.said,
          one.revised,
          one.looks,
          inFrames.get(one.number) ?? [],
        ]),
      },
    ]),
  );
};

const partOf = (
  parts: readonly (readonly number[])[],
  { belt }: Followed,
): Changed["part"] => {
  const [part, ...others] = new Set(parts.flat());
  return part === undefined || others.length > 0
    ? "no single part"
    : belt.defective[part]
      ? "defective"
      : "good";
};

export const wordsBeside = async (
  job: Job,
  boxes: Kind,
  seen: Pick<Seen, "at">,
  asked: Asked,
  lines = SUMS,
): Promise<readonly Words[]> => {
  const rows: Words[] = [];
  for (const line of lines) {
    const belt = await followed(job, boxes, line, seen);
    const judgedBy = (read: (both: Both) => Said) =>
      storiesOf(
        judged(belt, {
          looking: () => (_, at) => {
            if (!at) {
              throw new Error("a look needs its frame");
            }
            return read(asked(at.frame, at.handed));
          },
        }),
      );
    const python = judgedBy(({ python: { said } }) => said);
    const typescript = judgedBy(({ typescript: own }) => {
      if (!own) {
        throw new Error(`${job.entry.id}: TypeScript gave no look`);
      }
      return own.look;
    });
    const numbers = new Set([...python.keys(), ...typescript.keys()]);
    rows.push({
      numbers: numbers.size,
      looks: [...python.values()].reduce((sum, { looks }) => sum + looks, 0),
      changed: [...numbers].flatMap((number): readonly Changed[] => {
        const [a, b] = [python.get(number), typescript.get(number)];
        return a?.whole === b?.whole
          ? []
          : [
              {
                picture: job.entry.id,
                condition: conditionName(job.condition),
                boxes,
                line: line.name,
                number,
                part: partOf(a?.parts ?? b?.parts ?? [], belt),
                python: a?.last ?? "no number",
                typescript: b?.last ?? "no number",
              },
            ];
      }),
    });
  }
  return rows;
};
