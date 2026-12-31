import {
  FRAME,
  NARROWEST,
  cropsFor,
  framesLeft,
  liesInside,
  takeTurns,
  type Shift,
  type Track,
  type Tracker,
} from "@kickout-lane/core";
import type { Belt, Handed } from "./boxes.ts";
import { carriedIn, isShared, type Step } from "./count.ts";

export type Way = {
  readonly who: "by the rule" | "fair turns";
  readonly crops: number;
  readonly narrowest?: number;
  readonly afterAQuarter?: boolean;
};
export type Looks = {
  readonly parts: number;
  readonly three: number;
  readonly four: number;
  readonly enough: number;
  readonly bound: number;
  readonly crops: number;
  readonly spentInVain: number;
  readonly onNothing: number;
  readonly givenUpWrongly: number;
};

const BEFORE = 4;
const DEFECTIVE = 3;
const QUARTER = 1 / 4;

const timeOf = (frame: number) => (frame * 1000) / FRAME.fps;

type Known = { looks: number; needed: number; at: number | null; x: number };

export const truthOf = (belt: Belt): Tracker => {
  const speed = (belt.plan.path.direction * belt.plan.path.speed) / timeOf(1);
  const partOf = new Map(
    [...belt.frames.values()].flatMap(({ handed }) =>
      handed.map(({ box, of }) => [box, of] as const),
    ),
  );
  const times: number[] = [];
  return {
    step: (at, boxes) => {
      times.push(at);
      const recent = times.slice(-6);
      return {
        tracks: boxes.flatMap((box): Track[] => {
          const [part, other] = partOf.get(box) ?? [];
          return part === undefined || other !== undefined
            ? []
            : [
                {
                  number: part + 1,
                  began: 0,
                  box,
                  found: true,
                  speed: [speed, 0],
                  lot: (part * 2654435761) % 4294967296,
                },
              ];
        }),
        between:
          recent.length > 1
            ? (at - (recent[0] ?? at)) / (recent.length - 1)
            : null,
        ended: [],
      };
    },
    end: () => [],
  };
};

export const looksIn = (
  belt: Belt,
  worked: readonly number[],
  tracker: Tracker,
  pictures: readonly Shift[] | null,
  { who, crops, narrowest = NARROWEST, afterAQuarter = false }: Way,
): Looks => {
  const known = new Map<number, Known>();
  const lastLooked = new Map<number, number>();
  const steps: Step[] = [];
  const looked: { part: number | null; number: number; whole: boolean }[] = [];
  const passedOver = new Set<number>();
  const lookableAfter = Array.from({ length: belt.parts }, () => 0);
  worked.forEach((frame) => {
    belt.frames.get(frame)?.inside.forEach((part) => {
      lookableAfter[part] = (lookableAfter[part] ?? 0) + 1;
    });
  });
  let mostCrops = 0;

  for (const [i, frame] of worked.entries()) {
    const shown = belt.frames.get(frame);
    if (!shown) {
      throw new Error(`frame ${frame} never arrived`);
    }
    const { tracks, between } = tracker.step(
      timeOf(frame),
      shown.handed.map(({ box }) => box),
      pictures?.[i] ?? null,
    );
    const handedAt = new Map<unknown, Handed>(
      shown.handed.map((one) => [one.box, one]),
    );
    const numberAt = new Map(
      tracks.flatMap(({ box, found, number }) =>
        found ? [[box, number]] : [],
      ),
    );
    steps.push({
      frame,
      shown,
      numbers: shown.handed.map(({ box }) => numberAt.get(box) ?? null),
    });
    const whole = new Set(shown.whole);
    mostCrops += Math.min(crops, whole.size);
    const asking = tracks
      .map((track) => {
        const own = known.get(track.number) ?? {
          looks: 0,
          needed: BEFORE,
          at: null,
          x: 0,
        };
        known.set(track.number, own);
        return { ...track, own, needs: own.needed - own.looks };
      })
      .filter(
        ({ own, box: [x, , w] }) =>
          !afterAQuarter ||
          own.at === null ||
          Math.abs(x + w / 2 - own.x) >= QUARTER * w,
      );
    const open = asking.filter(
      ({ found, box, needs }) =>
        found && needs > 0 && box[2] >= narrowest && liesInside(box),
    );
    const chosen =
      who === "by the rule"
        ? cropsFor(asking, crops, between, narrowest)
        : takeTurns(
            open.map(({ number }) => number),
            lastLooked,
            crops,
          );
    for (const track of open) {
      const [part] = handedAt.get(track.box)?.of ?? [];
      if (
        part !== undefined &&
        !chosen.includes(track.number) &&
        framesLeft(track, between) < track.needs &&
        (lookableAfter[part] ?? 0) >= track.needs
      ) {
        passedOver.add(part);
      }
    }
    for (const track of open.filter(({ number }) => chosen.includes(number))) {
      const { own, box, number } = track;
      const of = handedAt.get(box)?.of ?? [];
      const [part] = of;
      const alone = of.length === 1 && part !== undefined ? part : null;
      own.looks += 1;
      own.needed =
        alone !== null && belt.defective[alone] === true ? DEFECTIVE : BEFORE;
      own.at = frame;
      own.x = box[0] + box[2] / 2;
      lastLooked.set(number, frame);
      looked.push({
        part: alone,
        number,
        whole: alone !== null && whole.has(alone),
      });
    }
    shown.inside.forEach((part) => {
      lookableAfter[part] = (lookableAfter[part] ?? 0) - 1;
    });
  }

  const { carried } = carriedIn(steps);
  const byPart = Array.from({ length: belt.parts }, (_, part) => {
    const byNumber = new Map<number, number>();
    for (const one of looked) {
      const own = carried.get(one.number);
      if (one.part === part && one.whole && own && !isShared(own)) {
        byNumber.set(one.number, (byNumber.get(one.number) ?? 0) + 1);
      }
    }
    return Math.max(0, ...byNumber.values());
  });
  const enough = byPart.map(
    (looks, part) =>
      looks >= (belt.defective[part] === true ? DEFECTIVE : BEFORE),
  );
  return {
    parts: belt.parts,
    three: byPart.filter((looks) => looks >= DEFECTIVE).length,
    four: byPart.filter((looks) => looks >= BEFORE).length,
    enough: enough.filter(Boolean).length,
    bound: Math.min(belt.parts, Math.floor(mostCrops / BEFORE)),
    crops: looked.length,
    spentInVain: looked.filter(({ part }) => part !== null && !enough[part])
      .length,
    onNothing: looked.filter(({ part }) => part === null).length,
    givenUpWrongly: [...passedOver].filter((part) => !enough[part]).length,
  };
};
