import { conditionName, type Box, type Condition } from "@kickout-lane/core";
import { truthOf } from "../evidence/scorers.ts";
import { entriesOf } from "../harness/choice.ts";
import { mean, nearestRank } from "../harness/statistics.ts";
import { CLEAN, SPOILED } from "./answered.ts";
import { cellsOf, pointedIn, type Look } from "./hits.ts";
import {
  WITH_ITSELF,
  aurocOf,
  isStrange,
  readOf,
  rightOfTheSure,
  samplesOf,
  type Learned,
} from "./learned.ts";
import { ratioOf } from "./ratio.ts";
import type { Run } from "./runs.ts";

const RARE_FROM = 462;
export const LEAST_SIDES = [0.05, 0.1, 0.2, Infinity] as const;

type Part = {
  readonly key: string;
  readonly bad: boolean;
  readonly anomalous: boolean;
  readonly least: number | null;
  readonly picture: string;
  readonly values: readonly number[];
  readonly besides: readonly number[];
  readonly ratios: readonly number[];
};
type Share = readonly [count: number, of: number];

const truths = (category: string) =>
  new Map(
    entriesOf("calibration")
      .filter((entry) => entry.category === category)
      .map((entry) => [
        entry.id,
        { entry, truth: truthOf({ entry, condition: CLEAN }) },
      ]),
  );

export const leastOf = (defect: Box | null) =>
  defect && Math.min(defect[2], defect[3]);
export const groupOf = (least: number) =>
  LEAST_SIDES.findIndex((most) => least <= most + 1e-9);

export const figuresFrom = (
  category: string,
  files: Readonly<Record<string, readonly Look[]>>,
  run: Run,
  learned: Learned,
) => {
  const known = truths(category);
  const clean = files["clean"] ?? [];
  const nameOf = (look: Look) => readOf(look, run, learned).name;

  const partsIn = (looks: readonly Look[]): readonly Part[] => {
    const parts = new Map<string, Look[]>();
    for (const look of looks) {
      const [part, ...more] = look.of;
      if (part !== undefined && more.length === 0) {
        const key = `${look.picture}, ${part}`;
        const own = parts.get(key) ?? [];
        parts.set(key, own);
        own.push(look);
      }
    }
    return [...parts].flatMap(([key, own]) => {
      const [first] = own;
      const one = known.get(first?.picture ?? "");
      const part = first?.of[0];
      if (!first || !one || part === undefined) {
        return [];
      }
      const read = own.map((look) => readOf(look, run, learned));
      return [
        {
          key,
          picture: first.picture,
          anomalous: one.entry.label === "anomaly",
          bad: one.truth.defective[part] === true,
          least: leastOf(one.truth.defectInPart[part] ?? null),
          values: read.map(({ found }) => found[1]),
          besides: read.flatMap(({ found }) =>
            typeof found[3] === "number" ? [found[3]] : [],
          ),
          ratios: read.map(({ found, by }) => ratioOf(by, found[1])),
        },
      ];
    });
  };
  const parts = partsIn(clean);
  const means = (
    which: readonly Part[],
    what: "values" | "besides" | "ratios",
  ) =>
    which.flatMap((part) => {
      const own = mean(part[what]);
      return own === null ? [] : [own];
    });
  const ranked = (over: readonly number[], under: readonly number[]) => ({
    auroc: aurocOf(over, under),
    of: [over.length, under.length] as const,
  });
  const bad = parts.filter((part) => part.bad);
  const good = parts.filter((part) => !part.bad);
  const normal = good.filter(({ anomalous }) => !anomalous);
  const numberOf = (picture: string) => Number(picture.split("/").pop());
  const isRare = ({ picture }: Part) => numberOf(picture) > RARE_FROM;

  const sure = Object.fromEntries(
    Object.entries(files)
      .filter(([name]) =>
        [CLEAN, ...SPOILED].some((one) => conditionName(one) === name),
      )
      .map(([name, looks]) => {
        const own = learned.folds.flatMap((by, fold) =>
          samplesOf(
            looks.filter((look) => look.fold === fold),
            category,
            nameOf,
          ).map((sample) => ({
            ...sample,
            ratio: ratioOf(by, sample.score),
          })),
        );
        return [name, rightOfTheSure(own)];
      }),
  );

  const strangeIn = (looks: readonly Look[]): Share => [
    looks.filter((look) => {
      const { found, by } = readOf(look, run, learned);
      return isStrange(found, by);
    }).length,
    looks.length,
  ];
  const isBad = ({ picture, of }: Look) =>
    known.get(picture)?.truth.defective[of[0] ?? -1] === true;
  const single = (looks: readonly Look[]) =>
    looks.filter(({ of }) => of.length === 1);
  const strange = {
    good: Object.fromEntries(
      Object.keys(sure).map((name) => [
        name,
        strangeIn(single(files[name] ?? []).filter((look) => !isBad(look))),
      ]),
    ),
    bad: Object.fromEntries(
      Object.keys(sure).map((name) => [
        name,
        strangeIn(single(files[name] ?? []).filter(isBad)),
      ]),
    ),
    of: {
      "a box on nothing": strangeIn(
        (files["bent"] ?? []).filter(({ of }) => of.length === 0),
      ),
      "a box round two parts": strangeIn(
        (files["bent"] ?? []).filter(({ of }) => of.length > 1),
      ),
      ...Object.fromEntries(
        [
          ...new Set((files["tries"] ?? []).map(({ condition }) => condition)),
        ].map((kind) => [
          kind,
          strangeIn(
            (files["tries"] ?? []).filter(
              ({ condition }) => condition === kind,
            ),
          ),
        ]),
      ),
    },
  };

  const asOne = (look: Look): Look => {
    const { name, found } = readOf(look, run, learned);
    return { ...look, found: { [`runs ${cellsOf(name)}`]: found } };
  };
  const hitsOf = (looks: readonly Look[], condition: Condition = CLEAN) => {
    const own = looks.map(asOne);
    const [name = "runs 28"] = Object.keys(own[0]?.found ?? {});
    const [pointed] = pointedIn(own, [name], "calibration", condition);
    const pictures = pointed?.pictures ?? [];
    const within = pictures.flatMap((one) =>
      one.within === null ? [] : [one.within],
    );
    return {
      hits: pictures.filter(({ hit }) => hit).length,
      of: pictures.length,
      chance: mean(pictures.map(({ chance }) => chance ?? 0)),
      within: mean(within),
      withinOf: within.length,
      goodCalledBad: (() => {
        const ratios = partsIn(looks)
          .filter((part) => !part.bad)
          .map((part) => mean(part.ratios) ?? 0);
        return [
          ratios.filter((ratio) => ratio > 0).length,
          ratios.length,
        ] as const;
      })(),
    };
  };
  const bySize = (size: number) =>
    (files["sizes"] ?? []).filter((look) => look.size === size);

  const painted = (() => {
    const before = new Map(
      clean.map((look) => [`${look.picture} ${look.frame} ${look.at}`, look]),
    );
    const pairs = (files["painted"] ?? []).flatMap((look) => {
      const first = before.get(`${look.picture} ${look.frame} ${look.at}`);
      const now = readOf(look, run, learned).found[3];
      const then = first && readOf(first, run, learned);
      const was = then?.found[3];
      return typeof now === "number" && typeof was === "number" && then
        ? [{ now, was, value: then.found[1] }]
        : [];
    });
    if (pairs.length === 0) {
      return null;
    }
    const moved = pairs.map(({ now, was }) => now - was);
    const middle = mean(pairs.map(({ was }) => was)) ?? 0;
    return {
      looks: pairs.length,
      moved: nearestRank(moved.map(Math.abs), 0.5),
      most: nearestRank(moved.map(Math.abs), 0.95),
      up: moved.filter((by) => by > 0).length,
      spread: Math.sqrt(mean(pairs.map(({ was }) => (was - middle) ** 2)) ?? 0),
      auroc: aurocOf(
        pairs.map(({ value }) => value),
        pairs.map(({ was }) => was),
      ),
      aurocPainted: aurocOf(
        pairs.map(({ value }) => value),
        pairs.map(({ now }) => now),
      ),
    };
  })();

  const betweenParts = (which: readonly Part[]) => {
    const all = which.flatMap(({ ratios }) => ratios);
    const middle = mean(all) ?? 0;
    const whole = mean(all.map((ratio) => (ratio - middle) ** 2)) ?? 0;
    const inside =
      mean(
        which.flatMap(({ ratios }) => {
          const own = mean(ratios) ?? 0;
          return ratios.map((ratio) => (ratio - own) ** 2);
        }),
      ) ?? 0;
    return whole > 0 ? 1 - inside / whole : null;
  };

  return {
    category,
    sure,
    strange,
    withoutADefect: WITH_ITSELF.includes(category)
      ? {
          "defective pictures without their defect against normal ones": ranked(
            means(bad, "besides"),
            means(normal, "besides"),
          ),
          ...(category === "cashew"
            ? {
                "normal ones of the rare session against the others": ranked(
                  means(normal.filter(isRare), "values"),
                  means(
                    normal.filter((part) => !isRare(part)),
                    "values",
                  ),
                ),
              }
            : {}),
        }
      : {
          "good parts of defective pictures against those of normal ones":
            ranked(
              means(
                good.filter(({ anomalous }) => anomalous),
                "values",
              ),
              means(normal, "values"),
            ),
        },
    theHole: WITH_ITSELF.includes(category)
      ? {
          withTheDefect: ranked(means(bad, "values"), means(bad, "besides")),
          alone: ranked(means(normal, "values"), means(normal, "besides")),
          claimed: mean(means(normal, "ratios")),
        }
      : null,
    painted,
    hits: {
      own: hitsOf(clean),
      160: hitsOf(bySize(160)),
      115: hitsOf(bySize(115)),
      80: hitsOf(bySize(80)),
    },
    turned: files["turns"]
      ? Object.fromEntries(
          [90, 180].map((turn) => [
            turn,
            hitsOf((files["turns"] ?? []).filter((one) => one.turn === turn)),
          ]),
        )
      : null,
    wrongInAll: LEAST_SIDES.map((_, group) => {
      const own = bad.filter(
        ({ least }) => least !== null && groupOf(least) === group,
      );
      return [
        own.filter(({ ratios }) => ratios.every((ratio) => ratio <= 0)).length,
        own.length,
      ] as const;
    }),
    goodWrongInAll: [
      good.filter(({ ratios }) => ratios.every((ratio) => ratio > 0)).length,
      good.length,
    ] as const,
    between: { bad: betweenParts(bad), good: betweenParts(good) },
  };
};
export type Figures = ReturnType<typeof figuresFrom>;
