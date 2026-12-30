import {
  QUALITY_WORDS,
  streamOf,
  type Numbers,
  type QualityLimits,
  type QualityWord,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import { tried } from "../harness/trial.ts";
import { planFor } from "../sequences/make.ts";
import { jobKey, oracleBehind, readKey, seenIn } from "./behind.ts";
import { kept, numbersFrom, type Read } from "./readings.ts";
import {
  BOUNDS,
  OWN,
  alone,
  fitted,
  inFolds,
  judged,
  meetsItsSides,
  sideOf,
  together,
  type Seen,
} from "./rule.ts";

const good: Numbers = {
  light: 110,
  dx: 20,
  dy: 0,
  jerk: 0.5,
  sure: 3,
  shaken: 1,
  lifted: 0.1,
  grain: 1.3,
  across: [150, 400],
  down: [150, 400],
};
const OFF = Object.fromEntries(
  QUALITY_WORDS.map((word) => [word, null]),
) as QualityLimits;
const CATEGORIES = ["candle", "capsules", "cashew", "pcb1"];
const LEVELS = ["mild", "moderate", "severe"];

const pictures = (
  kinds: readonly string[],
  numbersOf: (
    condition: string,
    category: string,
    lot: () => number,
  ) => Partial<Numbers>,
): Seen[] =>
  [
    "clean",
    ...kinds.flatMap((kind) => LEVELS.map((l) => `${kind}-${l}`)),
  ].flatMap((condition) =>
    CATEGORIES.flatMap((category) =>
      Array.from({ length: 50 }, (_, n): Seen => {
        const random = streamOf(condition, category, n);
        const lot = () => random.between(0.9, 1.1);
        return {
          category,
          label: n % 2 === 0 ? "normal" : "anomaly",
          condition,
          pair: `${category}/${n >> 1}`,
          numbers: Array.from({ length: 10 }, () => ({
            ...good,
            ...numbersOf(condition, category, lot),
          })),
          wholeIn: [Array.from({ length: 10 }, (_, i) => i)],
          decides: [0],
        };
      }),
    ),
  );

const dimmed = (lights: readonly [number, number, number, number]) =>
  pictures(["dim"], (condition, _, lot) => ({
    light:
      (lights[["clean", ...LEVELS.map((l) => `dim-${l}`)].indexOf(condition)] ??
        0) * lot(),
  }));

const share = (seen: readonly Seen[], condition: string, by: QualityLimits) => {
  const there = seen.filter((item) => item.condition === condition);
  return there.filter((item) => judged(item, by).covered).length / there.length;
};

const found = (seen: readonly Seen[], word: QualityWord) => {
  const one = alone(seen, word);
  if (!one) {
    throw new Error(`"${word}" has no measure`);
  }
  return one;
};

describe("one measure alone", () => {
  it("takes, of the limits that meet both sides, the one that holds least", () => {
    const seen = dimmed([110, 70, 50, 20]);
    const { meets, limit } = found(seen, "too dark");
    expect(meets).toBe("the wanted lines");
    const at = (value: number): QualityLimits => ({
      ...OFF,
      "too dark": value,
    });
    expect(share(seen, "dim-severe", at(limit))).toBeLessThanOrEqual(0.1);
    expect(share(seen, "dim-severe", at(limit * 0.97))).toBeGreaterThan(0.1);
    expect(share(seen, "dim-moderate", at(limit))).toBe(1);
  });

  it("says that no limit fits when moderate and severe lie on each other, and keeps the coverage", () => {
    const seen = dimmed([110, 70, 20, 20]);
    const { meets, limit } = found(seen, "too dark");
    expect(meets).toBe("coverage alone");
    const by = { ...OFF, "too dark": limit };
    expect(share(seen, "dim-moderate", by)).toBeGreaterThanOrEqual(0.6);
    expect(share(seen, "dim-severe", by)).toBeGreaterThan(0.1);
  });

  it("does not fit when one category of four is lost under the limit of the others", () => {
    const seen = pictures(["dim"], (condition, category, lot) => {
      const lamp = { clean: 1, "dim-mild": 0.6, "dim-moderate": 0.4 }[
        condition
      ];
      return {
        light: (category === "pcb1" ? 40 : 160) * (lamp ?? 0.2) * lot(),
      };
    });
    expect(found(seen, "too dark").meets).not.toBe("the wanted lines");
  });

  it("goes, when only entry 7's lines can be met, to the middle between them, and stays there", () => {
    const lit = (condition: string, n: number) =>
      condition === "dim-severe"
        ? n % 20 < 3
          ? 60
          : 20
        : condition === "dim-moderate"
          ? n % 20 < 11
            ? 60
            : n % 20 < 13
              ? 30
              : 20
          : 110;
    const seen = dimmed([110, 110, 110, 110]).map((item, i) => ({
      ...item,
      numbers: item.numbers.map((numbers) => ({
        ...numbers,
        light: lit(item.condition, i),
      })),
    }));
    const { meets, limit } = found(seen, "too dark");
    expect(meets).toBe("entry 7's lines");
    expect(limit).toBe(30);
    const all = fitted(seen);
    expect(all.limits["too dark"]).toBe(30);
    expect(all.gaveWay).toEqual([]);
  });

  it("asks nothing of a word that has no measure", () => {
    expect(alone(dimmed([110, 70, 50, 20]), "too compressed")).toBeNull();
  });
});

describe("the fit on four fifths, read on the fifth that was left out", () => {
  const numbered = (seen: readonly Seen[]) =>
    seen.map((item) => ({
      seen: item,
      fold: Number(item.pair.split("/")[1]) % 5,
    }));

  it("puts every picture in one fold and never fits on it", () => {
    const items = numbered(dimmed([110, 70, 50, 20]));
    const folds = inFolds(items, ({ fold }) => fold);
    expect(folds.map(({ left }) => left.length).reduce((a, b) => a + b)).toBe(
      items.length,
    );
    folds.forEach(({ left }, own) => {
      expect(
        left.every(({ seen }) => Number(seen.pair.split("/")[1]) % 5 === own),
      ).toBe(true);
    });
  });

  it("shows a fold whose pictures are unlike the others, which the fit on all hides", () => {
    const odd = numbered(dimmed([110, 70, 50, 20])).map(({ seen, fold }) => ({
      fold,
      seen:
        fold === 0 && seen.condition === "dim-severe"
          ? { ...seen, numbers: seen.numbers.map((n) => ({ ...n, light: 44 })) }
          : seen,
    }));
    const left = inFolds(odd, ({ fold }) => fold)[0]?.left ?? [];
    const severe = left.filter(({ seen }) => seen.condition === "dim-severe");
    expect(severe.every(({ judged: { covered } }) => covered)).toBe(true);
  });

  it("a kind meets its sides only when all three levels do", () => {
    const coverage = (rows: Record<string, number>) => (condition: string) =>
      rows[condition] ?? NaN;
    const held = { "dim-mild": 0.75, "dim-moderate": 0.5, "dim-severe": 0.2 };
    expect(meetsItsSides(coverage(held), "dim")).toBe(true);
    for (const worse of [
      { "dim-mild": 0.74 },
      { "dim-moderate": 0.49 },
      { "dim-severe": 0.21 },
    ]) {
      expect(meetsItsSides(coverage({ ...held, ...worse }), "dim")).toBe(false);
    }
  });
});

describe("a verdict without a word on glare", () => {
  it("is counted when every frame it rests on came before the gate could know", () => {
    const [clean] = dimmed([110, 70, 50, 20]);
    if (!clean) {
      throw new Error("no picture");
    }
    const early = (unknown: number) => ({
      ...clean,
      numbers: clean.numbers.map((numbers, i) => ({
        ...numbers,
        lifted: i < unknown ? null : 0.1,
      })),
    });
    const limits = { ...OFF, "too much glare": 0.8 };
    expect(judged(early(4), limits).notKnown).toEqual(["too much glare"]);
    expect(judged(early(3), limits).notKnown).toEqual([]);
  });
});

describe("the six together", () => {
  const crowd = (extra: (condition: string) => Partial<Numbers>) =>
    pictures(["dim", "noise"], (condition, _, lot) => {
      const level = condition.split("-").at(-1) ?? "";
      const dim = condition.startsWith("dim");
      const noisy = condition.startsWith("noise");
      return {
        light:
          (dim ? ({ mild: 70, moderate: 50, severe: 20 }[level] ?? 110) : 110) *
          lot(),
        grain:
          (noisy ? ({ mild: 5, moderate: 9, severe: 18 }[level] ?? 1) : 1) *
          lot(),
        ...extra(condition),
      };
    });
  const start: QualityLimits = {
    ...OFF,
    "too dark": 24,
    "too noisy": 12,
  };

  it("changes nothing when all floors hold", () => {
    expect(
      together(
        crowd(() => ({})),
        start,
      ),
    ).toEqual({
      limits: start,
      loosened: [],
      gaveWay: [],
    });
  });

  it("loosens the measure that holds what another kind asked to be covered, step by step", () => {
    const seen = crowd((condition) =>
      condition === "dim-moderate" ? { grain: 13 } : {},
    );
    const { limits, loosened, gaveWay } = together(seen, start);
    expect(loosened).toEqual([
      { condition: "dim-moderate", word: "too noisy", steps: 5 },
    ]);
    expect(gaveWay).toEqual([]);
    expect(share(seen, "dim-moderate", limits)).toBeGreaterThanOrEqual(0.6);
    expect(share(seen, "noise-severe", limits)).toBeLessThanOrEqual(0.2);
  });

  it("gives up the margin of the floor before the ceiling, and the ceiling before the floor", () => {
    const seen = crowd((condition) =>
      condition === "dim-moderate" ? { grain: 19 } : {},
    );
    const { limits, gaveWay } = together(seen, start);
    expect(gaveWay.map((what) => what.split(": ").at(-1))).toEqual([
      "dim-moderate",
      "noise",
    ]);
    expect(share(seen, "dim-moderate", limits)).toBeGreaterThanOrEqual(
      BOUNDS.moderate.gate,
    );
    expect(share(seen, "noise-severe", limits)).toBeGreaterThan(0.2);
  });
});

describe("the rule and entry 7's scorer", () => {
  it("cover the same pictures, whatever the words of the frames", () => {
    const limits: QualityLimits = {
      ...OFF,
      "too dark": 50,
      moving: 8,
    };
    const jobs = entriesOf("test")
      .filter((_, i) => i % 9 === 0)
      .flatMap((entry) =>
        (["clean", "drops-severe"] as const).map((name) => ({
          entry,
          condition:
            name === "clean"
              ? ({ kind: "clean" } as const)
              : ({ kind: "drops", level: "severe" } as const),
        })),
      );
    const reads = jobs.map(({ entry, condition }): Read => {
      const plan = planFor(entry, condition);
      const random = streamOf("words", entry.id, condition.kind);
      const usual = random.uniform();
      const frames = plan.dropped.flatMap((dropped, i) => (dropped ? [] : [i]));
      return {
        sequence: opaqueName(entry, condition),
        set: entry.set,
        id: entry.id,
        condition: condition.kind === "clean" ? "clean" : "drops-severe",
        sha256: null,
        frames,
        numbers: frames.map(() =>
          kept({
            ...good,
            light: random.uniform() < usual ? 20 : 110,
            shaken: random.uniform() < 0.3 ? 20 : 1,
          }),
        ),
        slow: { frames: [], numbers: [] },
      };
    });
    expect(jobs.map(jobKey)).toEqual(reads.map(readKey));
    const bySequence = new Map(reads.map((read) => [read.sequence, read]));
    const behind = oracleBehind("behind", "", limits, (sequence) => {
      const read = bySequence.get(sequence);
      if (!read) {
        throw new Error("no reading");
      }
      return read;
    });
    const readings = tried(jobs, [behind], new Map(), {}).get("behind") ?? [];
    const covered = jobs.map((job, i) => {
      const read = reads[i];
      if (!read) {
        throw new Error("no reading");
      }
      return judged(seenIn(job, read), limits).covered;
    });
    expect(readings.map(({ verdict }) => verdict !== "HOLD")).toEqual(covered);
    expect(covered.filter(Boolean).length).toBeGreaterThan(10);
    expect(covered.filter((is) => !is).length).toBeGreaterThan(10);
  });
});

describe("what is kept of a frame", () => {
  it("comes back as it went in, to four digits", () => {
    expect(numbersFrom(kept(good))).toEqual(good);
    const first = {
      ...good,
      dx: null,
      dy: null,
      jerk: null,
      sure: null,
      shaken: null,
      lifted: null,
    };
    expect(numbersFrom(kept(first))).toEqual(first);
  });

  it("every condition has a side, and every word its own kinds", () => {
    expect(
      ["clean", "dim-mild", "drops-severe", "jpeg-severe"].map(sideOf),
    ).toEqual(["clean", "mild", "severe drops", "severe"]);
    const words: QualityWord[] = [...QUALITY_WORDS];
    expect(words.every((word) => OWN[word].length > 0)).toBe(true);
  });
});
