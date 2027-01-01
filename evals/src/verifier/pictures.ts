import {
  conditionName,
  liesInside,
  planForCondition,
  planPose,
  place,
  scaledSize,
  type Box,
  type Condition,
  type Plan,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { targetSize, scaledBox } from "../sequences/catalogue.ts";
import { planFor } from "../sequences/make.ts";
import { readJson, sha256 } from "../sequences/system.ts";

export const FIT_SEED = "kickout-lane-fit-1";
export const HELD_OUT = 5;
const LOOKS_A_PICTURE = [1 / 4, 1 / 2, 3 / 4] as const;

export type Picture = {
  readonly id: string;
  readonly category: string;
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly parts: readonly Box[];
  readonly pinsUp: boolean;
  readonly heldOut: boolean;
};

type Listed = {
  readonly id: string;
  readonly image: string;
  readonly category: string;
  readonly split: string;
  readonly sha256: string;
  readonly width: number;
  readonly height: number;
  readonly turned: boolean | null;
  readonly group: number | null;
  readonly parts: readonly { readonly box: Box }[];
};

const listed = () =>
  readJson<{ images: readonly Listed[] }>("data/manifest.json").images;

export const pinsUpOf = () =>
  new Map(listed().map(({ id, turned }) => [id, turned === true]));

const isHeldOut = ({ id, group }: Listed) =>
  parseInt(
    sha256(`${FIT_SEED}/held-out/${group === null ? id : group}`).slice(0, 8),
    16,
  ) %
    HELD_OUT ===
  0;

export const fitPictures = (): readonly Picture[] =>
  listed()
    .filter(({ split }) => split === "fit")
    .map((image) => {
      const source = [image.width, image.height] as const;
      const size = targetSize(image.width, image.height);
      const stem = (image.image.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
      return {
        id: image.id,
        category: image.category,
        file: `data/extracted/fit/${image.category}/normal-${stem}.jpg`,
        width: size[0],
        height: size[1],
        parts: image.parts.map(({ box }) => scaledBox(box, source, size)),
        pinsUp: image.turned === true,
        heldOut: isHeldOut(image),
      };
    });

export const fitPlan = (
  picture: Pick<Picture, "id" | "width" | "height">,
  condition: Condition,
): Plan =>
  planForCondition(
    `${FIT_SEED}/path/${picture.id}`,
    `${FIT_SEED}/${conditionName(condition)}/${picture.id}`,
    picture,
    condition,
  );

export const framesToFit = (
  plan: Plan,
  parts: readonly Box[],
): readonly number[] => {
  const scaled = scaledSize(plan.photo, plan.path);
  const shown = Array.from({ length: plan.path.frames }, (_, frame) => ({
    frame,
    whole: plan.dropped[frame]
      ? 0
      : parts.filter((box) =>
          liesInside(place(box, plan.photo, scaled, planPose(plan, frame)).box),
        ).length,
  }));
  const most = Math.max(...shown.map(({ whole }) => whole));
  const best = shown.filter(({ whole }) => whole === most);
  return most === 0
    ? []
    : [
        ...new Set(
          LOOKS_A_PICTURE.map(
            (share) => best[Math.floor(share * best.length)]?.frame ?? 0,
          ),
        ),
      ];
};

export const jobPlan = ({ entry, condition }: Job) => planFor(entry, condition);
