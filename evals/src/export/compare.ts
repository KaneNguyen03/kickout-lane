import {
  LIGHT_NUMBERS,
  STRANGE,
  heatOf,
  lightOf,
  readingFrom,
  type LightVerifier,
  type Look as Said,
  type Rgb,
} from "@kickout-lane/core";
import type { Look } from "../verifier/hits.ts";
import { toldOf, type Learned, type Told } from "../verifier/learned.ts";
import { CELLS } from "./files.ts";
import type { Own } from "./rows.ts";

export const BOUNDS = {
  cells: 0.0002,
  distances: 0.001,
  score: 0.001,
  middle: 0.001,
  ratio: 0.0002,
} as const;
export type Held = keyof typeof BOUNDS;
const HELD = Object.keys(BOUNDS) as readonly Held[];

export type Tally = {
  readonly crops: number;
  readonly otherBits: number;
  readonly most: Readonly<Record<Held, number>>;
  readonly over: Readonly<Record<Held, number>>;
  readonly otherCrop: number;
  readonly otherTurn: number;
  readonly otherPoint: number;
  readonly otherLook: number;
  readonly strange: number;
  readonly turned: number;
  readonly noLook: number;
};

const each = (read: (name: Held) => number) =>
  Object.fromEntries(HELD.map((name) => [name, read(name)])) as Record<
    Held,
    number
  >;
export const NOTHING: Tally = {
  crops: 0,
  otherBits: 0,
  most: each(() => 0),
  over: each(() => 0),
  otherCrop: 0,
  otherTurn: 0,
  otherPoint: 0,
  otherLook: 0,
  strange: 0,
  turned: 0,
  noLook: 0,
};

export const together = (tallies: readonly Tally[]): Tally =>
  tallies.reduce(
    (all, one) => ({
      crops: all.crops + one.crops,
      otherBits: all.otherBits + one.otherBits,
      most: each((name) => Math.max(all.most[name], one.most[name])),
      over: each((name) => all.over[name] + one.over[name]),
      otherCrop: all.otherCrop + one.otherCrop,
      otherTurn: all.otherTurn + one.otherTurn,
      otherPoint: all.otherPoint + one.otherPoint,
      otherLook: all.otherLook + one.otherLook,
      strange: all.strange + one.strange,
      turned: all.turned + one.turned,
      noLook: all.noLook + one.noLook,
    }),
    NOTHING,
  );

export const isGreen = ({
  over,
  otherCrop,
  otherTurn,
  otherPoint,
  otherLook,
  noLook,
}: Tally) =>
  [
    ...Object.values(over),
    otherCrop,
    otherTurn,
    otherPoint,
    otherLook,
    noLook,
  ].every((count) => count === 0);

const farthest = (a: Float32Array, b: Float32Array) =>
  a.reduce((most, value, i) => {
    const away = Math.abs(value - (b[i] ?? NaN));
    return away <= most ? most : Number.isNaN(away) ? Infinity : away;
  }, 0);
const otherBits = (a: Float32Array, b: Float32Array) =>
  a.reduce((count, value, i) => count + (Object.is(value, b[i]) ? 0 : 1), 0);

export type Reference = {
  readonly look: Look;
  readonly cells: Float32Array;
  readonly heat: Float32Array;
};

const LIGHT = { what: "light", folds: [], all: "light" };

const isSame = (a: number, b: number | undefined) =>
  Math.abs(a - (b ?? NaN)) <= 1e-9 * Math.max(1, Math.abs(a));
const isSameLook = (python: Said, typescript: Said) =>
  python === STRANGE || typescript === STRANGE
    ? python === typescript
    : Math.abs(python.ratio - typescript.ratio) <= BOUNDS.ratio &&
      python.defectInPart !== null &&
      python.defectInPart.every((side, k) =>
        isSame(side, typescript.defectInPart?.[k]),
      );

export const pythonsAnswer = (look: Look, own: Own, learned: Learned): Told =>
  toldOf(look, own.box, LIGHT, learned);

export const besideOne = (
  crop: Rgb,
  { look, cells, heat }: Reference,
  own: Own,
  verifier: LightVerifier,
  learned: Learned,
): Tally => {
  const mine = lightOf(crop);
  const mineHeat = heatOf(verifier.good, mine);
  const reading = readingFrom(mineHeat);
  const { answer } = own;
  const found = look.found["light"] ?? [-1, NaN, NaN];
  const told = pythonsAnswer(look, own, learned);
  const most = {
    cells: farthest(cells, mine),
    distances: farthest(heat, mineHeat),
    score: Math.abs(found[1] - reading.score),
    middle: Math.abs((found[2] ?? NaN) - reading.middle),
    ratio: Math.abs(told.ratio - (answer?.ratio ?? NaN)),
  };
  const isStrange = told.said === STRANGE;
  return {
    crops: 1,
    otherBits: otherBits(cells, mine) + otherBits(heat, mineHeat),
    most,
    over: each((name) => (most[name] <= BOUNDS[name] ? 0 : 1)),
    otherCrop: own.sameCrop ? 0 : 1,
    otherTurn: own.sameTurn ? 0 : 1,
    otherPoint:
      answer &&
      found[0] === reading.cell &&
      answer.cell === reading.cell &&
      isSame(told.point[0], answer.point[0]) &&
      isSame(told.point[1], answer.point[1])
        ? 0
        : 1,
    otherLook: answer && isSameLook(told.said, answer.look) ? 0 : 1,
    strange: isStrange ? 1 : 0,
    turned: look.turned ? 1 : 0,
    noLook: answer ? 0 : 1,
  };
};

export const NUMBERS_A_CROP = CELLS * (LIGHT_NUMBERS + 1);
