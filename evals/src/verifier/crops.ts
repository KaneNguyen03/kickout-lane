import {
  CROP_SIDE,
  NARROWEST,
  conditionName,
  cropOf,
  decodeJpeg,
  frameAt,
  liesInside,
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
import type { About, sheafAt } from "./sheaf.ts";

export const MARGINS = [0.1, 0.2] as const;

type Sheaf = ReturnType<typeof sheafAt>;
type Named = Pick<
  About,
  "picture" | "category" | "condition" | "frame" | "at" | "of" | "heldOut"
>;

const inCrop = (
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

export const addCrops = (
  sheaf: Sheaf,
  image: Rgb,
  named: Named,
  boxes: readonly Box[],
  isTurned: boolean,
  sizes: readonly (number | null)[] = [null],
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
      sheaf.add(
        {
          ...named,
          margin,
          region: [square.left, square.top, square.size, square.size],
          seenAt: Math.min(seenAt, square.size),
          turned: isTurned,
          box: rounded(inCrop(box, square, isTurned)),
          others: boxes
            .filter((_, other) => other !== named.at)
            .map((other) => inCrop(other, square, isTurned))
            .filter(meets)
            .map(rounded),
        },
        isTurned ? turned(crop) : crop,
      );
    }
  }
};

export const fitCrops = (
  picture: Picture,
  condition: Condition,
  sheaf: Sheaf,
) => {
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
      addCrops(
        sheaf,
        image,
        {
          picture: picture.id,
          category: picture.category,
          condition: conditionName(condition),
          frame: index,
          at: part,
          of: [part],
          heldOut: picture.heldOut,
        },
        boxes,
        picture.pinsUp,
        [null, smaller],
      );
    });
  }
};

export const lookCrops = async (
  job: Job,
  kind: Kind,
  pinsUp: boolean,
  sheaf: Sheaf,
  sizes: readonly (number | null)[] = [null],
) => {
  const { entry, condition } = job;
  const plan = jobPlan(job);
  const scaled = prepare(decodeEntry(entry), plan);
  const belt = beltOf(job, kind);
  for (const index of await LINES.phone.at.worked(plan)) {
    const handed = belt.frames.get(index)?.handed ?? [];
    const boxes = handed.map(({ box }) => box);
    if (!boxes.some((box) => liesInside(box) && box[2] >= NARROWEST)) {
      continue;
    }
    const { image } = frameAt(plan, scaled, boxesOf(entry), index);
    if (!image) {
      continue;
    }
    handed.forEach(({ box, of }, at) => {
      if (liesInside(box) && box[2] >= NARROWEST) {
        addCrops(
          sheaf,
          image,
          {
            picture: entry.id,
            category: entry.category,
            condition: conditionName(condition),
            frame: index,
            at,
            of,
            heldOut: false,
          },
          boxes,
          pinsUp,
          sizes,
        );
      }
    });
  }
};

export const middleCutouts = (job: Job, sheaf: Sheaf) => {
  const { entry, condition } = job;
  const plan = jobPlan(job);
  const scaled = prepare(decodeEntry(entry), plan);
  const sight = sightOf(sceneOf(entry, condition));
  entry.parts.forEach((_, part) => {
    const index = sight.middleOf(part);
    const shown =
      index === null ? null : frameAt(plan, scaled, boxesOf(entry), index);
    const box = shown?.parts[part]?.box;
    if (index === null || !shown?.image || !box) {
      return;
    }
    const left = Math.max(0, Math.floor(box[0]));
    const top = Math.max(0, Math.floor(box[1]));
    const right = Math.min(shown.image.width, Math.ceil(box[0] + box[2]));
    const bottom = Math.min(shown.image.height, Math.ceil(box[1] + box[3]));
    const [width, height] = [right - left, bottom - top];
    const data = new Uint8Array(width * height * 3);
    for (let y = 0; y < height; y += 1) {
      const from = ((top + y) * shown.image.width + left) * 3;
      data.set(
        shown.image.data.subarray(from, from + width * 3),
        y * width * 3,
      );
    }
    sheaf.add(
      {
        picture: entry.id,
        category: entry.category,
        condition: conditionName(condition),
        frame: index,
        at: part,
        of: [part],
        margin: 0,
        region: [left, top, width, height],
        seenAt: Math.max(width, height),
        turned: false,
        heldOut: false,
        box: [0, 0, width, height],
        others: [],
      },
      { width, height, data },
    );
  });
};
