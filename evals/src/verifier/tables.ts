import { readJson } from "../sequences/system.ts";
import type { Table } from "../tracker/against.ts";

export const POINTERS = "evals/results/verifier/light-pointers.json";
export const CHOSEN_POINTER = "data/light-pointer.json";
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"] as const;

type Pointers = Readonly<
  Record<
    "every" | "middle",
    Readonly<
      Record<
        string,
        {
          readonly hits: string;
          readonly within: readonly (number | null)[];
        }
      >
    >
  >
> & { readonly pictures: readonly string[] };

export const pointerTable = (read = readJson<Pointers>(POINTERS)): Table => {
  const hitsOf = (way: "every" | "middle", name: string, category: string) =>
    read.pictures.filter(
      (picture, i) =>
        picture.startsWith(`${category}/`) && read[way][name]?.hits[i] === "1",
    ).length;
  const within = (name: string, category: string) => {
    const own = read.pictures.flatMap((picture, i) => {
      const value = read.every[name]?.within[i] ?? null;
      return picture.startsWith(`${category}/`) && value !== null
        ? [value]
        : [];
    });
    return (own.reduce((sum, one) => sum + one, 0) / own.length).toFixed(3);
  };
  return [
    [
      "Hits of 50 on calibration, clean: on every look at 173 ms / on one middle frame",
      ...CATEGORIES,
      "Within the photograph, candle / capsules",
    ],
    ...Object.keys(read.every).map((name) => [
      name,
      ...CATEGORIES.map(
        (category) =>
          `${hitsOf("every", name, category)} / ${hitsOf("middle", name, category)}`,
      ),
      `${within(name, "candle")} / ${within(name, "capsules")}`,
    ]),
  ];
};
