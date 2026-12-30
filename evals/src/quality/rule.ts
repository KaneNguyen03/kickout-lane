import {
  MEASURES,
  QUALITY_WORDS,
  measureNamed,
  qualityOf,
  type Measure,
  type Numbers,
  type QualityLimits,
  type QualityWord,
} from "@kickout-lane/core";

export type Seen = {
  readonly category: string;
  readonly label: "normal" | "anomaly";
  readonly condition: string;
  readonly pair: string;
  readonly numbers: readonly Numbers[];
  readonly wholeIn: readonly (readonly number[])[];
  readonly decides: readonly number[];
};

export const NEEDED = { anomaly: 3, normal: 4 } as const;
export const OWN: Readonly<Record<QualityWord, readonly string[]>> = {
  "too dark": ["dim"],
  "too much glare": ["glare"],
  "too noisy": ["noise"],
  moving: ["shake"],
  blurred: ["motion", "defocus"],
  "too compressed": ["jpeg"],
};

type Side = "clean" | "mild" | "moderate" | "severe" | "severe drops";
type Bound = { readonly target: number; readonly gate: number };
export const BOUNDS: Readonly<Record<Side, Bound>> = {
  clean: { target: 0.95, gate: 0.9 },
  mild: { target: 0.85, gate: 0.75 },
  moderate: { target: 0.6, gate: 0.5 },
  "severe drops": { target: 0.6, gate: 0.5 },
  severe: { target: 0.1, gate: 0.2 },
};
export const GIVES_WAY = [
  "the margin under the severe ceiling, from 0.10 to 0.20",
  "the margin over the coverage floors, from 0.95, 0.85 and 0.60 to 0.90, 0.75 and 0.50",
  "the severe ceiling itself, and the page says which kind is not held",
] as const;
const STEP = 1.02;
const DIGITS = 3;

export const sideOf = (condition: string): Side =>
  condition === "clean"
    ? "clean"
    : condition === "drops-severe"
      ? "severe drops"
      : (condition.split("-").at(-1) as Side);

const wantsCover = (condition: string) => sideOf(condition) !== "severe";

const shareOf = <T>(items: readonly T[], holds: (item: T) => boolean) =>
  items.length === 0 ? NaN : items.filter(holds).length / items.length;

const signed = ({ worse, of }: Measure) => {
  const sign = worse === "high" ? 1 : -1;
  return (numbers: Numbers) => {
    const value = of(numbers);
    return value === null ? -Infinity : sign * value;
  };
};

export const critical = (seen: Seen, measure: Measure): number => {
  const badness = signed(measure);
  const values = seen.numbers.map(badness);
  const needed = NEEDED[seen.label];
  const parts = seen.decides.map((part) => {
    const whole = (seen.wholeIn[part] ?? [])
      .map((i) => values[i] ?? Infinity)
      .sort((a, b) => a - b);
    return whole[needed - 1] ?? Infinity;
  });
  return seen.label === "anomaly" ? Math.min(...parts) : Math.max(...parts);
};

const towardsHolding = (value: number) => {
  if (!Number.isFinite(value) || value === 0) {
    return value;
  }
  const unit = 10 ** (Math.floor(Math.log10(Math.abs(value))) + 1 - DIGITS);
  return Number((Math.floor(value / unit) * unit).toPrecision(DIGITS));
};

type Row = {
  readonly condition: string;
  readonly category: string;
  readonly at: number;
};
type Asked = {
  readonly rows: readonly Row[];
  readonly bound: number;
  readonly covers: boolean;
};

const askedOf = (rows: readonly Row[], own: readonly string[]): Asked[] => {
  const conditions = [
    "clean",
    ...own.flatMap((kind) =>
      ["mild", "moderate", "severe"].map((level) => `${kind}-${level}`),
    ),
  ];
  const categories = [...new Set(rows.map(({ category }) => category))];
  return conditions.flatMap((condition) => {
    const { target, gate } = BOUNDS[sideOf(condition)];
    const covers = wantsCover(condition);
    const there = rows.filter((row) => row.condition === condition);
    return [
      { rows: there, bound: target, covers },
      ...categories.map((category) => ({
        rows: there.filter((row) => row.category === category),
        bound: gate,
        covers,
      })),
    ];
  });
};

const coveredAt = (rows: readonly Row[], limit: number) =>
  shareOf(rows, ({ at }) => at <= limit);

const loosestUnder = ({ rows, bound }: Asked) => {
  const sorted = rows.map(({ at }) => at).sort((a, b) => a - b);
  const allowed = Math.floor(bound * sorted.length + 1e-9);
  const first = sorted[allowed] ?? Infinity;
  const below = sorted.findLast((value) => value < first);
  return first === Infinity ? Infinity : (below ?? -Infinity);
};

const strictestOver = ({ rows, bound }: Asked) => {
  const sorted = rows.map(({ at }) => at).sort((a, b) => a - b);
  return (
    sorted[Math.max(0, Math.ceil(bound * sorted.length - 1e-9) - 1)] ?? NaN
  );
};

export type Alone = {
  readonly word: QualityWord;
  readonly measure: string;
  readonly fits: boolean;
  readonly strictest: number;
  readonly loosest: number;
  readonly limit: number;
  readonly severe: Readonly<Record<string, number>>;
};

export const alone = (
  seen: readonly Seen[],
  word: QualityWord,
  name: string,
): Alone => {
  const measure = measureNamed(word, name);
  const wanted = new Set([
    "clean",
    ...OWN[word].flatMap((kind) => [
      `${kind}-mild`,
      `${kind}-moderate`,
      `${kind}-severe`,
    ]),
  ]);
  const rows = seen
    .filter(({ condition }) => wanted.has(condition))
    .map((item) => ({
      condition: item.condition,
      category: item.category,
      at: critical(item, measure),
    }));
  const asked = askedOf(rows, OWN[word]);
  const strictest = Math.max(
    ...asked.filter(({ covers }) => covers).map(strictestOver),
  );
  const loosest = Math.min(
    ...asked.filter(({ covers }) => !covers).map(loosestUnder),
  );
  const rounded = towardsHolding(loosest);
  const fits = rounded >= strictest;
  const limit = fits ? rounded : -towardsHolding(-strictest);
  const sign = measure.worse === "high" ? 1 : -1;
  return {
    word,
    measure: name,
    fits,
    strictest: sign * strictest,
    loosest: sign * loosest,
    limit: sign * limit,
    severe: Object.fromEntries(
      OWN[word].map((kind) => [
        kind,
        coveredAt(
          rows.filter(({ condition }) => condition === `${kind}-severe`),
          limit,
        ),
      ]),
    ),
  };
};

export const chosenFor = (
  seen: readonly Seen[],
  word: QualityWord,
  allowed: (candidate: Alone) => boolean = () => true,
): { readonly tried: readonly Alone[]; readonly taken: Alone | null } => {
  const tried: Alone[] = [];
  for (const { name } of MEASURES[word]) {
    const candidate = alone(seen, word, name);
    tried.push(candidate);
    if (candidate.fits && allowed(candidate)) {
      return { tried, taken: candidate };
    }
  }
  const worst = ({ severe }: Alone) => Math.max(...Object.values(severe));
  const [least] = tried.filter(allowed).sort((a, b) => worst(a) - worst(b));
  return { tried, taken: least ?? null };
};

export type Judged = {
  readonly covered: boolean;
  readonly word: QualityWord | null;
};

export const wordsOf = (
  numbers: readonly Numbers[],
  limits: QualityLimits,
): (QualityWord | null)[] =>
  numbers.map((item) => qualityOf(item, limits).word);

export const mostSaid = (words: readonly (QualityWord | null)[]) => {
  const counts = QUALITY_WORDS.map(
    (word) => words.filter((other) => other === word).length,
  );
  const most = Math.max(...counts);
  return most > 0 ? (QUALITY_WORDS[counts.indexOf(most)] ?? null) : null;
};

export const judged = (seen: Seen, limits: QualityLimits): Judged => {
  const words = wordsOf(seen.numbers, limits);
  const needed = NEEDED[seen.label];
  const reached = seen.decides.map((part) => {
    const whole = (seen.wholeIn[part] ?? []).map((i) => words[i] ?? null);
    return {
      whole,
      enough: whole.filter((word) => word === null).length >= needed,
    };
  });
  const covered =
    seen.label === "anomaly"
      ? reached.some(({ enough }) => enough)
      : reached.every(({ enough }) => enough);
  return {
    covered,
    word: covered
      ? null
      : mostSaid(
          reached.filter(({ enough }) => !enough).flatMap(({ whole }) => whole),
        ),
  };
};

export type Loosened = {
  readonly condition: string;
  readonly word: QualityWord;
  readonly steps: number;
};
export type Together = {
  readonly limits: QualityLimits;
  readonly loosened: readonly Loosened[];
  readonly gaveWay: readonly string[];
};

const SIDES: readonly Side[] = ["clean", "mild", "moderate", "severe drops"];

export const together = (
  seen: readonly Seen[],
  start: QualityLimits,
): Together => {
  const byCondition = new Map<string, Seen[]>();
  for (const item of seen) {
    byCondition.set(item.condition, [
      ...(byCondition.get(item.condition) ?? []),
      item,
    ]);
  }
  const order = [...byCondition.keys()]
    .filter(wantsCover)
    .sort((a, b) => SIDES.indexOf(sideOf(a)) - SIDES.indexOf(sideOf(b)));
  const floors = new Map(
    order.map((condition) => [condition, BOUNDS[sideOf(condition)].target]),
  );
  const steps = new Map<string, Loosened>();
  const gaveWay = new Set<string>();
  let limits = start;
  const judgedIn = (condition: string, by: QualityLimits) =>
    (byCondition.get(condition) ?? []).map((item) => judged(item, by));
  const loosened = (word: QualityWord): QualityLimits => {
    const set = limits[word];
    if (!set) {
      return limits;
    }
    const { worse } = measureNamed(word, set.measure);
    return {
      ...limits,
      [word]: {
        ...set,
        limit: worse === "high" ? set.limit * STEP : set.limit / STEP,
      },
    };
  };
  const overCeiling = (word: QualityWord, by: QualityLimits) =>
    OWN[word].filter(
      (kind) =>
        shareOf(judgedIn(`${kind}-severe`, by), ({ covered }) => covered) >
        BOUNDS.severe.gate,
    );
  for (;;) {
    const missed = order
      .map((condition) => ({ condition, all: judgedIn(condition, limits) }))
      .find(
        ({ condition, all }) =>
          shareOf(all, ({ covered }) => covered) < (floors.get(condition) ?? 0),
      );
    if (!missed) {
      return { limits, loosened: [...steps.values()], gaveWay: [...gaveWay] };
    }
    const { condition, all } = missed;
    const word = mostSaid(all.map((item) => item.word));
    if (!word) {
      throw new Error(`${condition} misses its floor and no word holds it`);
    }
    const next = loosened(word);
    const before = overCeiling(word, limits);
    const newly = overCeiling(word, next).filter(
      (kind) => !before.includes(kind),
    );
    const { target, gate } = BOUNDS[sideOf(condition)];
    if (newly.length > 0 && floors.get(condition) === target) {
      floors.set(condition, gate);
      gaveWay.add(`${GIVES_WAY[1]}: ${condition}`);
      continue;
    }
    newly.forEach((kind) => gaveWay.add(`${GIVES_WAY[2]}: ${kind}`));
    limits = next;
    const key = `${condition}/${word}`;
    steps.set(key, {
      condition,
      word,
      steps: (steps.get(key)?.steps ?? 0) + 1,
    });
  }
};
