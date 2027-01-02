import {
  STRANGE,
  heatOf,
  lightOf,
  lookByLight,
  readingFrom,
  type Box,
  type Verified,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { frozenRatio } from "../verifier/look/readers.ts";
import { besideOne, isGreen, type Reference, type Tally } from "./compare.ts";
import { drawnPicture } from "./drawn.ts";
import { verifierOf } from "./files.ts";
import type { Own } from "./rows.ts";

const NO_LIMIT = 1e9;
const crop = drawnPicture({ width: 115, height: 80, seed: 24 });
const box: Box = [0, 0, crop.width, crop.height];
const verifier = { ...verifierOf("candle"), limit: NO_LIMIT };
const learned = {
  folds: [],
  all: { ...frozenRatio("candle").all, limit: NO_LIMIT },
};
const cells = lightOf(crop);
const heat = heatOf(verifier.good, cells);
const { cell, score, middle } = readingFrom(heat);
const reference: Reference = {
  cells,
  heat,
  look: {
    picture: "drawn",
    category: "candle",
    condition: "clean",
    frame: 0,
    at: 0,
    of: [0],
    fold: null,
    shape: "plain",
    region: box,
    size: null,
    turned: false,
    turn: 0,
    found: { light: [cell, score, middle] },
  },
};
const found = lookByLight(crop, box, verifier);
if (!found || found.look === STRANGE) {
  throw new Error("the drawn crop is looked at, and has a place");
}
const { look } = found;
const answer: Verified = found;
const own: Own = {
  picture: "drawn",
  frame: 0,
  at: 0,
  box,
  sameCrop: true,
  sameTurn: true,
  answer,
};
const beside = (bent: Partial<Own> = {}, of: Partial<Reference> = {}) =>
  besideOne(
    crop,
    { ...reference, ...of },
    { ...own, ...bent },
    verifier,
    learned,
  );
const bentBy = (values: Float32Array, by: number) =>
  values.map((value, i) => (i === 7 ? value + by : value));

describe("one crop, read twice", () => {
  it("is green when both give the same", () => {
    const tally = beside();
    expect(isGreen(tally)).toBe(true);
    expect(tally).toMatchObject({ crops: 1, otherBits: 0, strange: 0 });
  });

  it("is red for each thing that the machine or the screen takes from it", () => {
    const [x = 0, ...rest] = look.defectInPart ?? [];
    const moved = [x + 0.15, ...rest] as unknown as Box;
    const cases: readonly (readonly [keyof Tally, Tally])[] = [
      [
        "otherLook",
        beside({
          answer: { ...answer, look: { ...look, defectInPart: moved } },
        }),
      ],
      ["otherLook", beside({ answer: { ...answer, look: STRANGE } })],
      ["otherPoint", beside({ answer: { ...answer, point: [1, 1] } })],
      ["otherCrop", beside({ sameCrop: false })],
      ["otherTurn", beside({ sameTurn: false })],
      ["noLook", beside({ answer: null })],
    ];
    for (const [name, tally] of cases) {
      expect(tally[name], name).toBe(1);
      expect(isGreen(tally), name).toBe(false);
    }
  });

  it("is red beyond a bound, and only counts the bits within it", () => {
    const within = beside({}, { cells: bentBy(cells, 0.0001) });
    expect(within.otherBits).toBe(1);
    expect(isGreen(within)).toBe(true);
    expect(beside({}, { cells: bentBy(cells, 0.001) }).over.cells).toBe(1);
    expect(beside({}, { cells: bentBy(cells, NaN) }).over.cells).toBe(1);
    expect(beside({}, { heat: bentBy(heat, 0.01) }).over.distances).toBe(1);
    const ratio = answer.ratio + 0.001;
    expect(beside({ answer: { ...answer, ratio } }).over.ratio).toBe(1);
  });
});
