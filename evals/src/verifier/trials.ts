import {
  FRAME,
  decodeJpeg,
  frameAt,
  place,
  planPose,
  prepare,
  scaledSize,
  streamOf,
  type Box,
  type Random,
} from "@kickout-lane/core";
import { files } from "../sequences/system.ts";
import { withFingers } from "./change.ts";
import { isPinsUp, type Cut } from "./crops.ts";
import {
  FIT_SEED,
  fitPlan,
  framesToFit,
  lookedAtIn,
  type Picture,
} from "./pictures.ts";

export const TRIALS = [
  "another category's part",
  "a board upside down",
  "fingers over it",
  "belt alone",
  "cloth alone",
] as const;
export type Trial = (typeof TRIALS)[number];

const TRIES = 300;

const meets = (a: Box, b: Box) =>
  a[0] < b[0] + b[2] &&
  b[0] < a[0] + a[2] &&
  a[1] < b[1] + b[3] &&
  b[1] < a[1] + a[3];
const lies = (one: Box, within: Box) =>
  one[0] >= within[0] &&
  one[1] >= within[1] &&
  one[0] + one[2] <= within[0] + within[2] &&
  one[1] + one[3] <= within[1] + within[3];

export const placeFor = (
  kind: "belt alone" | "cloth alone",
  [, , w, h]: Box,
  cloth: Box,
  parts: readonly Box[],
  random: Random,
): Box | null => {
  const frame: Box = [0, 0, FRAME.width, FRAME.height];
  for (let i = 0; i < TRIES; i += 1) {
    const box: Box = [
      random.between(0, FRAME.width - w),
      random.between(0, FRAME.height - h),
      w,
      h,
    ];
    const isThere =
      kind === "belt alone"
        ? !meets(box, cloth)
        : lies(box, cloth) && !parts.some((part) => meets(box, part));
    if (isThere && lies(box, frame)) {
      return box;
    }
  }
  return null;
};

export const tryCrops = (picture: Picture, category: string, cuts: Cut) => {
  const clean = { kind: "clean" } as const;
  const plan = fitPlan(picture, clean);
  const scaled = prepare(decodeJpeg(files.readFileSync(picture.file)), plan);
  const size = scaledSize(plan.photo, plan.path);
  for (const { frame, parts: asked } of lookedAtIn(
    framesToFit(plan, picture.parts),
  )) {
    const { image, parts } = frameAt(
      plan,
      scaled,
      { parts: picture.parts, defects: [] },
      frame,
    );
    if (!image) {
      continue;
    }
    const boxes = parts.map(({ box }) => box);
    const cloth = place(
      [0, 0, picture.width, picture.height],
      plan.photo,
      size,
      planPose(plan, frame),
    ).box;
    for (const at of asked) {
      const own = boxes[at] ?? [0, 0, 0, 0];
      const random = streamOf(FIT_SEED, "trial", picture.id, frame, at);
      const give = (
        trial: Trial,
        shown = image,
        given: readonly Box[] = boxes,
        pinsUp: boolean | "read" = category === "pcb1" ? "read" : false,
      ) => {
        cuts(
          shown,
          {
            picture: picture.id,
            category,
            condition: trial,
            frame,
            at: given === boxes ? at : 0,
            of: trial === "belt alone" || trial === "cloth alone" ? [] : [at],
            heldOut: false,
            fold: picture.fold,
          },
          given,
          { pinsUp },
        );
      };
      if (picture.category !== category) {
        give("another category's part");
        continue;
      }
      if (category === "pcb1") {
        give("a board upside down", image, boxes, !isPinsUp(image, own));
      }
      give("fingers over it", withFingers(image, own, random));
      for (const kind of ["belt alone", "cloth alone"] as const) {
        const box = placeFor(kind, own, cloth, boxes, random);
        if (box) {
          give(kind, image, [box]);
        }
      }
    }
  }
};
