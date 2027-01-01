import {
  CROP_SIDE,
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
  turned,
  type Box,
  type Condition,
  type Rgb,
  type Square,
} from "@kickout-lane/core";
import { LINES } from "../evidence/judge.ts";
import type { Job } from "../harness/choice.ts";
import { sceneOf } from "../harness/scenes.ts";
import { sightOf } from "../harness/sight.ts";
import { boxesOf, decodeEntry } from "../sequences/make.ts";
import { files } from "../sequences/system.ts";
import { beltOf, type Kind } from "../tracker/boxes.ts";
import {
  FIT_SEED,
  fitPlan,
  framesToFit,
  jobPlan,
  type Picture,
} from "./pictures.ts";
import { foldOf } from "./choose.ts";
import type { About, sheafAt } from "./sheaf.ts";

export const MARGINS = [0.1, 0.2] as const;

type Sheaf = ReturnType<typeof sheafAt>;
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

export const inCrop = (
  [x, y, w, h]: Box,
  { left, top, size }: Square,
  isTurned: boolean,
): Box => {
  const scale = CROP_SIDE / size;
  const [u, v] = [(x - left) * scale, (y - top) * scale];
  const [p, q] = [w * scale, h * scale];
  return isTurned ? [CROP_SIDE - u - p, CROP_SIDE - v - q, p, q] : [u, v, p, q];
};

const rounded = (box: Box) =>
  box.map((value) => Number(value.toFixed(2))) as unknown as Box;

const meets = ([x, y, w, h]: Box) =>
  x < CROP_SIDE && y < CROP_SIDE && x + w > 0 && y + h > 0;

export type Further = {
  readonly pinsUp: boolean | "read";
  readonly sizes?: readonly (number | null)[];
  readonly holes?: readonly Box[];
};

export const addCrops = (
  sheaf: Sheaf,
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  { pinsUp, sizes = [null], holes = [] }: Further,
) => {
  const box = boxes[named.at];
  if (!box) {
    throw new Error(`${named.picture} has no box ${named.at}`);
  }
  for (const margin of MARGINS) {
    const square = squareOf(box, margin);
    for (const size of sizes) {
      const seenAt =
        size === null ? square.size : Math.round(size * (1 + 2 * margin));
      const crop =
        seenAt < square.size
          ? resample(cropOf(image, square, seenAt), {
              width: CROP_SIDE,
              height: CROP_SIDE,
            })
          : cropOf(image, square);
      const isTurned =
        pinsUp === "read"
          ? liesPinsUp(crop, inCrop(box, square, false))
          : pinsUp;
      const here = (one: Box) => inCrop(one, square, isTurned);
      sheaf.add(
        {
          ...named,
          margin,
          region: [square.left, square.top, square.size, square.size],
          seenAt: Math.min(seenAt, square.size),
          turned: isTurned,
          box: rounded(here(box)),
          others: boxes
            .filter((_, other) => other !== named.at)
            .map(here)
            .filter(meets)
            .map(rounded),
          holes: holes.map(here).map(rounded),
        },
        isTurned ? turned(crop) : crop,
      );
    }
  }
};

export type Cut = (
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  further: Further,
) => void;
export const fitCrops = (picture: Picture, condition: Condition, cuts: Cut) => {
  const plan = fitPlan(picture, condition);
  const scaled = prepare(decodeJpeg(files.readFileSync(picture.file)), plan);
  for (const index of framesToFit(plan, picture.parts)) {
    const { image, parts } = frameAt(
      plan,
      scaled,
      { parts: picture.parts, defects: [] },
      index,
    );
    if (!image) {
      continue;
    }
    const boxes = parts.map(({ box }) => box);
    boxes.forEach((box, part) => {
      const longer = Math.max(box[2], box[3]);
      if (!liesInside(box) || box[2] < NARROWEST) {
        return;
      }
      const random = streamOf(FIT_SEED, "smaller", picture.id, index, part);
      const smaller = Math.exp(
        random.between(Math.log(NARROWEST), Math.log(longer)),
      );
      cuts(
        image,
        {
          picture: picture.id,
          category: picture.category,
          condition: conditionName(condition),
          frame: index,
          at: part,
          of: [part],
          heldOut: picture.heldOut,
          fold: picture.fold,
        },
        boxes,
        { pinsUp: picture.pinsUp, sizes: [null, smaller] },
      );
    });
  }
};

type Hole = (part: number) => readonly Box[];

const nameOf = (
  { entry, condition }: Job,
  frame: number,
  at: number,
  of: readonly number[],
): Named => ({
  picture: entry.id,
  category: entry.category,
  condition: conditionName(condition),
  frame,
  at,
  of,
  heldOut: false,
  fold: foldOf(entry.pair),
});

export const everyLook = async (
  job: Job,
  kind: Kind,
  holeIn: Hole,
  cuts: Cut,
) => {
  const { entry } = job;
  const plan = jobPlan(job);
  const scaled = prepare(decodeEntry(entry), plan);
  const belt = beltOf(job, kind);
  const isLook = ({ box }: { readonly box: Box }) =>
    liesInside(box) && box[2] >= NARROWEST;
  for (const index of await LINES.phone.at.worked(plan)) {
    const handed = belt.frames.get(index)?.handed ?? [];
    const shown = handed.some(isLook)
      ? frameAt(plan, scaled, boxesOf(entry), index)
      : null;
    const image = shown?.image;
    if (!shown || !image) {
      continue;
    }
    handed.forEach((one, at) => {
      if (isLook(one)) {
        cuts(
          image,
          nameOf(job, index, at, one.of),
          handed.map(({ box }) => box),
          {
            pinsUp: entry.category === "pcb1" ? "read" : false,
            holes: one.of
              .flatMap(holeIn)
              .map((hole) => place(hole, entry, scaled, shown.pose).box),
          },
        );
      }
    });
  }
};

export const middleLooks = (job: Job, cuts: Cut) => {
  const { entry, condition } = job;
  const plan = jobPlan(job);
  const scaled = prepare(decodeEntry(entry), plan);
  const sight = sightOf(sceneOf(entry, condition));
  entry.parts.forEach((_, part) => {
    const index = sight.middleOf(part);
    if (index === null) {
      return;
    }
    const { image, parts } = frameAt(plan, scaled, boxesOf(entry), index);
    if (image) {
      cuts(
        image,
        nameOf(job, index, part, [part]),
        parts.map(({ box }) => box),
        { pinsUp: entry.category === "pcb1" ? "read" : false },
      );
    }
  });
};

const cutoutOf = (image: Rgb, [x, y, w, h]: Box) => {
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const width = Math.min(image.width, Math.ceil(x + w)) - left;
  const height = Math.min(image.height, Math.ceil(y + h)) - top;
  const data = new Uint8Array(width * height * 3);
  for (let row = 0; row < height; row += 1) {
    const from = ((top + row) * image.width + left) * 3;
    data.set(image.data.subarray(from, from + width * 3), row * width * 3);
  }
  return {
    region: [left, top, width, height] as Box,
    image: { width, height, data },
  };
};

export const addCutouts = (
  sheaf: Sheaf,
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  { pinsUp, sizes = [null] }: Further,
) => {
  const box = boxes[named.at];
  if (!box) {
    throw new Error(`${named.picture} has no box ${named.at}`);
  }
  const { region, image: cutout } = cutoutOf(image, box);
  const longer = Math.max(cutout.width, cutout.height);
  const square = squareOf(box, MARGINS[0]);
  const isTurned =
    pinsUp === "read"
      ? liesPinsUp(cropOf(image, square), inCrop(box, square, false))
      : pinsUp;
  for (const size of sizes) {
    const seenAt = Math.min(longer, Math.round(size ?? longer));
    const scaled = (side: number) =>
      Math.max(1, Math.round((side * seenAt) / longer));
    const shown =
      seenAt < longer
        ? resample(
            resample(cutout, {
              width: scaled(cutout.width),
              height: scaled(cutout.height),
            }),
            { width: cutout.width, height: cutout.height },
          )
        : cutout;
    sheaf.add(
      {
        ...named,
        margin: 0,
        region,
        seenAt,
        turned: isTurned,
        box: [0, 0, cutout.width, cutout.height],
        others: [],
        holes: [],
      },
      isTurned ? turned(shown) : shown,
    );
  }
};
