import type { Rgb } from "@kickout-lane/core";

const SIZES = [
  [227, 227],
  [343, 201],
  [558, 301],
  [301, 558],
  [224, 224],
  [336, 448],
  [115, 80],
  [64, 64],
  [112, 300],
  [300, 111],
  [113, 112],
  [28, 28],
  [20, 75],
  [5, 9],
  [1, 40],
  [40, 1],
] as const;
const KINDS = ["whole", "dark", "bright", "plain"] as const;

export type Drawn = {
  readonly width: number;
  readonly height: number;
  readonly seed: number;
};
export const PICTURES: readonly Drawn[] = SIZES.flatMap(([width, height], i) =>
  KINDS.map((_, kind) => ({ width, height, seed: KINDS.length * i + kind })),
);
export const nameOf = ({ width, height, seed }: Drawn) =>
  `${width} by ${height}, ${seed}`;

const mixedBy = (x: number, y: number, channel: number, seed: number) => {
  let mixed =
    (Math.imul(x, 2654435761) +
      Math.imul(y, 1597334677) +
      Math.imul(channel, 3812015801) +
      Math.imul(seed, 958282693)) >>>
    0;
  mixed ^= mixed >>> 15;
  mixed = Math.imul(mixed, 2246822519) >>> 0;
  return (mixed ^ (mixed >>> 13)) >>> 0;
};

export const drawnPicture = ({ width, height, seed }: Drawn): Rgb => {
  const kind = KINDS[seed % KINDS.length];
  const data = new Uint8Array(width * height * 3);
  for (let i = 0; i < data.length; i += 1) {
    const channel = i % 3;
    const at = kind === "plain" ? 0 : (i - channel) / 3;
    const [x, y] = [at % width, Math.floor(at / width)];
    const slope = x * (3 + (seed % 5)) + y * (2 + (seed % 3)) + channel * 40;
    const whole =
      ((slope % 256) * 3 + (mixedBy(x, y, channel, seed) % 256)) >> 2;
    data[i] =
      kind === "dark"
        ? whole >> 3
        : kind === "bright"
          ? 255 - (whole >> 3)
          : whole;
  }
  return { width, height, data };
};
