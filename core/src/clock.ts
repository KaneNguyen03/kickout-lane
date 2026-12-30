import { nearestRank } from "./pace.ts";
import type { Answer, StageTime, Task, Trace } from "./schedule.ts";

export type Clock = {
  readonly now: () => number;
  readonly spend?: (stage: string) => void;
};

export type Stage = <T>(name: string, run: () => T | Promise<T>) => Promise<T>;

export type Inspect<P, R> = (task: Task<P>, stage: Stage) => Promise<R>;

export type Answering<P, R> = {
  readonly answer: (task: Task<P>) => Promise<Answer<P, R>>;
  readonly forget: () => void;
};

export const answeringWith = <P, R>(
  freshInspector: () => Inspect<P, R>,
  { now, spend }: Clock,
): Answering<P, R> => {
  let inspect: Inspect<P, R> | null = null;
  let run: number | null = null;
  return {
    forget: () => {
      inspect = null;
    },
    answer: async (task) => {
      const { ticket, picture } = task;
      const stages: StageTime[] = [];
      let at = "before its first stage";
      const stage: Stage = async (name, work) => {
        at = name;
        const start = now();
        const done = await work();
        spend?.(name);
        stages.push([name, now() - start]);
        return done;
      };
      try {
        if (!inspect || run !== task.run) {
          inspect = freshInspector();
          run = task.run;
        }
        const result = await inspect(task, stage);
        return { ticket, picture, stages, result };
      } catch (error) {
        const why = error instanceof Error ? error.message : String(error);
        return { ticket, picture, stages, failed: `${at}: ${why}` };
      }
    },
  };
};

export const COARSEST = 0.1;
export const FEWEST = 30;

export const smallestStep = (now: () => number, forMs = 20): number => {
  let smallest = Infinity;
  let last = now();
  for (const end = last + forMs; last < end;) {
    const value = now();
    if (value > last) {
      smallest = Math.min(smallest, value - last);
      last = value;
    }
  }
  return smallest;
};

export type Spread = { readonly p50: number; readonly p95: number };
export type Measured =
  | { readonly refused: readonly string[] }
  | {
      readonly frames: number;
      readonly took: Spread;
      readonly stages: Readonly<Record<string, Spread>>;
    };

const spreadOf = (values: readonly number[]): Spread => ({
  p50: nearestRank(values, 0.5),
  p95: nearestRank(values, 0.95),
});

export const measured = (
  traces: readonly Trace[],
  clockStep: number,
  visible: boolean,
): Measured => {
  const refused = [
    ...(clockStep > COARSEST
      ? [`the clock moves in steps of ${clockStep} ms`]
      : []),
    ...(visible ? [] : ["the page is hidden"]),
    ...(traces.length < FEWEST ? [`only ${traces.length} frames`] : []),
    ...(traces.some(({ stages }) => stages.some(([, ms]) => ms < 0))
      ? ["the clock stepped back"]
      : []),
  ];
  if (refused.length > 0) {
    return { refused };
  }
  const names = new Set(
    traces.flatMap(({ stages }) => stages.map(([name]) => name)),
  );
  return {
    frames: traces.length,
    took: spreadOf(traces.map(({ took }) => took)),
    stages: Object.fromEntries(
      [...names].map((name) => [
        name,
        spreadOf(
          traces.flatMap(({ stages }) =>
            stages.filter(([stage]) => stage === name).map(([, ms]) => ms),
          ),
        ),
      ]),
    ),
  };
};
