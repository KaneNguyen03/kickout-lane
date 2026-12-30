import {
  QUALITY_LIMITS,
  conditionName,
  gateOf,
  type Box,
  type Condition,
  type Frame,
  type Rgb,
} from "@kickout-lane/core";
import type { Entry } from "../sequences/catalogue.ts";
import { makeSequence } from "../sequences/make.ts";
import { markOf } from "../quality/marks.ts";
import { opaqueName, sceneOf } from "./scenes.ts";
import { sightOf } from "./sight.ts";

export type Spot = readonly [x: number, y: number, value: number];

export type PartLight = {
  readonly frame: number;
  readonly numbers: readonly number[];
  readonly brightest: Spot;
  readonly darkest: Spot;
};

export type Look = {
  readonly sequence: string;
  readonly id: string;
  readonly condition: string;
  readonly sha256: string;
  readonly ms: number;
  readonly border: readonly number[];
  readonly fileBytes: number;
  readonly parts: readonly (PartLight | null)[];
  readonly quality: string;
};

const BLUR = 2;

const greyOf = ({ data, width }: Rgb, [x, y, w, h]: Box) => {
  const grey = new Float32Array(w * h);
  for (let row = 0; row < h; row += 1) {
    for (let column = 0; column < w; column += 1) {
      const at = ((y + row) * width + x + column) * 3;
      grey[row * w + column] =
        0.299 * (data[at] ?? 0) +
        0.587 * (data[at + 1] ?? 0) +
        0.114 * (data[at + 2] ?? 0);
    }
  }
  return grey;
};

const smoothed = (grey: Float32Array, w: number, h: number) => {
  const sums = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y += 1) {
    let row = 0;
    for (let x = 0; x < w; x += 1) {
      row += grey[y * w + x] ?? 0;
      sums[(y + 1) * (w + 1) + x + 1] = (sums[y * (w + 1) + x + 1] ?? 0) + row;
    }
  }
  return grey.map((_, i) => {
    const x = i % w;
    const y = Math.floor(i / w);
    const left = Math.max(0, x - BLUR);
    const top = Math.max(0, y - BLUR);
    const right = Math.min(w, x + BLUR + 1);
    const bottom = Math.min(h, y + BLUR + 1);
    const at = (px: number, py: number) => sums[py * (w + 1) + px] ?? 0;
    return (
      (at(right, bottom) - at(left, bottom) - at(right, top) + at(left, top)) /
      ((right - left) * (bottom - top))
    );
  });
};

const chroma = ({ data, width }: Rgb, [x, y, w, h]: Box) => {
  let redOverGreen = 0;
  let blueOverGreen = 0;
  for (let row = y; row < y + h; row += 1) {
    for (let column = x; column < x + w; column += 1) {
      const at = (row * width + column) * 3;
      redOverGreen += (data[at] ?? 0) - (data[at + 1] ?? 0);
      blueOverGreen += (data[at + 2] ?? 0) - (data[at + 1] ?? 0);
    }
  }
  return [redOverGreen / (w * h), blueOverGreen / (w * h)] as const;
};

export const lightOf = (
  image: Rgb,
  frame: number,
  [left, top, width, height]: Box,
): PartLight => {
  const x = Math.max(0, Math.floor(left));
  const y = Math.max(0, Math.floor(top));
  const w = Math.max(1, Math.min(image.width, Math.ceil(left + width)) - x);
  const h = Math.max(1, Math.min(image.height, Math.ceil(top + height)) - y);
  const box: Box = [x, y, w, h];
  const grey = greyOf(image, box);
  const sorted = [...grey].sort((a, b) => a - b);
  const at = (share: number) =>
    sorted[Math.floor(share * (sorted.length - 1))] ?? 0;
  const middle = sorted.reduce((total, v) => total + v, 0) / sorted.length;
  const spread = Math.sqrt(
    sorted.reduce((total, v) => total + (v - middle) ** 2, 0) / sorted.length,
  );
  const soft = smoothed(grey, w, h);
  const spot = (sign: 1 | -1): Spot => {
    let best = 0;
    for (let i = 1; i < soft.length; i += 1) {
      if (sign * (soft[i] ?? 0) > sign * (soft[best] ?? 0)) {
        best = i;
      }
    }
    return [
      x + (best % w) + 0.5,
      y + Math.floor(best / w) + 0.5,
      sign * (soft[best] ?? 0),
    ];
  };
  return {
    frame,
    numbers: [
      middle,
      spread,
      at(0.05),
      at(0.5),
      at(0.75),
      at(0.95),
      ...chroma(image, box),
      w,
      h,
    ],
    brightest: spot(1),
    darkest: spot(-1),
  };
};

export const lookAt = (
  entry: Entry,
  condition: Condition,
  photo: Rgb,
): Look => {
  const sight = sightOf(sceneOf(entry, condition));
  const parts: (PartLight | null)[] = entry.parts.map(() => null);
  const middles = parts.map((_, part) => sight.middleOf(part));
  const gate = gateOf(QUALITY_LIMITS);
  const marks: string[] = [];
  const onFrame = (frame: Frame) => {
    if (frame.image) {
      marks.push(markOf(gate(frame.image, frame.micros / 1000)));
    }
    middles.forEach((middle, part) => {
      const box = frame.parts[part]?.box;
      if (frame.image && middle === frame.index && box) {
        parts[part] = lightOf(frame.image, frame.index, box);
      }
    });
  };
  const made = makeSequence(entry, condition, photo, { onFrame });
  return {
    sequence: opaqueName(entry, condition),
    id: entry.id,
    condition: conditionName(condition),
    sha256: made.sha256,
    ms: made.ms,
    border: ["r", "g", "b"].flatMap((channel) => [
      made.features[`border_${channel}`] ?? 0,
      made.features[`border_${channel}_spread`] ?? 0,
    ]),
    fileBytes: made.features.file_bytes ?? 0,
    parts,
    quality: marks.join(""),
  };
};
