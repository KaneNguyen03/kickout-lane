import {
  NARROWEST,
  QUALITY_LIMITS,
  conditionName,
  gateOf,
  type Box,
  type Frame,
} from "@kickout-lane/core";
import { opaqueName } from "../harness/scenes.ts";
import type { Job } from "../harness/choice.ts";
import { markOf } from "../quality/marks.ts";
import type { photosInTurn } from "../quality/readings.ts";
import { makeSequence, planFor } from "../sequences/make.ts";
import type { Row } from "../tracker/shifts.ts";
import { PLAYED, RATES, type Schedule } from "../tracker/worked.ts";
import { alikeness, cropOf } from "./alike.ts";

const [CAMERA = PLAYED.laptop] = RATES;
export const SCHEDULES: readonly Schedule[] = [
  CAMERA,
  PLAYED.laptop,
  PLAYED.phone,
  PLAYED.phoneWithTwo,
];

export type SeenAt = {
  readonly shifts: readonly Row[];
  readonly marks: string;
  readonly movementKnown: string;
};
export type Alike = {
  readonly nextFrame: number;
  readonly aQuarterOn: number | null;
};
export type Seen = {
  readonly sequence: string;
  readonly id: string;
  readonly condition: string;
  readonly sha256: string;
  readonly at: Readonly<Record<string, SeenAt>>;
  readonly alike: readonly Alike[];
};

const QUARTER = 1 / 4;
const short = (value: number | null) =>
  value === null ? null : Number(value.toPrecision(4));
const middleOf = ([x, y, w, h]: Box) => [x + w / 2, y + h / 2] as const;

const likenesses = () => {
  const first = new Map<number, { box: Box; crop: Float32Array }>();
  const found = new Map<number, { nextFrame?: number; aQuarterOn?: number }>();
  return {
    onFrame: ({ image, parts }: Frame) => {
      if (!image) {
        return;
      }
      parts.forEach(({ box, visible }, part) => {
        if (visible < 1 || box[2] < NARROWEST) {
          return;
        }
        const before = first.get(part);
        if (!before) {
          first.set(part, { box, crop: cropOf(image, box) });
          return;
        }
        const own = found.get(part) ?? {};
        found.set(part, own);
        const [[x, y], [u, v]] = [middleOf(before.box), middleOf(box)];
        const far = Math.hypot(u - x, v - y) >= QUARTER * box[2];
        if (own.nextFrame === undefined || (far && !own.aQuarterOn)) {
          const alike = alikeness(before.crop, cropOf(image, box));
          own.nextFrame ??= alike;
          if (far) {
            own.aQuarterOn ??= alike;
          }
        }
      });
    },
    read: (): readonly Alike[] =>
      [...found.values()].flatMap(({ nextFrame, aQuarterOn }) =>
        nextFrame === undefined
          ? []
          : [
              {
                nextFrame: Number(nextFrame.toFixed(4)),
                aQuarterOn:
                  aQuarterOn === undefined
                    ? null
                    : Number(aQuarterOn.toFixed(4)),
              },
            ],
      ),
  };
};

export const seenOf = async (
  { entry, condition }: Job,
  photoOf: ReturnType<typeof photosInTurn>,
): Promise<Seen> => {
  const plan = planFor(entry, condition);
  const readers = await Promise.all(
    SCHEDULES.map(async ({ name, worked }) => ({
      name,
      worked: new Set(await worked(plan)),
      gate: gateOf(QUALITY_LIMITS),
      shifts: [] as Row[],
      marks: [] as string[],
      movementKnown: [] as string[],
    })),
  );
  const likeness =
    condition.kind === "clean" || condition.level === "mild"
      ? likenesses()
      : null;
  const { sha256 } = makeSequence(entry, condition, photoOf(entry), {
    onFrame: (frame) => {
      const { image, index, micros } = frame;
      likeness?.onFrame(frame);
      for (const reader of readers) {
        if (image && reader.worked.has(index)) {
          const quality = reader.gate(image, micros / 1000);
          const { dx, dy, sure } = quality.numbers;
          reader.shifts.push([short(dx), short(dy), short(sure)]);
          reader.marks.push(markOf(quality));
          reader.movementKnown.push(
            quality.notKnown.includes("moving") ? "0" : "1",
          );
        }
      }
    },
  });
  return {
    sequence: opaqueName(entry, condition),
    id: entry.id,
    condition: conditionName(condition),
    sha256,
    at: Object.fromEntries(
      readers.map(({ name, shifts, marks, movementKnown }) => [
        name,
        {
          shifts,
          marks: marks.join(""),
          movementKnown: movementKnown.join(""),
        },
      ]),
    ),
    alike: likeness?.read() ?? [],
  };
};
