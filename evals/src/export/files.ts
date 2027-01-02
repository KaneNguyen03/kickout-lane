import {
  LIGHT_CELLS,
  LIGHT_NUMBERS,
  lightVerifier,
  type LightFile,
} from "@kickout-lane/core";
import { files, readJson } from "../sequences/system.ts";
import { LEARNED, type Fitted } from "../verifier/learned.ts";

export const LIGHT = ["candle", "cashew", "pcb1"] as const;
export type Category = (typeof LIGHT)[number];
const FROZEN = "data/light-pointer.json";

type Pointer = {
  readonly smooth: boolean;
  readonly mean: readonly number[];
  readonly whitening: readonly number[];
};

export const pathOf = (category: Category) =>
  `data/browser/light-${category}.json`;

export const cutFor = (category: Category): LightFile => {
  const pointer = readJson<Readonly<Record<string, Pointer>>>(FROZEN)[category];
  const fitted =
    readJson<Readonly<Record<string, { readonly all: Fitted }>>>(LEARNED)[
      category
    ]?.all;
  if (!pointer || !fitted || pointer.smooth) {
    throw new Error(`${FROZEN} has no light for ${category} that is read bare`);
  }
  const numbers = LIGHT_NUMBERS;
  const placed = pointer.whitening.map((value, i) => ({
    value,
    row: Math.floor(i / numbers) % numbers,
    column: i % numbers,
  }));
  const isAlone = placed.every(
    ({ value, row, column }) => row === column || value === 0,
  );
  if (placed.some(({ value, row, column }) => column > row && value !== 0)) {
    throw new Error(`the matrix of ${category} is no lower half`);
  }
  const { slope, height, limit } = fitted;
  return {
    category,
    slope,
    height,
    limit,
    mean: pointer.mean,
    whitening: placed
      .filter(({ row, column }) => (isAlone ? row === column : column <= row))
      .map(({ value }) => value),
  };
};

export const textOf = (file: LightFile) => `${JSON.stringify(file)}\n`;

export const verifierOf = (category: Category) =>
  lightVerifier(readJson<LightFile>(pathOf(category)), category);

export const writeFiles = () => {
  files.mkdirSync("data/browser", { recursive: true });
  for (const category of LIGHT) {
    files.writeFileSync(pathOf(category), textOf(cutFor(category)));
  }
};

export const CELLS = LIGHT_CELLS ** 2;
