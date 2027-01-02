import {
  NARROWEST,
  conditionName,
  liesInside,
  planForCondition,
  planPose,
  place,
  scaledSize,
  type Box,
  type Condition,
  type Plan,
} from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { targetSize, scaledBox } from "../sequences/catalogue.ts";
import { readJson, sha256 } from "../sequences/system.ts";
import { foldOf } from "./choose.ts";

export const FIT_SEED = "kickout-lane-fit-1";
export const HELD_OUT = 5;
const FRAMES_A_PICTURE = 8;
const LIGHTS_FRAMES = [1 / 4, 1 / 2, 3 / 4] as const;

export type Picture = {
  readonly id: string;
  readonly category: string;
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly parts: readonly Box[];
  readonly pinsUp: boolean;
  readonly heldOut: boolean;
  readonly fold: number | null;
};

type Listed = {
  readonly id: string;
  readonly image: string;
  readonly category: string;
  readonly split: string;
  readonly sha256: string;
  readonly width: number;
  readonly height: number;
  readonly turned: boolean | null;
  readonly group: number | null;
  readonly partner: string | null;
  readonly parts: readonly { readonly box: Box }[];
  readonly defects: readonly {
    readonly box: Box;
    readonly parts: readonly number[];
  }[];
};

const listed = () =>
  readJson<{ images: readonly Listed[] }>("data/manifest.json").images;

const isHeldOut = ({ id, group }: Listed) =>
  parseInt(
    sha256(`${FIT_SEED}/held-out/${group === null ? id : group}`).slice(0, 8),
    16,
  ) %
    HELD_OUT ===
  0;

export const fitPictures = (): readonly Picture[] =>
  listed()
    .filter(({ split }) => split === "fit")
    .map((image) => {
      const source = [image.width, image.height] as const;
      const size = targetSize(image.width, image.height);
      const stem = (image.image.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
      return {
        id: image.id,
        category: image.category,
        file: `data/extracted/fit/${image.category}/normal-${stem}.jpg`,
        width: size[0],
        height: size[1],
        parts: image.parts.map(({ box }) => scaledBox(box, source, size)),
        pinsUp: image.turned === true,
        heldOut: isHeldOut(image),
        fold: null,
      };
    });

export const normalPictures = (): readonly Picture[] => {
  const up = new Set(
    listed().flatMap(({ id, turned }) => (turned ? [id] : [])),
  );
  return entriesOf("calibration")
    .filter(({ label }) => label === "normal")
    .map(({ id, category, file, width, height, parts, pair }) => ({
      id,
      category,
      file,
      width,
      height,
      parts,
      pinsUp: up.has(id),
      heldOut: false,
      fold: foldOf(pair),
    }));
};

const FAR: Readonly<Record<string, number>> = {
  candle: 76,
  capsules: 64,
  cashew: 115,
  pcb1: 187,
};

export const farOf = (category: string) => FAR[category] ?? NARROWEST;

export const fitPlan = (
  picture: Pick<Picture, "id" | "width" | "height">,
  condition: Condition,
): Plan =>
  planForCondition(
    `${FIT_SEED}/path/${picture.id}`,
    `${FIT_SEED}/${conditionName(condition)}/${picture.id}`,
    picture,
    condition,
  );

export const framesToFit = (
  plan: Plan,
  parts: readonly Box[],
): readonly (readonly number[])[] => {
  const scaled = scaledSize(plan.photo, plan.path);
  const wholeIn = parts.map((box) => {
    const frames: number[] = [];
    for (let frame = 0; frame < plan.path.frames; frame += 1) {
      const at = place(box, plan.photo, scaled, planPose(plan, frame)).box;
      if (!plan.dropped[frame] && liesInside(at) && at[2] >= NARROWEST) {
        frames.push(frame);
      }
    }
    return frames;
  });
  const shown = [...new Set(wholeIn.flat())].sort((a, b) => a - b);
  const spread = Array.from(
    { length: FRAMES_A_PICTURE },
    (_, i) =>
      shown[Math.round((i * (shown.length - 1)) / (FRAMES_A_PICTURE - 1))] ??
      -1,
  );
  return wholeIn.map((frames) => {
    const own = [...new Set(spread)].filter((frame) => frames.includes(frame));
    return [
      ...new Set([
        ...own.slice(0, 1),
        ...own.slice(own.length >> 1, (own.length >> 1) + 1),
        ...own.slice(-1),
      ]),
    ];
  });
};

export const framesForLight = (
  plan: Plan,
  parts: readonly Box[],
): readonly (readonly number[])[] => {
  const scaled = scaledSize(plan.photo, plan.path);
  const shown = Array.from({ length: plan.path.frames }, (_, frame) => ({
    frame,
    boxes: parts.map(
      (box) => place(box, plan.photo, scaled, planPose(plan, frame)).box,
    ),
  })).filter(({ frame }) => !plan.dropped[frame]);
  const wholeIn = ({ boxes }: (typeof shown)[number]) =>
    boxes.filter(liesInside).length;
  const most = Math.max(0, ...shown.map(wholeIn));
  const best = shown.filter((one) => most > 0 && wholeIn(one) === most);
  const taken = new Set(
    LIGHTS_FRAMES.flatMap(
      (share) => best[Math.floor(share * best.length)] ?? [],
    ),
  );
  return parts.map((_, part) =>
    [...taken].flatMap(({ frame, boxes }) => {
      const box = boxes[part];
      return box && liesInside(box) && box[2] >= NARROWEST ? [frame] : [];
    }),
  );
};

export const lookedAtIn = (frames: readonly (readonly number[])[]) =>
  [...new Set(frames.flat())]
    .sort((a, b) => a - b)
    .map((frame) => ({
      frame,
      parts: frames.flatMap((own, part) => (own.includes(frame) ? [part] : [])),
    }));

type Holes = ReadonlyMap<number, readonly Box[]>;

const ownHoles = ({ width, height, parts, defects }: Listed): Holes => {
  const source = [width, height] as const;
  const size = targetSize(width, height);
  return new Map(
    parts.map((_, part) => [
      part,
      defects
        .filter((defect) => defect.parts.includes(part))
        .map(({ box }) => scaledBox(box, source, size)),
    ]),
  );
};

const laidOn = ([x, y, w, h]: Box, from: Box, to: Box): Box => [
  to[0] + ((x - from[0]) * to[2]) / from[2],
  to[1] + ((y - from[1]) * to[3]) / from[3],
  (w * to[2]) / from[2],
  (h * to[3]) / from[3],
];

export const holesOf = (): ReadonlyMap<string, Holes> => {
  const images = listed().filter(({ split }) => split !== "fit");
  const byId = new Map(images.map((image) => [image.id, image]));
  const own = new Map(images.map((image) => [image.id, ownHoles(image)]));
  const boxOf = ({ width, height, parts }: Listed) =>
    parts[0] &&
    scaledBox(parts[0].box, [width, height], targetSize(width, height));
  for (const image of images) {
    const partner = byId.get(image.partner ?? "");
    const [from, to] = [boxOf(image), partner && boxOf(partner)];
    if (partner && from && to && partner.parts.length === 1) {
      const holes = own.get(image.id)?.get(0) ?? [];
      own.set(
        partner.id,
        new Map([[0, holes.map((hole) => laidOn(hole, from, to))]]),
      );
    }
  }
  return own;
};
