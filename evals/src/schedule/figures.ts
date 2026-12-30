import {
  LADDER,
  LIMITS,
  arrivalsOf,
  nearestRank,
  place,
  planPose,
  play,
  scaledSize,
  takeTurns,
  type Box,
  type Entry,
  type Plan,
  type Rung,
} from "@kickout-lane/core";
import { entriesOf } from "../harness/choice.ts";
import { boxesOf, planFor } from "../sequences/make.ts";
import { readJson } from "../sequences/system.ts";
import { readsItsNumber } from "./stand-ins.ts";

const RUNNERS = [..."abcdefgh"];
const FRAME_MS = 1000 / 30;
const WHOLE = 0.9;

export type Table = readonly (readonly string[])[];

type Row = { readonly locator: number; readonly verifier: number };
type Log = {
  readonly runs: readonly {
    readonly settings: {
      readonly throttle: number;
      readonly threads: number;
      readonly locatorWidth?: number;
      readonly crops?: number;
    };
    readonly warm: { readonly rows: readonly Row[] };
  }[];
};

const rowsOf = (log: Log, { width, crops }: Rung) =>
  log.runs
    .filter(
      ({ settings }) =>
        settings.throttle === 4 &&
        settings.threads === 1 &&
        settings.locatorWidth === width &&
        settings.crops === crops,
    )
    .flatMap(({ warm }) => warm.rows);
const nameOf = ({ width, crops }: Rung) =>
  `${width} px, ${crops === 1 ? "one crop" : "two crops"}`;

export const steps = (): Table => {
  const logs = RUNNERS.map((runner) =>
    readJson<Log>(`spikes/s1/logs/settling/${runner}.json`),
  );
  const both = ({ locator, verifier }: Row) => locator + verifier;
  const single = LADDER[1] ?? LADDER[0];
  const kinds: readonly (readonly [string, (log: Log) => number[]])[] = [
    ...LADDER.map(
      (rung) =>
        [nameOf(rung), (log: Log) => rowsOf(log, rung).map(both)] as const,
    ),
    [
      "left out: 416 px, one crop every second frame",
      (log) =>
        rowsOf(log, single).map((row, i) =>
          i % 2 === 0 ? row.locator : both(row),
        ),
    ],
  ];
  return [
    ["Step", ...RUNNERS],
    ...kinds.map(([name, times]) => [
      name,
      ...logs.map((log) => nearestRank(times(log), 0.95).toFixed(0)),
    ]),
  ];
};

type Told = Extract<Entry<number>, { did: "draw" }>;
const drawsOf = (log: readonly Entry<number>[]) =>
  log.filter((entry): entry is Told => entry.did === "draw");

const FROM_S1: Readonly<Record<string, number>> = {
  "416 px, two crops": 1,
  "416 px, one crop": 0.65,
  "320 px, one crop": 0.56,
  "256 px, one crop": 0.5,
};

const filmed = (seconds: number, rate: number) =>
  Array.from({ length: seconds * rate }, (_, i) => ({
    index: i + 1,
    at: (i * 1000) / rate,
    picture: i + 1,
  }));

const oldestOnScreen = (draws: readonly Told[]) =>
  Math.max(
    0,
    ...draws.map(({ age, at }, i) => age + (draws[i + 1]?.at ?? at) - at),
  );

const lineAt = async (
  seconds: number,
  rate: number,
  ms: (at: number, rung: Rung) => number,
  steps_: boolean,
) => {
  const { log, counts } = await play({
    frames: filmed(seconds, rate),
    freshInspector: () => readsItsNumber,
    cost: (stage, { at, rung }) => (stage === "verify" ? ms(at, rung) : 0),
    limits: steps_ ? {} : { budget: Infinity },
  });
  return { log, counts, draws: drawsOf(log) };
};

export const slowStage = async (): Promise<Table> => {
  const rows: string[][] = [
    [
      "Camera, stage",
      "Captured",
      "Worked",
      "Replaced",
      "Shown a second",
      "Age when shown, p95",
      "Oldest on the screen",
    ],
  ];
  for (const [rate, ms] of [
    [30, 40],
    [60, 40],
    [30, 200],
    [60, 200],
    [60, 600],
    [60, 1200],
  ] as const) {
    const { counts, draws } = await lineAt(20, rate, () => ms, false);
    const seen = draws.filter(({ age }) => age <= LIMITS.stale);
    const oldest = oldestOnScreen(seen);
    const shown = (text: string) => (seen.length > 0 ? text : "–");
    rows.push([
      `${rate} a second, ${ms} ms`,
      String(counts.captured),
      String(counts.finished),
      String(counts.replaced),
      (seen.length / 20).toFixed(1),
      shown(
        `${nearestRank(
          seen.map(({ age }) => age),
          0.95,
        ).toFixed(0)} ms`,
      ),
      shown(
        oldest > LIMITS.stale
          ? `${LIMITS.stale} ms, then nothing`
          : `${oldest.toFixed(0)} ms`,
      ),
    ]);
  }
  return rows;
};

export const turnsSlow = async (): Promise<Table> => {
  const rows: string[][] = [
    [
      "After a minute at 40 ms, two crops take",
      "Steps down after",
      "Ends at",
      "Oldest on the screen meanwhile",
    ],
  ];
  for (const ms of [100, 130, 200, 300]) {
    const { log, draws } = await lineAt(
      120,
      30,
      (at, rung) => (at < 60_000 ? 40 : ms * (FROM_S1[nameOf(rung)] ?? 1)),
      true,
    );
    const rungs = log.flatMap((entry, i, all) => {
      if (entry.did !== "work") {
        return [];
      }
      const before = all.slice(0, i).findLast(({ did }) => did === "work");
      return before?.did === "work" && before.rung !== entry.rung
        ? [{ at: entry.at, rung: entry.rung }]
        : [];
    });
    const stop = log.find((entry) => entry.did === "stop");
    const last = rungs.at(-1)?.rung ?? LADDER[0];
    rows.push([
      `${ms} ms`,
      rungs.length === 0
        ? "no step"
        : rungs
            .map(({ at }) => `${((at - 60_000) / 1000).toFixed(1)} s`)
            .join(", "),
      stop
        ? `"${stop.why}" after ${((stop.at - 60_000) / 1000).toFixed(1)} s`
        : nameOf(last),
      `${oldestOnScreen(draws.filter(({ at }) => at > 60_000)).toFixed(0)} ms`,
    ]);
  }
  return rows;
};

const overlap = (a: Box, b: Box) => {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  const shared = Math.max(0, w) * Math.max(0, h);
  return shared / (a[2] * a[3] + b[2] * b[3] - shared);
};

const cleanPlans = () =>
  entriesOf("test").map((entry) => ({
    category: entry.category,
    parts: boxesOf(entry).parts,
    plan: planFor(entry, { kind: "clean" }),
  }));

const placedAt = (plan: Plan, parts: readonly Box[], t: number) => {
  const size = scaledSize(plan.photo, plan.path);
  const pose = planPose(plan, t);
  return parts.map((box) => place(box, plan.photo, size, pose));
};

const percent = (share: number) => `${(100 * share).toFixed(0)} %`;

export const oldBoxOnLiveVideo = (): Table => {
  const plans = cleanPlans();
  const ages = [33, 67, 100, 120, 150, 220, 300];
  const rows = ["candle", "capsules", "cashew", "pcb1"].map((category) => {
    const cells = ages.map((age) => {
      let on = 0;
      let other = 0;
      let all = 0;
      for (const { plan, parts } of plans.filter(
        (item) => item.category === category,
      )) {
        for (let t = 0; t < plan.path.frames; t += 5) {
          const then = placedAt(plan, parts, t);
          const later = placedAt(plan, parts, t + age / FRAME_MS);
          then.forEach(({ box, visible }, own) => {
            if (visible < WHOLE) {
              return;
            }
            const met = later.map((part) => overlap(box, part.box));
            const mine = met[own] ?? 0;
            const others = Math.max(0, ...met.filter((_, i) => i !== own));
            all += 1;
            on += mine >= 0.5 ? 1 : 0;
            other += others > mine ? 1 : 0;
          });
        }
      }
      return `${percent(on / all)}, ${percent(other / all)}`;
    });
    return [category, ...cells];
  });
  return [["Category", ...ages.map((age) => `${age} ms`)], ...rows];
};

export const looksAPartGets = async (): Promise<Table> => {
  const plans = cleanPlans();
  const speeds = [
    [33, 2],
    [67, 2],
    [67, 1],
    [125, 1],
  ] as const;
  const rows = await Promise.all(
    ["candle", "capsules", "cashew", "pcb1"].map(async (category) => {
      const own = plans.filter((item) => item.category === category);
      const cells: string[] = [];
      for (const [ms, crops] of speeds) {
        const looks: number[] = [];
        for (const { plan, parts } of own) {
          const { log } = await play({
            frames: arrivalsOf(plan),
            freshInspector: () => readsItsNumber,
            cost: (stage) => (stage === "verify" ? ms : 0),
            limits: { budget: Infinity },
          });
          const seen = parts.map(() => 0);
          const looked = new Map<number, number>();
          for (const { index } of drawsOf(log)) {
            const whole = placedAt(plan, parts, index).flatMap(
              ({ visible }, i) => (visible >= WHOLE ? [i] : []),
            );
            for (const part of takeTurns(whole, looked, crops)) {
              looked.set(part, index);
              seen[part] = (seen[part] ?? 0) + 1;
            }
          }
          looks.push(...seen);
        }
        const enough = (least: number) =>
          percent(looks.filter((n) => n >= least).length / looks.length);
        cells.push(`${enough(3)}, ${enough(4)}`);
      }
      const count = own.reduce((total, { parts }) => total + parts.length, 0);
      return [category, (count / own.length).toFixed(1), ...cells];
    }),
  );
  return [
    [
      "Category",
      "Parts a picture",
      ...speeds.map(
        ([ms, crops]) => `${ms} ms, ${crops === 1 ? "one crop" : "two crops"}`,
      ),
    ],
    ...rows,
  ];
};

export const tables = async (): Promise<readonly Table[]> => [
  steps(),
  await slowStage(),
  await turnsSlow(),
  oldBoxOnLiveVideo(),
  await looksAPartGets(),
];
