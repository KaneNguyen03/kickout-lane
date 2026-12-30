import type { Inspect } from "@kickout-lane/core";

export const BITS = 14;
const CELL = 24;
export const SIZE = {
  width: (BITS + 2) * CELL,
  height: 9 * CELL,
} as const;

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const drawNumber = (context: Context, value: number) => {
  context.fillStyle = "#808080";
  context.fillRect(0, 0, SIZE.width, SIZE.height);
  for (let bit = 0; bit < BITS; bit += 1) {
    context.fillStyle = (value >> bit) & 1 ? "#ffffff" : "#000000";
    context.fillRect((bit + 1) * CELL, 3 * CELL, CELL, 3 * CELL);
  }
};

export const numberOn = (() => {
  let context: OffscreenCanvasRenderingContext2D | null = null;
  return (picture: ImageBitmap | HTMLVideoElement): number => {
    context ??= new OffscreenCanvas(SIZE.width, SIZE.height).getContext("2d", {
      willReadFrequently: true,
    });
    if (!context) {
      throw new Error("no canvas to read the number on");
    }
    context.drawImage(picture, 0, 0, SIZE.width, SIZE.height);
    let value = 0;
    for (let bit = 0; bit < BITS; bit += 1) {
      const [shade = 0] = context.getImageData(
        (bit + 1.5) * CELL,
        4.5 * CELL,
        1,
        1,
      ).data;
      value |= shade > 128 ? 1 << bit : 0;
    }
    return value;
  };
})();

export type Read = { readonly number: number; readonly looks: number };

const SHORT = 100_000;
const LONG = 300_000;
const fixedKernel = (turns = SHORT) => {
  let total = 0;
  for (let i = 1; i < turns; i += 1) {
    total += Math.sqrt(i) % 7;
  }
  return total;
};
const busyFor = (ms: number) => {
  for (const end = performance.now() + ms; performance.now() < end;) {
    fixedKernel();
  }
};

export const HANGS_AT = 5000;

export const readsNumbers =
  (ms: number): (() => Inspect<ImageBitmap, Read>) =>
  () => {
    let looks = 0;
    return async ({ picture }, stage) => {
      const number = await stage("locate", () => numberOn(picture));
      if (number >= HANGS_AT && number < HANGS_AT + 10) {
        for (;;) {
          fixedKernel();
        }
      }
      await stage("kernel", () => fixedKernel(LONG));
      return stage("verify", () => {
        busyFor(ms);
        looks += 1;
        return { number, looks };
      });
    };
  };
