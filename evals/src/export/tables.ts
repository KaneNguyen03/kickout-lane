import { files, readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";
import { LIGHT, pathOf, type Category } from "./files.ts";
import { NAMES, type Report } from "./report.ts";

export const KEPT = "evals/results/export";
const SAID: Readonly<Record<Category, string>> = {
  candle: "candles",
  cashew: "cashews",
  pcb1: "boards",
};
type Timed = {
  readonly category: Category;
  readonly processor: string;
  readonly crops: number;
  readonly median: number;
  readonly p95: number;
};
type Compressing = {
  readonly brotliCompressSync: (data: Uint8Array) => Uint8Array;
};

const ZLIB: string = "node:zlib";
const { brotliCompressSync }: Compressing = await import(ZLIB);

export const readReport = () => readJson<Report>(`${KEPT}/light.json`);
export const readTimes = () => readJson<readonly Timed[]>(`${KEPT}/time.json`);

const many = (count: number) => count.toLocaleString("en");

export const rowTable = (): Table => {
  const { rows } = readReport();
  return [
    [
      "Crops of calibration",
      "category",
      "crops",
      "cells and distances with another bit",
      "farthest score",
      '"not a known part"',
      "the machine's words",
      "its looks",
      "words that change",
    ],
    ...NAMES.flatMap((name) =>
      rows
        .filter((row) => row.name === name)
        .map((row) => [
          name,
          SAID[row.category],
          many(row.crops),
          many(row.otherBits),
          row.most.score.toFixed(4),
          many(row.strange),
          row.numbers > 0 ? many(row.numbers) : "–",
          row.numbers > 0 ? many(row.looks) : "–",
          row.numbers > 0 ? many(row.changed.length) : "–",
        ]),
    ),
  ];
};

const kilobytes = (bytes: number) => (bytes / 1000).toFixed(0);

export const sizeTable = (): Table => [
  ["File", "raw, KB", "Brotli, KB"],
  ...LIGHT.map((category) => {
    const data = files.readFileSync(pathOf(category));
    return [
      `\`${pathOf(category)}\``,
      kilobytes(data.length),
      kilobytes(brotliCompressSync(data).length),
    ];
  }),
];

export const timeTable = (): Table => [
  ["One crop, in Node", ...readTimes().map(({ category }) => SAID[category])],
  ["median, ms", ...readTimes().map(({ median }) => median.toFixed(1))],
  ["p95, ms", ...readTimes().map(({ p95 }) => p95.toFixed(1))],
];

export const everyTable = (): readonly Table[] => [
  rowTable(),
  sizeTable(),
  timeTable(),
];
