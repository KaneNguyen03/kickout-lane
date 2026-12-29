import {
  LEVELS,
  blank,
  frameAt,
  prepare,
  poseAt,
  place,
  photoScale,
  streamOf,
  type Condition,
  type Kind,
  type Rgb,
} from "@kickout-lane/core";
import type { Entry } from "./catalogue.ts";
import { boxesOf, planFor } from "./make.ts";

export const STILL_TILE = 256;
export const STRIP_TILE = 128;
export const STRIP_FRAMES = 6;
const GAP = 6;
const STRIP_KINDS: readonly Kind[] = ["drops", "shake"];

const crop = (image: Rgb, cx: number, cy: number, size: number): Rgb => {
  const out = blank(size, size);
  out.data.fill(24);
  const left = Math.round(cx - size / 2);
  const top = Math.round(cy - size / 2);
  for (let y = 0; y < size; y += 1) {
    const sy = top + y;
    if (sy < 0 || sy >= image.height) {
      continue;
    }
    for (let x = 0; x < size; x += 1) {
      const sx = left + x;
      if (sx < 0 || sx >= image.width) {
        continue;
      }
      const from = (sy * image.width + sx) * 3;
      const to = (y * size + x) * 3;
      out.data[to] = image.data[from] ?? 0;
      out.data[to + 1] = image.data[from + 1] ?? 0;
      out.data[to + 2] = image.data[from + 2] ?? 0;
    }
  }
  return out;
};

const paste = (canvas: Rgb, tile: Rgb, left: number, top: number) => {
  for (let y = 0; y < tile.height; y += 1) {
    const row = (top + y) * canvas.width;
    canvas.data.set(
      tile.data.subarray(y * tile.width * 3, (y + 1) * tile.width * 3),
      (row + left) * 3,
    );
  }
};

const corners = (tile: Rgb, box: readonly [number, number, number, number]) => {
  const [x, y, w, h] = box;
  const arm = 8;
  const put = (px: number, py: number) => {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= tile.width || iy >= tile.height) {
      return;
    }
    const at = (iy * tile.width + ix) * 3;
    tile.data[at] = 255;
    tile.data[at + 1] = 220;
    tile.data[at + 2] = 0;
  };
  const left = x - 6;
  const top = y - 6;
  const right = x + w + 6;
  const bottom = y + h + 6;
  for (let i = 0; i < arm; i += 1) {
    put(left + i, top);
    put(left, top + i);
    put(right - i, top);
    put(right, top + i);
    put(left + i, bottom);
    put(left, bottom - i);
    put(right - i, bottom);
    put(right, bottom - i);
  }
};

export type SheetKey = {
  readonly kind: Kind;
  readonly rows: readonly {
    readonly photo: string;
    readonly letters: Readonly<Record<string, string>>;
  }[];
};

const LETTERS = ["A", "B", "C", "D"] as const;

const conditionsFor = (kind: Kind): readonly Condition[] => [
  { kind: "clean" },
  ...LEVELS.map((level) => ({ kind, level })),
];

const conditionLabel = (condition: Condition) =>
  condition.kind === "clean" ? "clean" : condition.level;

const defectCentre = (entry: Entry, condition: Condition, t: number) => {
  const plan = planFor(entry, condition);
  const pose = poseAt(plan.path, entry, t);
  const scale = photoScale(entry.height, plan.path);
  const scaledSize = {
    width: Math.max(1, Math.round(entry.width * scale)),
    height: Math.max(1, Math.round(entry.height * scale)),
  };
  const defect = entry.defects[0] ?? entry.parts[0] ?? [0, 0, 1, 1];
  const placed = place(defect, scale, scaledSize, pose);
  return {
    cx: placed.box[0] + placed.box[2] / 2,
    cy: placed.box[1] + placed.box[3] / 2,
    box: placed.box,
  };
};

const tileFor = (
  entry: Entry,
  photo: Rgb,
  condition: Condition,
  t: number,
  size: number,
  anchor: { cx: number; cy: number; box: readonly number[] },
) => {
  const plan = planFor(entry, condition);
  const frame = frameAt(plan, prepare(photo, plan), boxesOf(entry), t);
  if (!frame.image) {
    const empty = blank(size, size);
    empty.data.fill(12);
    return empty;
  }
  const tile = crop(frame.image, anchor.cx, anchor.cy, size);
  const [bx = 0, by = 0, bw = 0, bh = 0] = anchor.box;
  corners(tile, [
    bx - (anchor.cx - size / 2),
    by - (anchor.cy - size / 2),
    bw,
    bh,
  ]);
  return tile;
};

export const sheetFor = (
  kind: Kind,
  rows: readonly { readonly entry: Entry; readonly photo: Rgb }[],
  blind: boolean,
): { image: Rgb; key: SheetKey } => {
  const strip = STRIP_KINDS.includes(kind);
  const tile = strip ? STRIP_TILE : STILL_TILE;
  const cellWidth = strip ? STRIP_FRAMES * tile + (STRIP_FRAMES - 1) * 2 : tile;
  const width = 4 * cellWidth + 5 * GAP;
  const height = rows.length * tile + (rows.length + 1) * GAP;
  const canvas = blank(width, height);
  canvas.data.fill(255);
  const keyRows: { photo: string; letters: Record<string, string> }[] = [];
  rows.forEach(({ entry, photo }, rowIndex) => {
    const conditions = conditionsFor(kind);
    const order = conditions.map((_, index) => index);
    if (blind) {
      const random = streamOf("kickout-lane-sheets-1", kind, entry.id);
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = random.integer(i + 1);
        const swap = order[i] ?? 0;
        order[i] = order[j] ?? 0;
        order[j] = swap;
      }
    }
    const letters: Record<string, string> = {};
    const plan = planFor(entry, { kind: "clean" });
    const middle = Math.floor(plan.path.frames / 2);
    order.forEach((conditionIndex, column) => {
      const condition = conditions[conditionIndex] ?? { kind: "clean" };
      letters[LETTERS[column] ?? "?"] = conditionLabel(condition);
      const left = GAP + column * (cellWidth + GAP);
      const top = GAP + rowIndex * (tile + GAP);
      if (!strip) {
        const anchor = defectCentre(entry, condition, middle);
        paste(
          canvas,
          tileFor(entry, photo, condition, middle, tile, anchor),
          left,
          top,
        );
        return;
      }
      for (let k = 0; k < STRIP_FRAMES; k += 1) {
        const t = middle + k;
        const still = defectCentre(entry, { kind: "clean" }, t);
        paste(
          canvas,
          tileFor(entry, photo, condition, t, tile, still),
          left + k * (tile + 2),
          top,
        );
      }
    });
    keyRows.push({ photo: entry.id, letters });
  });
  return { image: canvas, key: { kind, rows: keyRows } };
};
