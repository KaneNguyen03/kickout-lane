export type Fault = {
  readonly file: string;
  readonly bends: readonly (readonly [from: string, to: string])[];
};

const CORE = "core/src";

export const FAULTS = {
  "light takes red for blue": {
    file: `${CORE}/lab.ts`,
    bends: [
      ["linear[data[i] ?? 0]", "linear[data[i + 2] ?? 0]"],
      ["const b = linear[data[i + 2] ?? 0]", "const b = linear[data[i] ?? 0]"],
    ],
  },
  "the middle cell is the mean": {
    file: `${CORE}/verifier.ts`,
    bends: [
      [
        "middleOf(heat)",
        "heat.reduce((sum, one) => sum + one, 0) / heat.length",
      ],
    ],
  },
  "the crop is not asked which way a board lies": {
    file: `${CORE}/verifier.ts`,
    bends: [["liesPinsUpIn(image, box);", "false;"]],
  },
  "rows and columns change places": {
    file: `${CORE}/light.ts`,
    bends: [
      [
        "cell * LIGHT_NUMBERS,",
        "(column * LIGHT_CELLS + row) * LIGHT_NUMBERS,",
      ],
    ],
  },
  "the shrinking loses half a pixel": {
    file: `${CORE}/shrink.ts`,
    bends: [
      [
        "const start = to * scale;",
        "const start = Math.max(0, to * scale - 0.5);",
      ],
    ],
  },
  "the drawing out loses half a pixel": {
    file: `${CORE}/shrink.ts`,
    bends: [["to + 1 - (from + 1) * grown", "to + 0.5 - (from + 0.5) * grown"]],
  },
  "the clip comes before the mean": {
    file: `${CORE}/verifier.ts`,
    bends: [
      [
        "const ratio = slope * reading.score + height;",
        "const ratio = Math.min(1.5, Math.max(-1.5, slope * reading.score + height));",
      ],
    ],
  },
  "the square of 0.3 lies elsewhere": {
    file: `${CORE}/verifier.ts`,
    bends: [["(point[0] - x) / w - SIDE / 2", "(point[0] - x) / w"]],
  },
  "the crop is not cut at the picture's edge": {
    file: `${CORE}/light.ts`,
    bends: [
      ["Math.min(width, Math.ceil(x + w))", "Math.ceil(x + w)"],
      ["Math.max(0, Math.floor(x))", "Math.floor(x)"],
    ],
  },
  "a part smaller than the map goes the other way": {
    file: `${CORE}/shrink.ts`,
    bends: [
      [
        "width >= side && height >= side ? areaTaps : drawnOutTaps",
        "areaTaps.length > 0 ? areaTaps : drawnOutTaps",
      ],
    ],
  },
  "two entries of the colours are not OpenCV's": {
    file: `${CORE}/lab.ts`,
    bends: [["49: 9454, 628: 22126", "49: 9455, 628: 22125"]],
  },
  "another limit for what is not a known part": {
    file: `${CORE}/verifier.ts`,
    bends: [["reading.middle > limit", "reading.middle > 1.1 * limit"]],
  },
  "an exact half is rounded up": {
    file: `${CORE}/verifier.ts`,
    bends: [["(rest === 0.5 && below % 2 === 1)", "rest === 0.5"]],
  },
  "a number that is not finite is handed on": {
    file: `${CORE}/verifier.ts`,
    bends: [
      [
        "!Number.isFinite(ratio) || !Number.isFinite(reading.middle)",
        "ratio === null",
      ],
    ],
  },
  "a box that is not finite is read": {
    file: `${CORE}/verifier.ts`,
    bends: [["box.every(Number.isFinite) ?", "box.length > 0 ?"]],
  },
  "an empty box is read": {
    file: `${CORE}/light.ts`,
    bends: [["w > 0 && h > 0 && region.width > 0", "region.width > 0"]],
  },
  "the statistics of another category are taken": {
    file: `${CORE}/verifier.ts`,
    bends: [["category !== asked", "category === null"]],
  },
} as const satisfies Readonly<Record<string, Fault>>;

export const bent = (text: string, { file, bends }: Fault) =>
  bends.reduce((now, [from, to]) => {
    if (now.split(from).length !== 2) {
      throw new Error(`${file} does not hold once: ${from}`);
    }
    return now.replace(from, () => to);
  }, text);
