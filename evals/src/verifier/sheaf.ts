import type { Box, Rgb } from "@kickout-lane/core";
import { files } from "../sequences/system.ts";

export type Shape = "box" | "square" | "plain";
export type Turn = 0 | 90 | 180;
export type About = {
  readonly picture: string;
  readonly category: string;
  readonly condition: string;
  readonly frame: number;
  readonly at: number;
  readonly of: readonly number[];
  readonly fold: number | null;
  readonly heldOut: boolean;
  readonly shape: Shape;
  readonly region: Box;
  readonly size: number | null;
  readonly turned: boolean;
  readonly turn: Turn;
  readonly pixels: readonly [width: number, height: number];
  readonly box: Box;
  readonly shown: Box;
  readonly others: readonly Box[];
  readonly holes: readonly Box[];
};

const KEPT = 64;

export const sheafAt = (prefix: string) => {
  const [pixels, index] = [`${prefix}.bin`, `${prefix}.jsonl`];
  files.writeFileSync(pixels, new Uint8Array(0));
  files.writeFileSync(index, "");
  let waiting: { about: About; image: Rgb }[] = [];
  const flush = () => {
    const bytes = new Uint8Array(
      waiting.reduce((sum, { image }) => sum + image.data.length, 0),
    );
    let at = 0;
    for (const { image } of waiting) {
      bytes.set(image.data, at);
      at += image.data.length;
    }
    files.appendFileSync(pixels, bytes);
    files.appendFileSync(
      index,
      waiting.map(({ about }) => `${JSON.stringify(about)}\n`).join(""),
    );
    waiting = [];
  };
  let count = 0;
  return {
    add: (about: Omit<About, "pixels">, image: Rgb) => {
      waiting.push({
        about: { ...about, pixels: [image.width, image.height] },
        image,
      });
      count += 1;
      if (waiting.length === KEPT) {
        flush();
      }
    },
    close: () => {
      flush();
      return count;
    },
  };
};
export type Sheaf = ReturnType<typeof sheafAt>;
