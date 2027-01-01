import type { Box } from "@kickout-lane/core";
import { truthOf } from "../../evidence/scorers.ts";
import { mean } from "../../harness/statistics.ts";
import type { Entry } from "../../sequences/catalogue.ts";
import { CLEAN } from "../answered.ts";
import type { Look } from "../hits.ts";
import {
  WITH_ITSELF,
  aurocOf,
  isStrange,
  readOf,
  rightOfTheSure,
  type Learned,
} from "../learned.ts";
import { ratioOf, type Sample } from "../ratio.ts";
import type { Run } from "../runs.ts";

const RARE_FROM = 462;

export type Known = ReadonlyMap<
  string,
  {
    readonly label: Entry["label"];
    readonly defective: readonly boolean[];
    readonly manifests: readonly boolean[];
    readonly defectInPart: readonly (Box | null)[];
  }
>;

export const knownOf = (entries: readonly Entry[]): Known =>
  new Map(
    entries.map((entry) => {
      const { defective, defectInPart } = truthOf({ entry, condition: CLEAN });
      return [
        entry.id,
        {
          label: entry.label,
          defective,
          manifests: entry.defective,
          defectInPart,
        },
      ];
    }),
  );

const single = (looks: readonly Look[]) =>
  looks.filter(({ of }) => of.length === 1);

export const sureIn = (
  category: string,
  looks: readonly Look[],
  known: Known,
  run: Run,
  learned: Learned,
) =>
  rightOfTheSure(
    single(looks).flatMap((look): (Sample & { readonly ratio: number })[] => {
      const truth = known.get(look.picture);
      if (truth?.label !== "anomaly") {
        return [];
      }
      const {
        found: [, value, , beside],
        by,
      } = readOf(look, run, learned);
      const isBad = truth.manifests[look.of[0] ?? -1] === true;
      const told = (bad: boolean, score: number) => ({
        picture: look.picture,
        condition: look.condition,
        isBad: bad,
        score,
        ratio: ratioOf(by, score),
      });
      if (!WITH_ITSELF.includes(category)) {
        return [told(isBad, value)];
      }
      return isBad && typeof beside === "number"
        ? [told(true, value), told(false, beside)]
        : [];
    }),
  );

export const strangeIn = (
  looks: readonly Look[],
  known: Known,
  run: Run,
  learned: Learned,
) => {
  const isBad = ({ picture, of }: Look) =>
    known.get(picture)?.defective[of[0] ?? -1] === true;
  const counted = (own: readonly Look[]) =>
    [
      own.filter((look) => {
        const { found, by } = readOf(look, run, learned);
        return isStrange(found, by);
      }).length,
      own.length,
    ] as const;
  return {
    good: counted(single(looks).filter((look) => !isBad(look))),
    defective: counted(single(looks).filter(isBad)),
  };
};

export const withoutADefect = (
  category: string,
  clean: readonly Look[],
  known: Known,
  run: Run,
  learned: Learned,
) => {
  const parts = new Map<
    string,
    { look: Look; values: number[]; besides: number[] }
  >();
  for (const look of single(clean)) {
    const key = `${look.picture}, ${look.of[0] ?? -1}`;
    const own = parts.get(key) ?? { look, values: [], besides: [] };
    parts.set(key, own);
    const [, value, , beside] = readOf(look, run, learned).found;
    own.values.push(value);
    if (typeof beside === "number") {
      own.besides.push(beside);
    }
  }
  const all = [...parts.values()].map(({ look, values, besides }) => ({
    bad: known.get(look.picture)?.defective[look.of[0] ?? -1] === true,
    anomalous: known.get(look.picture)?.label === "anomaly",
    isRare: Number(look.picture.split("/").pop()) > RARE_FROM,
    value: mean(values),
    beside: mean(besides),
  }));
  const normal = all.filter(({ bad, anomalous }) => !bad && !anomalous);
  const ranked = (
    over: typeof all,
    under: typeof all,
    by: "value" | "beside",
  ) => {
    const [a, b] = [over, under].map((side) =>
      side.flatMap((part) => part[by] ?? []),
    );
    return {
      auroc: aurocOf(a ?? [], b ?? []),
      of: [a?.length ?? 0, b?.length ?? 0] as const,
    };
  };
  if (!WITH_ITSELF.includes(category)) {
    return {
      "good parts of defective pictures against those of normal ones": ranked(
        all.filter(({ bad, anomalous }) => !bad && anomalous),
        normal,
        "value",
      ),
    };
  }
  return {
    "defective pictures without their defect against normal ones": ranked(
      all.filter(({ bad }) => bad),
      normal,
      "beside",
    ),
    ...(category === "cashew"
      ? {
          "normal ones of the rare session against the others": ranked(
            normal.filter(({ isRare }) => isRare),
            normal.filter(({ isRare }) => !isRare),
            "value",
          ),
        }
      : {}),
  };
};
