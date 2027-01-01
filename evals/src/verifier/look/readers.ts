import { readJson } from "../../sequences/system.ts";
import { LEARNED, type Learned } from "../learned.ts";
import { runOf, type Run } from "../runs.ts";

export const NETWORKS: Readonly<Record<string, string>> = {
  candle: "c14-box ynn",
  capsules: "c14-square nyn",
  cashew: "p28-box nyn",
  pcb1: "p28-square nyn",
};
export const networkFile = (category: string) =>
  `data/network-${category}.json`;

const readBy = (name: string): Run => ({ what: name, folds: [], all: name });

export type Readers = {
  readonly runs: Run;
  readonly other: Run;
  readonly light: Run;
  readonly network: Run;
};

export const readersOf = (category: string): Readers => {
  const [setting] = (NETWORKS[category] ?? "").split(" ");
  if (!setting) {
    throw new Error(`no network is frozen for ${category}`);
  }
  const [light, network] = [readBy("light"), readBy(`network ${setting}`)];
  return runOf(category).what === "light"
    ? { runs: light, other: network, light, network }
    : { runs: network, other: light, light, network };
};

export const shapeOf = ({ all }: Run) =>
  all === "light" ? "plain" : (all.split("-")[1] ?? "");

export const frozenRatio = (category: string): Learned => {
  const own = readJson<Readonly<Record<string, Learned>>>(LEARNED)[category];
  if (!own) {
    throw new Error(`no ratio is frozen for ${category}`);
  }
  return { folds: [], all: own.all };
};
