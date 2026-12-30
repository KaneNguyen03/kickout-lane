import { LADDER, paceOf, type Rung } from "./pace.ts";

export type Arrival<P> = {
  readonly index: number;
  readonly at: number;
  readonly picture: P;
};

export type Task<P> = Arrival<P> & {
  readonly ticket: number;
  readonly run: number;
  readonly rung: Rung;
};

export type StageTime = readonly [stage: string, ms: number];

export type Answer<P, R> = {
  readonly ticket: number;
  readonly picture: P | null;
  readonly stages: readonly StageTime[];
} & ({ readonly result: R } | { readonly failed: string });

export type Stop = "too slow" | "it hangs";

export type Order<P> =
  | { readonly do: "work"; readonly task: Task<P> }
  | { readonly do: "release"; readonly picture: P }
  | { readonly do: "restart" }
  | { readonly do: "stop"; readonly why: Stop };

export type Final = Stop | "the source is gone";

export type Empty =
  "nothing yet" | "hidden" | "too old" | "the clock" | "it failed" | Final;

export type Screen<P, R> =
  | {
      readonly there: true;
      readonly picture: P;
      readonly result: R;
      readonly index: number;
      readonly ticket: number;
      readonly age: number;
      readonly newer: number;
      readonly ended: boolean;
    }
  | { readonly there: false; readonly why: Empty };

export type Counts = {
  readonly captured: number;
  readonly replaced: number;
  readonly discarded: number;
  readonly waiting: number;
  readonly working: number;
  readonly finished: number;
  readonly failed: number;
  readonly lost: number;
  readonly drawn: number;
  readonly missing: number;
  readonly turnedAway: number;
  readonly strays: number;
};

export type Trace = {
  readonly index: number;
  readonly rung: Rung;
  readonly waited: number;
  readonly took: number;
  readonly stages: readonly StageTime[];
};

export type Limits = {
  readonly budget: number;
  readonly stale: number;
  readonly hang: number;
  readonly hangs: number;
  readonly ladder: readonly [Rung, ...Rung[]];
};

export const LIMITS: Limits = {
  budget: 120,
  stale: 1000,
  hang: 3000,
  hangs: 3,
  ladder: LADDER,
};
export const TRACES = 300;

type Orders<P> = readonly Order<P>[];

export type Scheduler<P, R> = {
  readonly limits: Limits;
  readonly arrive: (frame: Arrival<P>, now: number) => Orders<P>;
  readonly answer: (answer: Answer<P, R>, now: number) => Orders<P>;
  readonly tick: (now: number) => Orders<P>;
  readonly hide: (now: number) => Orders<P>;
  readonly show: (now: number) => Orders<P>;
  readonly change: (now: number) => Orders<P>;
  readonly jump: (now: number) => Orders<P>;
  readonly end: (now: number) => Orders<P>;
  readonly gone: (now: number) => Orders<P>;
  readonly screen: (now: number) => Screen<P, R>;
  readonly counts: () => Counts;
  readonly rung: () => Rung;
  readonly timing: () => {
    readonly firstMs: number | null;
    readonly traces: readonly Trace[];
  };
};

type Waiting<P> = Arrival<P> & { readonly ticket: number };
type Working<P> = Waiting<P> & {
  readonly rung: Rung;
  readonly since: number;
  readonly outdated: boolean;
  readonly ofAnotherSource: boolean;
};
type Shown<P, R> = Waiting<P> & { readonly result: R };

export const schedulerOf = <P, R>(
  given: Partial<Limits> = {},
): Scheduler<P, R> => {
  const limits = { ...LIMITS, ...given };
  const pace = paceOf(limits.budget, limits.ladder);
  const count = {
    captured: 0,
    replaced: 0,
    discarded: 0,
    finished: 0,
    failed: 0,
    lost: 0,
    drawn: 0,
    missing: 0,
    turnedAway: 0,
    strays: 0,
  };
  const lostTickets = new Set<number>();
  let waiting: Waiting<P> | null = null;
  let working: Working<P> | null = null;
  let shown: Shown<P, R> | null = null;
  let empty: Empty = "nothing yet";
  let lastIndex: number | null = null;
  let run = 1;
  let hiddenSince: number | null = null;
  let ended = false;
  let final: Final | null = null;
  let failing = false;
  let hangsInARow = 0;
  let firstMs: number | null = null;
  let traces: Trace[] = [];

  const release = (picture: P): Order<P> => ({ do: "release", picture });

  const next = (now: number): Order<P>[] => {
    if (!waiting || working) {
      return [];
    }
    const { ticket, index, at, picture } = waiting;
    const rung = pace.rung();
    waiting = null;
    working = {
      ticket,
      index,
      at,
      picture,
      rung,
      since: now,
      outdated: false,
      ofAnotherSource: false,
    };
    return [{ do: "work", task: { ticket, index, at, picture, run, rung } }];
  };

  const discard = (): Order<P>[] => {
    if (!waiting) {
      return [];
    }
    const { picture } = waiting;
    waiting = null;
    count.discarded += 1;
    return [release(picture)];
  };

  const clear = (why: Empty): Order<P>[] => {
    empty = why;
    if (!shown) {
      return [];
    }
    const { picture } = shown;
    shown = null;
    return [release(picture)];
  };

  const startRun = (why: Empty): Order<P>[] => {
    if (working) {
      working = { ...working, outdated: true };
    }
    run += 1;
    firstMs = null;
    return [...discard(), ...clear(why)];
  };

  const stop = (why: Stop): Order<P>[] => {
    final = why;
    return [...discard(), ...clear(why), { do: "stop", why }];
  };

  const draw = (held: Working<P>, picture: P, result: R): Order<P>[] => {
    const { ticket, index, at } = held;
    const before = clear("nothing yet");
    shown = { ticket, index, at, picture, result };
    count.drawn += 1;
    return before;
  };

  const measure = (
    held: Working<P>,
    stages: readonly StageTime[],
    now: number,
  ): Order<P>[] => {
    const took = now - held.at;
    const waited = held.since - held.at;
    if (took < 0 || waited < 0 || now < held.since) {
      return [];
    }
    if (firstMs === null) {
      firstMs = took;
      return [];
    }
    const trace = { index: held.index, rung: held.rung, waited, took, stages };
    traces = [...traces, trace].slice(-TRACES);
    return pace.observe(took, now) === "too slow" ? stop("too slow") : [];
  };

  return {
    limits,
    arrive: (frame, now) => {
      const { index, at, picture } = frame;
      const old = lastIndex !== null && index <= lastIndex;
      if (hiddenSince !== null || ended || final || old) {
        count.turnedAway += 1;
        return [release(picture)];
      }
      count.missing += lastIndex === null ? 0 : index - lastIndex - 1;
      lastIndex = index;
      count.captured += 1;
      const orders: Order<P>[] = [];
      if (waiting) {
        orders.push(release(waiting.picture));
        count.replaced += 1;
      }
      waiting = { ticket: count.captured, index, at, picture };
      return [...orders, ...next(now)];
    },
    answer: (answer, now) => {
      const held = working;
      if (held?.ticket !== answer.ticket) {
        count.strays += 1;
        return lostTickets.delete(answer.ticket) && answer.picture !== null
          ? [release(answer.picture)]
          : [];
      }
      working = null;
      hangsInARow = 0;
      const orders: Order<P>[] = [];
      count["failed" in answer ? "failed" : "finished"] += 1;
      if (!held.outdated) {
        failing = "failed" in answer;
        empty = failing && !shown ? "it failed" : empty;
      }
      const drawable =
        "result" in answer && !held.outdated && answer.picture !== null;
      if (drawable && answer.picture !== null) {
        orders.push(...draw(held, answer.picture, answer.result));
        orders.push(...measure(held, answer.stages, now));
      } else if (answer.picture !== null) {
        orders.push(release(answer.picture));
      }
      return [...orders, ...next(now)];
    },
    tick: (now) => {
      if (!working || hiddenSince !== null) {
        return [];
      }
      if (now < working.since) {
        working = { ...working, since: now };
      }
      if (now - working.since <= limits.hang) {
        return [];
      }
      count.lost += 1;
      hangsInARow += working.ofAnotherSource ? 0 : 1;
      lostTickets.add(working.ticket);
      working = null;
      firstMs = null;
      const orders: Order<P>[] = [{ do: "restart" }];
      return hangsInARow >= limits.hangs
        ? [...orders, ...stop("it hangs")]
        : [...orders, ...next(now)];
    },
    hide: (now) => {
      hiddenSince ??= now;
      return startRun("hidden");
    },
    show: (now) => {
      pace.rest(Math.max(0, now - (hiddenSince ?? now)));
      hiddenSince = null;
      if (working) {
        working = { ...working, since: now };
      }
      if (empty === "hidden") {
        empty = "nothing yet";
      }
      return [];
    },
    change: () => {
      lastIndex = null;
      ended = false;
      final = null;
      hangsInARow = 0;
      traces = [];
      pace.forget();
      if (working) {
        working = { ...working, ofAnotherSource: true };
      }
      return startRun("nothing yet");
    },
    jump: () => {
      lastIndex = null;
      ended = false;
      return startRun("nothing yet");
    },
    end: () => {
      ended = true;
      return [];
    },
    gone: () => {
      final = "the source is gone";
      return startRun(final);
    },
    screen: (now) => {
      if (hiddenSince !== null) {
        return { there: false, why: "hidden" };
      }
      if (!shown) {
        return { there: false, why: final ?? empty };
      }
      const { picture, result, index, ticket, at } = shown;
      const age = now - at;
      const newer = count.captured - ticket;
      const last = ended && newer === 0;
      if (age < 0) {
        return { there: false, why: "the clock" };
      }
      if (age > limits.stale && !last) {
        return { there: false, why: failing ? "it failed" : "too old" };
      }
      return {
        there: true,
        picture,
        result,
        index,
        ticket,
        age,
        newer,
        ended: last,
      };
    },
    counts: () => ({
      ...count,
      waiting: waiting ? 1 : 0,
      working: working ? 1 : 0,
    }),
    rung: pace.rung,
    timing: () => ({ firstMs, traces }),
  };
};
