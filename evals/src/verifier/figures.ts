import {
  NO_EVIDENCE,
  conditionName,
  withLook,
  type Box,
  type Condition,
} from "@kickout-lane/core";
import { truthOf } from "../evidence/scorers.ts";
import { entriesOf } from "../harness/choice.ts";
import { bootstrap, mean, nearestRank } from "../harness/statistics.ts";
import type { Entry } from "../sequences/catalogue.ts";
import { CLEAN, SPOILED } from "./answered.ts";
import { cellsOf, pointedIn, type Look } from "./hits.ts";
import {
  WITH_ITSELF,
  aurocOf,
  entryFrom,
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
export const AFTER = [2, 3, 4, 5, 6] as const;
const ENOUGH = Math.max(...AFTER);
export const LEVELS = ["clean", "mild", "moderate"] as const;

export type Part = {
  readonly bad: boolean;
  readonly anomalous: boolean;
  readonly least: number | null;
  readonly picture: string;
  readonly values: readonly number[];
  readonly besides: readonly number[];
  readonly ratios: readonly number[];
  readonly sums: readonly number[];
};
type Share = readonly [count: number, of: number];
export type Files = Readonly<Record<string, readonly Look[]>>;
export type Reader = {
  readonly category: string;
  readonly run: Run;
  readonly learned: Learned;
  readonly entries: readonly Entry[];
};

export const leastOf = (defect: Box | null) =>
  defect && Math.min(defect[2], defect[3]);
export const groupOf = (least: number) =>
  LEAST_SIDES.findIndex((most) => least <= most + 1e-9);

const single = (looks: readonly Look[]) =>
  looks.filter(({ of }) => of.length === 1);
const isBadIn = (entries: readonly Entry[]) => {
  const entryOf = entryFrom(entries);
  return ({ picture, of }: Look) => {
    const { label, defective } = entryOf(picture);
    return label === "anomaly" && defective[of[0] ?? -1] === true;
  };
};

export const partsIn = (
  looks: readonly Look[],
  { run, learned, entries }: Reader,
): readonly Part[] => {
  const entryOf = entryFrom(entries);
  const isBad = isBadIn(entries);
  const parts = new Map<string, Look[]>();
  for (const look of single(looks)) {
    const key = `${look.picture}, ${look.of[0] ?? -1}`;
    const own = parts.get(key) ?? [];
    parts.set(key, own);
    own.push(look);
  }
  return [...parts.values()].flatMap((own) => {
    const inTurn = [...own].sort((a, b) => a.frame - b.frame);
    const [first] = inTurn;
    if (!first) {
      return [];
    }
    const entry = entryOf(first.picture);
    const bad = isBad(first);
    const read = inTurn.map((look) => readOf(look, run, learned));
    const ratios = read.map(({ found, by }) => ratioOf(by, found[1]));
    let evidence = NO_EVIDENCE;
    return [
      {
        picture: first.picture,
        anomalous: entry.label === "anomaly",
        bad,
        least: bad
          ? leastOf(
              truthOf({ entry, condition: CLEAN }).defectInPart[
                first.of[0] ?? -1
              ] ?? null,
            )
          : null,
        values: read.map(({ found }) => found[1]),
        besides: read.flatMap(({ found }) =>
          typeof found[3] === "number" ? [found[3]] : [],
        ),
        ratios,
        sums: read.map(({ found, by }, i) => {
          evidence = withLook(
            evidence,
            isStrange(found, by)
              ? "not a known part"
              : { ratio: ratios[i] ?? 0, defectInPart: null },
          );
          return evidence.sum;
        }),
      },
    ];
  });
};

export const signsIn = (parts: readonly Part[]) => {
  const enough = parts.filter(({ sums }) => sums.length >= ENOUGH);
  const counted = (bad: boolean) => {
    const own = enough.filter((part) => part.bad === bad);
    return {
      parts: own.length,
      right: AFTER.map(
        (looks) =>
          own.filter(({ sums }) => {
            const sum = sums[looks - 1] ?? 0;
            return bad ? sum > 0 : sum < 0;
          }).length,
      ),
    };
  };
  return { good: counted(false), defective: counted(true) };
};
type Signs = ReturnType<typeof signsIn>;
const added = (all: readonly Signs[]): Signs => {
  const one = (side: keyof Signs) => ({
    parts: all.reduce((sum, own) => sum + own[side].parts, 0),
    right: AFTER.map((_, i) =>
      all.reduce((sum, own) => sum + (own[side].right[i] ?? 0), 0),
    ),
  });
  return { good: one("good"), defective: one("defective") };
};
export const signsByLevel = (files: Files, reader: Reader) =>
  Object.fromEntries(
    LEVELS.map((level) => [
      level,
      added(
        [CLEAN, ...SPOILED]
          .map(conditionName)
          .filter((name) => name.endsWith(level))
          .map((name) => signsIn(partsIn(files[name] ?? [], reader))),
      ),
    ]),
  );

export const sureIn = (
  looks: readonly Look[],
  { category, run, learned, entries }: Reader,
) => {
  const folds = [...new Set(looks.map(({ fold }) => fold))];
  return rightOfTheSure(
    folds.flatMap((fold) => {
      const own = looks.filter((look) => look.fold === fold);
      const by =
        fold === null ? learned.all : (learned.folds[fold] ?? learned.all);
      return samplesOf(
        own,
        category,
        (look) => readOf(look, run, learned).name,
        entries,
      ).map((sample) => ({ ...sample, ratio: ratioOf(by, sample.score) }));
    }),
  );
};

export const strangeIn = (
  looks: readonly Look[],
  { run, learned, entries }: Reader,
) => {
  const isBad = isBadIn(entries);
  return {
    good: strangeOf(
      single(looks).filter((look) => !isBad(look)),
      run,
      learned,
    ),
    bad: strangeOf(single(looks).filter(isBad), run, learned),
  };
};
const strangeOf = (
  looks: readonly Look[],
  run: Run,
  learned: Learned,
): Share => [
  looks.filter((look) => {
    const { found, by } = readOf(look, run, learned);
    return isStrange(found, by);
  }).length,
  looks.length,
];

const meanOf = (part: Part, what: "values" | "besides" | "ratios") =>
  mean(part[what]);
export const ranked = (
  over: readonly Part[],
  under: readonly Part[],
  overBy: "values" | "besides" = "values",
  underBy: "values" | "besides" = overBy,
) => {
  const sides = [
    ...over.map((part) => ({
      picture: part.picture,
      isOver: true,
      value: meanOf(part, overBy),
    })),
    ...under.map((part) => ({
      picture: part.picture,
      isOver: false,
      value: meanOf(part, underBy),
    })),
  ].flatMap(({ value, ...one }) => (value === null ? [] : [{ ...one, value }]));
  const auroc = (all: typeof sides) =>
    aurocOf(
      all.flatMap(({ isOver, value }) => (isOver ? [value] : [])),
      all.flatMap(({ isOver, value }) => (isOver ? [] : [value])),
    );
  const byPicture = new Map<string, typeof sides>();
  for (const one of sides) {
    byPicture.set(one.picture, [...(byPicture.get(one.picture) ?? []), one]);
  }
  return {
    auroc: auroc(sides),
    between: bootstrap([...byPicture.values()], (drawn) => auroc(drawn.flat())),
    of: [
      sides.filter(({ isOver }) => isOver).length,
      sides.filter(({ isOver }) => !isOver).length,
    ] as const,
  };
};

export const withoutADefectIn = (category: string, parts: readonly Part[]) => {
  const bad = parts.filter((part) => part.bad);
  const good = parts.filter((part) => !part.bad);
  const normal = good.filter(({ anomalous }) => !anomalous);
  const isRare = ({ picture }: Part) =>
    Number(picture.split("/").pop()) > RARE_FROM;
  if (!WITH_ITSELF.includes(category)) {
    return {
      "good parts of defective pictures against those of normal ones": ranked(
        good.filter(({ anomalous }) => anomalous),
        normal,
      ),
    };
  }
  return {
    "defective pictures without their defect against normal ones": ranked(
      bad,
      normal,
      "besides",
    ),
    ...(category === "cashew"
      ? {
          "normal ones of the rare session against the others": ranked(
            normal.filter(isRare),
            normal.filter((part) => !isRare(part)),
          ),
        }
      : {}),
  };
};

export const ofSize = (
  clean: readonly Look[],
  sizes: readonly Look[],
  size: number,
) => {
  const own = sizes.filter((look) => look.size === size);
  if (sizes.length > 0 && own.length !== clean.length) {
    throw new Error(
      `${clean.length} looks were cut at ${size} px and ${own.length} came back`,
    );
  }
  return own;
};

export const figuresFrom = (
  category: string,
  files: Files,
  run: Run,
  learned: Learned,
  entries: readonly Entry[] = entriesOf("calibration").filter(
    (entry) => entry.category === category,
  ),
) => {
  const reader: Reader = { category, run, learned, entries };
  const clean = files["clean"] ?? [];
  const parts = partsIn(clean, reader);
  const bad = parts.filter((part) => part.bad);
  const good = parts.filter((part) => !part.bad);
  const normal = good.filter(({ anomalous }) => !anomalous);
  const conditions = [CLEAN, ...SPOILED]
    .map(conditionName)
    .filter((name) => files[name]);
  const perCondition = <T>(count: (looks: readonly Look[]) => T) =>
    Object.fromEntries(
      conditions.map((name) => [name, count(files[name] ?? [])]),
    );
  const strange = perCondition((looks) => strangeIn(looks, reader));
  const bent = files["bent"] ?? [];
  const tries = files["tries"] ?? [];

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
    const ratios = partsIn(looks, reader)
      .filter((part) => !part.bad)
      .map((part) => meanOf(part, "ratios") ?? 0);
    return {
      hits: pictures.filter(({ hit }) => hit).length,
      of: pictures.length,
      chance: mean(pictures.map(({ chance }) => chance ?? 0)),
      within: mean(within),
      withinOf: within.length,
      goodCalledBad: [
        ratios.filter((ratio) => ratio > 0).length,
        ratios.length,
      ] as const,
    };
  };
  const bySize = (size: number) =>
    hitsOf(ofSize(clean, files["sizes"] ?? [], size));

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
    sure: perCondition((looks) => sureIn(looks, reader)),
    strange: {
      good: Object.fromEntries(
        Object.entries(strange).map(([name, { good: own }]) => [name, own]),
      ),
      bad: Object.fromEntries(
        Object.entries(strange).map(([name, { bad: own }]) => [name, own]),
      ),
      of: {
        "a box on nothing": strangeOf(
          bent.filter(({ of }) => of.length === 0),
          run,
          learned,
        ),
        "a box round two parts": strangeOf(
          bent.filter(({ of }) => of.length > 1),
          run,
          learned,
        ),
        ...Object.fromEntries(
          [...new Set(tries.map(({ condition }) => condition))].map((kind) => [
            kind,
            strangeOf(
              tries.filter(({ condition }) => condition === kind),
              run,
              learned,
            ),
          ]),
        ),
      },
    },
    signs: signsByLevel(files, reader),
    withoutADefect: withoutADefectIn(category, parts),
    theHole: WITH_ITSELF.includes(category)
      ? {
          withTheDefect: ranked(bad, bad, "values", "besides"),
          alone: ranked(normal, normal, "values", "besides"),
          claimed: mean(normal.flatMap((part) => meanOf(part, "ratios") ?? [])),
        }
      : null,
    painted,
    hits: {
      own: hitsOf(clean),
      160: bySize(160),
      115: bySize(115),
      80: bySize(80),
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
