import { conditionName, type Quality } from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { defectiveParts, truly, type Made } from "../harness/made.ts";
import { sceneOf } from "../harness/scenes.ts";
import { sightOf, type Sight } from "../harness/sight.ts";
import { numbersFrom, type Read } from "./readings.ts";
import { NEEDED, mostSaid, type Seen } from "./rule.ts";

const partsThatDecide = (sight: Sight) =>
  sight.scene.label === "anomaly"
    ? defectiveParts(sight)
    : sight.scene.parts.map((_, part) => part);

export const seenIn = ({ entry, condition }: Job, read: Read): Seen => {
  const sight = sightOf(sceneOf(entry, condition));
  const placeOf = new Map(read.frames.map((frame, i) => [frame, i]));
  return {
    category: entry.category,
    label: sight.scene.label,
    condition: read.condition,
    pair: entry.pair,
    numbers: read.numbers.map(numbersFrom),
    wholeIn: sight.wholeIn.map((frames) =>
      frames.flatMap((frame) => {
        const place = placeOf.get(frame);
        return place === undefined ? [] : [place];
      }),
    ),
    decides: partsThatDecide(sight),
  };
};

export const oracleBehind = (
  name: string,
  what: string,
  qualityIn: (sequence: string) => readonly Quality[],
): Made => ({
  name,
  what,
  failsAt: null,
  looks: false,
  judge: (sight) => {
    const quality = qualityIn(sight.scene.sequence);
    if (quality.length !== sight.placed.length) {
      throw new Error(
        `${quality.length} frames judged of ${sight.placed.length}`,
      );
    }
    const wordIn = new Map(
      sight.placed.map(({ frame }, i) => [frame, quality[i]?.word ?? null]),
    );
    return truly(sight).map((part, i) => {
      const whole = sight.wholeIn[i] ?? [];
      const usable = whole.filter((frame) => wordIn.get(frame) === null);
      const needed = part.word === "FAIL" ? NEEDED.anomaly : NEEDED.normal;
      const since = usable[needed - 1];
      return since === undefined
        ? {
            word: "HOLD" as const,
            reason:
              mostSaid(whole.map((frame) => wordIn.get(frame) ?? null)) ??
              ("partly out of view" as const),
            score: null,
          }
        : { ...part, since };
    });
  },
});

export const jobKey = ({ entry, condition }: Job) =>
  `${entry.set}/${entry.id}/${conditionName(condition)}`;
export const readKey = ({ set, id, condition }: Read) =>
  `${set}/${id}/${condition}`;
