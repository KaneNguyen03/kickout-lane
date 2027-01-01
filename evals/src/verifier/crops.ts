import {
  CROP_SIDE,
  FRAME,
  NARROWEST,
  conditionName,
  cropOf,
  decodeJpeg,
  frameAt,
  liesInside,
  liesPinsUp,
  place,
  prepare,
  resample,
  squareOf,
  streamOf,
  stretchedOf,
  turned,
  type Box,
  type Condition,
  type Plan,
  type Region,
  type Rgb,
} from "@kickout-lane/core";
import { LINES } from "../evidence/judge.ts";
import type { Job } from "../harness/choice.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { boxesOf, decodeEntry, planFor } from "../sequences/make.ts";
import { files } from "../sequences/system.ts";
import { beltOf, type Kind } from "../tracker/boxes.ts";
import { foldOf } from "./choose.ts";
import {
  FIT_SEED,
  fitPlan,
  framesToFit,
  lookedAtIn,
  type Picture,
} from "./pictures.ts";
import type { About, Shape, Sheaf, Turn } from "./sheaf.ts";
import { quartered, quarteredBox } from "./change.ts";

export const MARGIN = 0.1;
const THE_FRAME: Box = [0, 0, FRAME.width, FRAME.height];

type Named = Pick<
  About,
  | "picture"
  | "category"
  | "condition"
  | "frame"
  | "at"
  | "of"
  | "heldOut"
  | "fold"
>;
export type Further = {
  readonly pinsUp: boolean | "read";
  readonly sizes?: readonly (number | null)[];
  readonly holes?: readonly Box[];
  readonly turns?: readonly Turn[];
};

const regionFor: Readonly<Record<Shape, (box: Box) => Region>> = {
  box: (box) => stretchedOf(box, MARGIN),
  square: (box) => squareOf(box, MARGIN),
  plain: ([x, y, w, h]) => {
    const left = Math.max(0, Math.floor(x));
    const top = Math.max(0, Math.floor(y));
    return {
      left,
      top,
      width: Math.min(FRAME.width, Math.ceil(x + w)) - left,
      height: Math.min(FRAME.height, Math.ceil(y + h)) - top,
    };
  },
};

export const inCrop = (
  [x, y, w, h]: Box,
  { left, top, width, height }: Region,
  isTurned: boolean,
  [across, down]: readonly [number, number] = [CROP_SIDE, CROP_SIDE],
): Box => {
  const [u, v] = [((x - left) * across) / width, ((y - top) * down) / height];
  const [p, q] = [(w * across) / width, (h * down) / height];
  return isTurned ? [across - u - p, down - v - q, p, q] : [u, v, p, q];
};

const rounded = (box: Box) =>
  box.map((value) => Number(value.toFixed(2))) as unknown as Box;

const plainOf = (image: Rgb, { left, top, width, height }: Region): Rgb => {
  const data = new Uint8Array(width * height * 3);
  const within = (value: number, end: number) =>
    Math.min(end - 1, Math.max(0, value));
  for (let y = 0; y < height; y += 1) {
    const row = within(top + y, image.height) * image.width;
    for (let x = 0; x < width; x += 1) {
      const from = (row + within(left + x, image.width)) * 3;
      data.set(image.data.subarray(from, from + 3), (y * width + x) * 3);
    }
  }
  return { width, height, data };
};

const plainAt = (image: Rgb, region: Region, longest: number): Rgb => {
  const plain = plainOf(image, region);
  const { width, height } = plain;
  const longer = Math.max(width, height);
  const scaled = (side: number) =>
    Math.max(1, Math.round((side * longest) / longer));
  return longest < longer
    ? resample(
        resample(plain, { width: scaled(width), height: scaled(height) }),
        { width, height },
      )
    : plain;
};

const cutAs = (image: Rgb, region: Region, share: number): Rgb => {
  if (share >= 1) {
    return cropOf(image, region);
  }
  const longer = Math.max(region.width, region.height);
  const far = Math.max(1, Math.round(longer * share));
  const seen = resample(plainOf(image, region), {
    width: Math.max(1, Math.round((region.width * far) / longer)),
    height: Math.max(1, Math.round((region.height * far) / longer)),
  });
  return resample(seen, { width: CROP_SIDE, height: CROP_SIDE });
};

const meets = ([x, y, w, h]: Box) =>
  x < CROP_SIDE && y < CROP_SIDE && x + w > 0 && y + h > 0;

export const isPinsUp = (image: Rgb, box: Box) => {
  const square = squareOf(box, MARGIN);
  return liesPinsUp(cropOf(image, square), inCrop(box, square, false));
};

export const addCrops = (
  sheaf: Sheaf,
  shapes: readonly Shape[],
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  { pinsUp, sizes = [null], holes = [], turns = [0] }: Further,
) => {
  const box = boxes[named.at];
  if (!box) {
    throw new Error(`${named.picture} has no box ${named.at}`);
  }
  const isTurned = pinsUp === "read" ? isPinsUp(image, box) : pinsUp;
  for (const shape of shapes) {
    const region = regionFor[shape](box);
    for (const size of sizes) {
      const longer = Math.max(region.width, region.height);
      const longest = Math.min(longer, Math.round(size ?? longer));
      const crop =
        shape === "plain"
          ? plainAt(image, region, longest)
          : cutAs(
              image,
              region,
              size === null ? 1 : size / Math.max(box[2], box[3]),
            );
      for (const turn of turns) {
        const isUpsideDown = isTurned !== (turn === 180);
        const here = (one: Box) => {
          const own = inCrop(one, region, isUpsideDown, [
            crop.width,
            crop.height,
          ]);
          return rounded(turn === 90 ? quarteredBox(own, crop.height) : own);
        };
        const shown = isUpsideDown ? turned(crop) : crop;
        sheaf.add(
          {
            ...named,
            shape,
            region: [region.left, region.top, region.width, region.height],
            size: shape === "plain" && longest === longer ? null : size,
            turned: isTurned,
            turn,
            box: here(box),
            shown: here(THE_FRAME),
            others: boxes
              .filter((_, other) => other !== named.at)
              .map(here)
              .filter(meets),
            holes: holes.map(here),
          },
          turn === 90 ? quartered(shown) : shown,
        );
      }
    }
  }
};

export type Cut = (
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  further: Further,
) => void;

export const fitCrops = (
  picture: Picture,
  condition: Condition,
  cuts: Cut,
  framesFrom: typeof framesToFit = framesToFit,
) => {
  const plan = fitPlan(picture, condition);
  const frames = framesFrom(plan, picture.parts);
  const scaled = prepare(decodeJpeg(files.readFileSync(picture.file)), plan);
  for (const { frame, parts: asked } of lookedAtIn(frames)) {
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
    for (const at of asked) {
      const [, , w = 0, h = 0] = boxes[at] ?? [];
      const random = streamOf(FIT_SEED, "smaller", picture.id, frame, at);
      const smaller = Math.exp(
        random.between(Math.log(NARROWEST), Math.log(Math.max(w, h))),
      );
      cuts(
        image,
        {
          picture: picture.id,
          category: picture.category,
          condition: conditionName(condition),
          frame,
          at,
          of: [at],
          heldOut: picture.heldOut,
          fold: picture.fold,
        },
        boxes,
        { pinsUp: picture.pinsUp, sizes: [null, smaller] },
      );
    }
  }
};

export const foldFor = ({ set, pair }: Pick<Entry, "set" | "pair">) =>
  set === "calibration" ? foldOf(pair) : null;

export const everyLook = async (
  job: Job,
  kind: Kind,
  sizes: readonly (number | null)[],
  holeIn: (part: number) => readonly Box[],
  cuts: Cut,
  framesOf: (plan: Plan) => Promise<readonly number[]> = (plan) =>
    LINES.phone.at.worked(plan),
) => {
  const { entry, condition } = job;
  const plan = planFor(entry, condition);
  const scaled = prepare(decodeEntry(entry), plan);
  const belt = beltOf(job, kind);
  const isLook = ({ box }: { readonly box: Box }) =>
    liesInside(box) && box[2] >= NARROWEST;
  for (const frame of await framesOf(plan)) {
    const handed = belt.frames.get(frame)?.handed ?? [];
    const shown = handed.some(isLook)
      ? frameAt(plan, scaled, boxesOf(entry), frame)
      : null;
    const image = shown?.image;
    if (!shown || !image) {
      continue;
    }
    handed.forEach((one, at) => {
      if (isLook(one)) {
        cuts(
          image,
          {
            picture: entry.id,
            category: entry.category,
            condition: conditionName(condition),
            frame,
            at,
            of: one.of,
            heldOut: false,
            fold: foldFor(entry),
          },
          handed.map(({ box }) => box),
          {
            pinsUp: entry.category === "pcb1" ? "read" : false,
            sizes,
            holes: one.of
              .flatMap(holeIn)
              .map((hole) => place(hole, entry, scaled, shown.pose).box),
          },
        );
      }
    });
  }
};
