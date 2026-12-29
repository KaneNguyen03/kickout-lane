import {
  CONDITIONS,
  conditionName,
  type Box,
  type Condition,
} from "@kickout-lane/core";
import { sha256 } from "./system.ts";

export const BASE = "kickout-lane-sequences-1";
export const SUBSET_SEED = "kickout-lane-subset-1";
export const SUBSET_SIZE = 10;
export const SIDE = 1024;

export type SetName = "test" | "calibration";

export type Entry = {
  readonly set: SetName;
  readonly id: string;
  readonly category: string;
  readonly label: string;
  readonly file: string;
  readonly key: string;
  readonly pair: string;
  readonly width: number;
  readonly height: number;
  readonly parts: readonly Box[];
  readonly touching: readonly boolean[];
  readonly defective: readonly boolean[];
  readonly defects: readonly Box[];
};

type PackItem = {
  id: string;
  category: string;
  label: string;
  file: string;
  source_sha256: string;
  size: [number, number];
  parts: { box: [number, number, number, number]; touching: boolean }[];
  defects: { box: [number, number, number, number]; parts: number[] }[];
};

type ManifestImage = {
  id: string;
  image: string;
  category: string;
  label: string;
  split: string;
  sha256: string;
  width: number;
  height: number;
  parts: { box: [number, number, number, number]; touching: boolean }[];
  defects: { box: [number, number, number, number]; parts: number[] }[];
  partner?: string | null;
  group?: number | null;
};

export const pairKeys = (images: readonly ManifestImage[]) => {
  const byId = new Map(images.map((image) => [image.id, image]));
  const groups = new Map<number, string[]>();
  for (const image of images) {
    if (image.group !== null && image.group !== undefined) {
      groups.set(image.group, [...(groups.get(image.group) ?? []), image.id]);
    }
  }
  const pair = new Map(images.map((image) => [image.id, image.sha256]));
  for (const image of images) {
    const partner = image.partner ? byId.get(image.partner) : undefined;
    if (image.label !== "anomaly" || !partner) {
      continue;
    }
    const members =
      partner.group !== null && partner.group !== undefined
        ? (groups.get(partner.group) ?? [partner.id])
        : [partner.id];
    for (const id of members) {
      pair.set(id, image.sha256);
    }
  }
  return pair;
};

const defectiveParts = ({
  parts,
  defects,
}: Pick<PackItem, "parts" | "defects">) =>
  parts.map((_, i) => defects.some((defect) => defect.parts.includes(i)));

export const targetSize = (width: number, height: number): [number, number] => {
  const longest = Math.max(width, height);
  if (longest <= SIDE) {
    return [width, height];
  }
  return [
    Math.floor((width * SIDE + Math.floor(longest / 2)) / longest),
    Math.floor((height * SIDE + Math.floor(longest / 2)) / longest),
  ];
};

export const scaledBox = (
  box: readonly [number, number, number, number],
  source: readonly [number, number],
  size: readonly [number, number],
): Box => {
  const [x, y, w, h] = box;
  const left = Math.floor((x * size[0]) / source[0]);
  const top = Math.floor((y * size[1]) / source[1]);
  const right = Math.ceil(((x + w) * size[0]) / source[0]);
  const bottom = Math.ceil(((y + h) * size[1]) / source[1]);
  return [left, top, right - left, bottom - top];
};

export const testEntries = (
  pack: readonly PackItem[],
  images: readonly ManifestImage[],
): Entry[] => {
  const pairs = pairKeys(images);
  return pack.map((item) => ({
    set: "test",
    id: item.id,
    category: item.category,
    label: item.label,
    file: `data/pack/${item.file}`,
    key: item.source_sha256,
    pair: pairs.get(item.id) ?? item.source_sha256,
    width: item.size[0],
    height: item.size[1],
    parts: item.parts.map((part) => part.box),
    touching: item.parts.map((part) => part.touching),
    defective: defectiveParts(item),
    defects: item.defects.map((defect) => defect.box),
  }));
};

export const calibrationFile = (image: ManifestImage) => {
  const stem = (image.image.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
  return `data/extracted/calibration/${image.category}/${image.label}-${stem}.jpg`;
};

export const calibrationEntries = (
  images: readonly ManifestImage[],
): Entry[] => {
  const pairs = pairKeys(images);
  return images
    .filter((image) => image.split === "calibration")
    .map((image) => {
      const source = [image.width, image.height] as const;
      const size = targetSize(image.width, image.height);
      return {
        set: "calibration",
        id: image.id,
        category: image.category,
        label: image.label,
        file: calibrationFile(image),
        key: image.sha256,
        pair: pairs.get(image.id) ?? image.sha256,
        width: size[0],
        height: size[1],
        parts: image.parts.map((part) => scaledBox(part.box, source, size)),
        touching: image.parts.map((part) => part.touching),
        defective: defectiveParts(image),
        defects: image.defects.map((defect) =>
          scaledBox(defect.box, source, size),
        ),
      };
    });
};

export const pathSeed = (entry: Entry) =>
  `${BASE}/${entry.set}/path/${entry.pair}`;

export const sequenceSeed = (entry: Entry, condition: Condition) =>
  `${BASE}/${entry.set}/${conditionName(condition)}/${entry.key}`;

export const shapeSeed = (entry: Entry, condition: Condition) =>
  `${BASE}/${entry.set}/${condition.kind}/${entry.pair}`;

export const sequenceId = (entry: Entry, condition: Condition) =>
  `${entry.set}/${entry.id}/${conditionName(condition)}`;

export const subsetOf = (entries: readonly Entry[], size = SUBSET_SIZE) => {
  const chosen: string[] = [];
  const groups = new Map<string, Entry[]>();
  for (const entry of entries.filter((item) => item.set === "test")) {
    const name = `${entry.category}/${entry.label}`;
    groups.set(name, [...(groups.get(name) ?? []), entry]);
  }
  for (const name of [...groups.keys()].sort()) {
    const ordered = [...(groups.get(name) ?? [])]
      .map((entry) => ({ entry, order: sha256(`${SUBSET_SEED}:${entry.id}`) }))
      .sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : 0));
    chosen.push(...ordered.slice(0, size).map(({ entry }) => entry.id));
  }
  return chosen;
};

export const everySequence = (entries: readonly Entry[]) =>
  entries.flatMap((entry) =>
    CONDITIONS.map((condition) => ({ entry, condition })),
  );
