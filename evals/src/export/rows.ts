import {
  FRAME,
  liesPinsUpIn,
  lookByLight,
  plainCrop,
  plainRegion,
  resample,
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

export const ROWS = ["looks", "small", "edge"] as const;
export type Row = (typeof ROWS)[number];

const SEED = "kickout-lane-export-1";
const SMALLEST = 20;
const SMALL = 5;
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

const asOneMore = (
  row: Row,
  image: Rgb,
  box: Box,
  key: readonly (string | number)[],
): readonly { readonly image: Rgb; readonly box: Box }[] => {
  const random = streamOf(SEED, row, ...key);
  if (row === "small") {
    const region = plainRegion(image, box);
    if (!region) {
      return [];
    }
    const crop = plainCrop(image, region);
    const longer = Math.max(crop.width, crop.height);
    return Array.from({ length: SMALL }, () => {
      const share =
        Math.exp(random.between(Math.log(SMALLEST), Math.log(longer))) / longer;
      const size = {
        width: Math.max(1, Math.round(crop.width * share)),
        height: Math.max(1, Math.round(crop.height * share)),
      };
      return {
        image: resample(crop, size),
        box: [0, 0, size.width, size.height] as const,
      };
    });
  }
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
    ] as const,
  ].map((moved) => ({ image, box: moved }));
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
    const isTurned = verifier.category === "pcb1" && liesPinsUpIn(image, box);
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
          answer: lookByLight(image, box, verifier),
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
        asOneMore(row, image, box ?? [0, 0, 0, 0], key).forEach((one, k) => {
          give(one.image, { ...named, at: 0, of: [k] }, [one.box], {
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
