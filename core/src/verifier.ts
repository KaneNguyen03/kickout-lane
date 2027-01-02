import { CROP_SIDE, cropOf, squareOf, turned, type Region } from "./crop.ts";
import { STRANGE, type Look } from "./evidence.ts";
import { heatOf, highestIn, lowerHalf, middleOf, type Good } from "./heat.ts";
import type { Rgb } from "./image.ts";
import {
  LIGHT_CELLS,
  LIGHT_NUMBERS,
  lightOf,
  plainCrop,
  plainRegion,
} from "./light.ts";
import type { Box, Point } from "./scene.ts";
import { liesPinsUp } from "./turn.ts";

const MARGIN = 0.1;
const SIDE = 0.3;
const KEPT = 1e4;
const TURNED_BY_ITS_PINS = "pcb1";

export type Learned = {
  readonly category: string;
  readonly slope: number;
  readonly height: number;
  readonly limit: number;
};
export type LightFile = Learned & {
  readonly mean: readonly number[];
  readonly whitening: readonly number[];
};
export type LightVerifier = Learned & { readonly good: Good };

export type Reading = {
  readonly cell: number;
  readonly score: number;
  readonly middle: number;
};
export type Verified = Reading & {
  readonly look: Look;
  readonly ratio: number;
  readonly point: Point;
  readonly turned: boolean;
};

export const lightVerifier = (
  { category, slope, height, limit, mean, whitening }: LightFile,
  asked: string,
): LightVerifier => {
  if (category !== asked) {
    throw new Error(`these are the statistics of ${category}, not ${asked}`);
  }
  const cells = LIGHT_CELLS ** 2;
  const sizes = [LIGHT_NUMBERS, lowerHalf(LIGHT_NUMBERS)];
  if (
    mean.length !== cells * LIGHT_NUMBERS ||
    !sizes.includes(whitening.length / cells) ||
    ![slope, height, limit, ...mean, ...whitening].every(Number.isFinite)
  ) {
    throw new Error(`the statistics of ${category} are not whole`);
  }
  return {
    category,
    slope,
    height,
    limit,
    good: {
      features: LIGHT_NUMBERS,
      mean: Float64Array.from(mean),
      whitening: Float64Array.from(whitening),
    },
  };
};

export const asPythonKeepsIt = (value: number) => {
  const scaled = value * KEPT;
  const below = Math.floor(scaled);
  const rest = scaled - below;
  const isUp = rest > 0.5 || (rest === 0.5 && below % 2 === 1);
  return (isUp ? below + 1 : below) / KEPT;
};

export const readingFrom = (heat: Float32Array): Reading => {
  const { cell, value } = highestIn(heat);
  return {
    cell,
    score: asPythonKeepsIt(value),
    middle: asPythonKeepsIt(middleOf(heat)),
  };
};

export const liesPinsUpIn = (image: Rgb, box: Box) => {
  const square = squareOf(box, MARGIN);
  const [x, y, w, h] = box;
  return liesPinsUp(cropOf(image, square), [
    ((x - square.left) * CROP_SIDE) / square.width,
    ((y - square.top) * CROP_SIDE) / square.height,
    (w * CROP_SIDE) / square.width,
    (h * CROP_SIDE) / square.height,
  ]);
};

const placeOf = (
  { left, top, width, height }: Region,
  cell: number,
  isTurned: boolean,
): Point => {
  const across = ((cell % LIGHT_CELLS) + 0.5) / LIGHT_CELLS;
  const down = (Math.floor(cell / LIGHT_CELLS) + 0.5) / LIGHT_CELLS;
  return [
    left + width * (isTurned ? 1 - across : across),
    top + height * (isTurned ? 1 - down : down),
  ];
};

export const answerFrom = (
  reading: Reading,
  { slope, height, limit }: Learned,
  [x, y, w, h]: Box,
  region: Region,
  isTurned: boolean,
): Verified | null => {
  const ratio = slope * reading.score + height;
  if (!Number.isFinite(ratio) || !Number.isFinite(reading.middle)) {
    return null;
  }
  const point = placeOf(region, reading.cell, isTurned);
  return {
    ...reading,
    ratio,
    point,
    turned: isTurned,
    look:
      reading.middle > limit
        ? STRANGE
        : {
            ratio,
            defectInPart: [
              (point[0] - x) / w - SIDE / 2,
              (point[1] - y) / h - SIDE / 2,
              SIDE,
              SIDE,
            ],
          },
  };
};

export const lookByLight = (
  image: Rgb,
  box: Box,
  verifier: LightVerifier,
): Verified | null => {
  const region = box.every(Number.isFinite) ? plainRegion(image, box) : null;
  if (!region) {
    return null;
  }
  const isTurned =
    verifier.category === TURNED_BY_ITS_PINS && liesPinsUpIn(image, box);
  const crop = plainCrop(image, region);
  const heat = heatOf(verifier.good, lightOf(isTurned ? turned(crop) : crop));
  return answerFrom(readingFrom(heat), verifier, box, region, isTurned);
};
