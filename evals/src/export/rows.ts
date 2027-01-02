import {
  FRAME,
  lookByLight,
  plainCrop,
  plainRegion,
  streamOf,
  turned,
  type Box,
  type LightVerifier,
  type Plan,
  type Rgb,
  type Verified,
} from "@kickout-lane/core";
import { LINES } from "../evidence/judge.ts";
import type { Seen } from "../evidence/seen.ts";
import type { Job } from "../harness/choice.ts";
import type { Kind } from "../tracker/boxes.ts";
import { addCrops, everyLook, type Cut } from "../verifier/crops.ts";
import { framesAskedFor } from "../verifier/inspect.ts";
import { sheafAt } from "../verifier/sheaf.ts";

export const ROWS = ["looks", "edge"] as const;
export type Row = (typeof ROWS)[number];

const SEED = "kickout-lane-export-1";
const TINIEST = [1, 8] as const;

export type Own = {
  readonly picture: string;
  readonly frame: number;
  readonly at: number;
  readonly box: Box;
  readonly sameCrop: boolean;
  readonly sameTurn: boolean;
  readonly answer: Verified | null;
};

const sameBytes = (a: Rgb, b: Rgb) =>
  a.width === b.width &&
  a.height === b.height &&
  a.data.every((value, i) => value === b.data[i]);

const overEachEdge = (
  [x, y, w, h]: Box,
  share: (k: number) => number,
): readonly Box[] => [
  [-share(0) * w, y, w, h],
  [x, -share(1) * h, w, h],
  [FRAME.width - w + share(2) * w, y, w, h],
  [x, FRAME.height - h + share(3) * h, w, h],
];

const movedTo = (
  box: Box,
  key: readonly (string | number)[],
): readonly Box[] => {
  const random = streamOf(SEED, "edge", ...key);
  const shares = [0, 1, 2, 3].map(() => random.between(0, 0.9));
  const [least, most] = TINIEST;
  const [w, h] = [random.between(least, most), random.between(least, most)];
  return [
    ...overEachEdge(box, (k) => shares[k] ?? 0),
    [
      random.between(0, FRAME.width - w),
      random.between(0, FRAME.height - h),
      w,
      h,
    ],
  ];
};

export const cropsInto = async (
  prefix: string,
  row: Row,
  jobs: readonly Job[],
  kind: Kind,
  verifier: LightVerifier,
  seenOf: ((job: Job) => Pick<Seen, "at">) | null,
): Promise<readonly Own[]> => {
  const sheaf = sheafAt(prefix);
  const own: Own[] = [];
  const give: Cut = (image, named, boxes, further) => {
    const box = boxes[named.at];
    if (!box) {
      throw new Error(`${named.picture} has no box ${named.at}`);
    }
    const answer = lookByLight(image, box, verifier);
    const isTurned = answer?.turned ?? false;
    const region = plainRegion(image, box);
    const plain = region && plainCrop(image, region);
    const mine = plain && isTurned ? turned(plain) : plain;
    const compared = {
      add: (...[about, crop]: Parameters<typeof sheaf.add>) => {
        own.push({
          picture: named.picture,
          frame: named.frame,
          at: named.at,
          box,
          sameCrop: mine !== null && sameBytes(mine, crop),
          sameTurn: about.turned === isTurned,
          answer,
        });
        sheaf.add(about, crop);
      },
      close: sheaf.close,
    };
    addCrops(
      compared,
      ["plain"],
      image,
      { ...named, fold: null },
      boxes,
      further,
    );
  };
  for (const job of jobs) {
    const framesOf = async (plan: Plan) => {
      const atThePhone = await LINES.phone.at.worked(plan);
      return seenOf
        ? [
            ...new Set([
              ...atThePhone,
              ...(await framesAskedFor(plan, seenOf(job))),
            ]),
          ].sort((a, b) => a - b)
        : atThePhone;
    };
    await everyLook(
      job,
      kind,
      [null],
      () => [],
      (image, named, boxes, further) => {
        if (row === "looks") {
          give(image, named, boxes, further);
          return;
        }
        const key = [named.picture, named.frame, named.at];
        const box = boxes[named.at];
        movedTo(box ?? [0, 0, 0, 0], key).forEach((moved, k) => {
          give(image, { ...named, at: 0, of: [k] }, [moved], {
            pinsUp: further.pinsUp,
          });
        });
      },
      framesOf,
    );
  }
  sheaf.close();
  return own;
};
