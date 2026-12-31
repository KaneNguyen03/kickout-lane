import { streamOf } from "@kickout-lane/core";
import { CATEGORIES } from "../quality/report.ts";
import {
  CENTRE,
  GRID,
  SIMPLEST_FIRST,
  START,
  STILL,
  nameOf,
  type Candidate,
  type Numbers,
} from "./candidates.ts";
import type { Counts } from "./count.ts";

export type Cell = {
  readonly condition: string;
  readonly rate: string;
  readonly boxes: string;
};
export type Counted = Cell & {
  readonly category: string;
  readonly pair: string;
  readonly by: readonly Counts[];
};

export const SHARED_COUNTS = 3;
const DRAWS = 2000;
const UNDER_THE_SIMPLE = 0.01;

type Sums = { cost: number; kept: number; parts: number };
type Pooled = {
  readonly cells: readonly string[];
  readonly pairs: readonly (readonly string[])[];
  readonly sums: readonly (readonly (readonly (readonly Sums[])[])[])[];
};

const cellOf = ({ condition, rate, boxes }: Cell) =>
  `${condition}, ${rate} a second, ${boxes} boxes`;

export const pooled = (
  counted: readonly Counted[],
  candidates: number,
): Pooled => {
  const cells = [...new Set(counted.map(cellOf))].sort();
  const pairs = CATEGORIES.map((category) =>
    [
      ...new Set(
        counted.flatMap((one) => (one.category === category ? [one.pair] : [])),
      ),
    ].sort(),
  );
  const sums = Array.from({ length: candidates }, () =>
    cells.map(() =>
      pairs.map((own) => own.map(() => ({ cost: 0, kept: 0, parts: 0 }))),
    ),
  );
  for (const one of counted) {
    const cell = cells.indexOf(cellOf(one));
    const category = CATEGORIES.findIndex((name) => name === one.category);
    const pair = pairs[category]?.indexOf(one.pair) ?? -1;
    one.by.forEach(({ parts, kept, shared, lost }, k) => {
      const sum = sums[k]?.[cell]?.[category]?.[pair];
      if (!sum) {
        throw new Error(`nothing is asked of ${cellOf(one)}`);
      }
      sum.parts += parts;
      sum.kept += kept;
      sum.cost += lost + SHARED_COUNTS * shared;
    });
  }
  return { cells, pairs, sums };
};

const shareOf = (
  sums: readonly Sums[],
  drawn: readonly number[],
  figure: "cost" | "kept",
) => {
  let held = 0;
  let parts = 0;
  for (const pair of drawn) {
    held += sums[pair]?.[figure] ?? 0;
    parts += sums[pair]?.parts ?? 0;
  }
  return parts > 0 ? held / parts : 0;
};

const meanCost = (
  cells: Pooled["sums"][number],
  drawn: readonly (readonly number[])[],
) => {
  let total = 0;
  let of = 0;
  for (const cell of cells) {
    cell.forEach((sums, category) => {
      total += shareOf(sums, drawn[category] ?? [], "cost");
      of += 1;
    });
  }
  return total / of;
};

const everyPair = ({ pairs }: Pooled) =>
  pairs.map((own) => own.map((_, i) => i));

const drawsOf = ({ pairs }: Pooled) => {
  const random = streamOf("kickout-lane-tracker-draws-1");
  return Array.from({ length: DRAWS }, () =>
    pairs.map((own) => own.map(() => random.integer(own.length))),
  );
};

const ends = (values: readonly number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (share: number) =>
    sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)] ?? NaN;
  return [at(0.025), at(0.975)] as const;
};

export type Compared = {
  readonly name: string;
  readonly cost: number;
  readonly more: number;
  readonly low: number;
  readonly high: number;
  readonly tied: boolean;
};

export const comparedToBest = (
  pool: Pooled,
  names: readonly string[],
  out: ReadonlySet<string> = new Set(),
): readonly Compared[] => {
  const all = everyPair(pool);
  const costs = pool.sums.map((cells) => meanCost(cells, all));
  const best = costs.indexOf(
    Math.min(...costs.filter((_, i) => !out.has(names[i] ?? ""))),
  );
  const draws = drawsOf(pool);
  const bestDrawn = draws.map((drawn) =>
    meanCost(pool.sums[best] ?? [], drawn),
  );
  return pool.sums.map((cells, i) => {
    const [low, high] =
      i === best
        ? [0, 0]
        : ends(
            draws.map(
              (drawn, d) => meanCost(cells, drawn) - (bestDrawn[d] ?? 0),
            ),
          );
    return {
      name: names[i] ?? "",
      cost: costs[i] ?? NaN,
      more: (costs[i] ?? NaN) - (costs[best] ?? NaN),
      low,
      high,
      tied: low <= 0 && high >= 0 && !out.has(names[i] ?? ""),
    };
  });
};

export const underTheSimple = (
  pool: Pooled,
  candidate: number,
  simple: readonly number[],
): readonly string[] => {
  const all = everyPair(pool);
  const draws = drawsOf(pool);
  return pool.cells.flatMap((cell, c) =>
    CATEGORIES.flatMap((category, k) =>
      simple.flatMap((other) => {
        const [own, theirs] = [candidate, other].map(
          (i) => pool.sums[i]?.[c]?.[k] ?? [],
        );
        const lessBy = (drawn: readonly number[]) =>
          shareOf(own ?? [], drawn, "kept") -
          shareOf(theirs ?? [], drawn, "kept");
        const less = lessBy(all[k] ?? []);
        if (less >= -UNDER_THE_SIMPLE) {
          return [];
        }
        const [, high] = ends(draws.map((drawn) => lessBy(drawn[k] ?? [])));
        return high < 0
          ? [`${cell}, ${category}: ${less.toFixed(3)} under a simple one`]
          : [];
      }),
    ),
  );
};

export type Counting = (
  candidates: readonly Candidate[],
) => Promise<readonly Counted[]>;
export type Breaking = (candidate: Candidate) => readonly string[];
export type Round = {
  readonly step: string;
  readonly rows: readonly Compared[];
  readonly dropped: Readonly<Record<string, readonly string[]>>;
  readonly taken: string;
};

const withNumbers = (
  form: string,
  numbers: Partial<Numbers>,
  from: Numbers,
): Candidate => ({
  form,
  pairing: "best first",
  numbers: { ...from, ...numbers },
});

const crossed = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b) => [a, b] as const));

const middleOne = <T>(values: readonly T[]) =>
  values[(values.length - 1) >> 1] as T;

const distinct = (values: readonly number[]) =>
  [...new Set(values)].sort((a, b) => a - b);

export const chosen = async (counting: Counting, breaking: Breaking) => {
  const rounds: Round[] = [];
  const ranked = async (step: string, candidates: readonly Candidate[]) => {
    const pool = pooled(await counting(candidates), candidates.length);
    const rows = comparedToBest(pool, candidates.map(nameOf));
    return {
      pool,
      rows,
      tied: candidates.filter((_, i) => rows[i]?.tied === true),
      note: (
        taken: Candidate,
        dropped: Round["dropped"] = {},
        among = rows,
      ): Candidate => {
        rounds.push({ step, rows: among, dropped, taken: nameOf(taken) });
        return taken;
      },
    };
  };

  const memoryOf = async (
    step: string,
    form: string,
    from: Numbers,
    field: "least" | "reach",
  ) => {
    const { tied, note } = await ranked(
      step,
      crossed(GRID[field], GRID.coast).map(([value, coast]) =>
        withNumbers(form, { [field]: value, coast }, from),
      ),
    );
    const values = distinct(tied.map(({ numbers }) => numbers[field]));
    const value = field === "least" ? middleOne(values) : (values[0] ?? 0);
    const own = tied.filter(({ numbers }) => numbers[field] === value);
    const coast = Math.min(...own.map(({ numbers }) => numbers.coast));
    return note(withNumbers(form, { [field]: value, coast }, from));
  };
  const beginningOf = async (step: string, form: string, from: Numbers) => {
    const simple = form === CENTRE || form === STILL;
    const { tied, note } = await ranked(
      step,
      crossed(GRID.begins, simple ? [from.speedOver] : GRID.speedOver).map(
        ([begins, speedOver]) => withNumbers(form, { begins, speedOver }, from),
      ),
    );
    const begins = tied.some(({ numbers }) => numbers.begins === 1) ? 1 : 2;
    const own = tied.filter(({ numbers }) => numbers.begins === begins);
    const speedOver = Math.min(...own.map(({ numbers }) => numbers.speedOver));
    return note(withNumbers(form, { begins, speedOver }, from));
  };

  const centre = await beginningOf(
    "centre, its beginning",
    CENTRE,
    (await memoryOf("centre, its reach and coasting", CENTRE, START, "reach"))
      .numbers,
  );
  const still = await beginningOf(
    "still, its beginning",
    STILL,
    (await memoryOf("still, its least IoU and coasting", STILL, START, "least"))
      .numbers,
  );
  const formBy = async (step: string, numbers: Numbers) => {
    const candidates = SIMPLEST_FIRST.map((form) =>
      form === CENTRE
        ? centre
        : form === STILL
          ? still
          : withNumbers(form, {}, numbers),
    );
    const { pool, note } = await ranked(step, candidates);
    const dropped = new Map(
      candidates.flatMap((candidate, i) => {
        const under = i < 2 ? [] : underTheSimple(pool, i, [0, 1]);
        return under.length > 0 ? [[nameOf(candidate), under]] : [];
      }),
    );
    while (dropped.size < candidates.length) {
      const rows = comparedToBest(
        pool,
        candidates.map(nameOf),
        new Set(dropped.keys()),
      );
      const best = candidates.filter(
        (one, i) => rows[i]?.more === 0 && !dropped.has(nameOf(one)),
      );
      const wrong = best.find((one) => breaking(one).length > 0);
      if (wrong) {
        dropped.set(nameOf(wrong), breaking(wrong));
        continue;
      }
      for (const candidate of candidates.filter((_, i) => rows[i]?.tied)) {
        const broken = breaking(candidate);
        if (broken.length === 0) {
          return note(candidate, Object.fromEntries(dropped), rows);
        }
        dropped.set(nameOf(candidate), broken);
      }
    }
    throw new Error(
      `${step}: every candidate is dropped\n${[...dropped].map(([name, why]) => `${name}\n  ${why.join("\n  ")}`).join("\n")}`,
    );
  };
  const numbersFor = async (form: string, from: Numbers, again = "") => {
    const memory = await memoryOf(
      `${form}, its least IoU and coasting${again}`,
      form,
      from,
      "least",
    );
    return beginningOf(
      `${form}, its beginning and speed${again}`,
      form,
      memory.numbers,
    );
  };

  const first = await formBy("the form", START);
  let taken =
    first.form === CENTRE || first.form === STILL
      ? first
      : await numbersFor(first.form, START);
  const second = await formBy("the form once more", taken.numbers);
  if (second.form !== taken.form) {
    taken =
      second.form === CENTRE || second.form === STILL
        ? second
        : await numbersFor(second.form, taken.numbers, ", once more");
  }
  if (taken.form !== CENTRE) {
    const both: readonly Candidate[] = [
      taken,
      { ...taken, pairing: "greatest sum" },
    ];
    const { rows, note } = await ranked("the pairing", both);
    const better = rows[0]?.tied === false && rows[0].more > 0;
    taken = note((better ? both[1] : both[0]) ?? taken);
  }
  const broken = breaking(taken);
  if (broken.length > 0) {
    throw new Error(`what is taken breaks a property: ${broken.join("; ")}`);
  }
  return { rounds, centre, still, taken };
};
