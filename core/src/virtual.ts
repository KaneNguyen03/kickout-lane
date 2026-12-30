import { answeringWith, type Inspect } from "./clock.ts";
import type { Rung } from "./pace.ts";
import {
  schedulerOf,
  type Answer,
  type Arrival,
  type Counts,
  type Limits,
  type Order,
  type Task,
} from "./schedule.ts";
import { FRAME } from "./scene.ts";
import type { Plan } from "./sequence.ts";

export type Cost<P> = (stage: string, task: Task<P>) => number;

export type Entry<R> = {
  readonly at: number;
  readonly index: number;
} & (
  | { readonly did: "work"; readonly rung: Rung; readonly run: number }
  | { readonly did: "draw"; readonly result: R; readonly age: number }
  | { readonly did: "fail"; readonly why: string }
  | { readonly did: "lose" }
  | { readonly did: "stop"; readonly why: string }
);

type Event<P, R> = {
  readonly at: number;
  readonly answer: Answer<P, R> | null;
};

export const arrivalsOf = (plan: Plan): readonly Arrival<number>[] =>
  plan.dropped.flatMap((dropped, index) =>
    dropped ? [] : [{ index, at: (index * 1000) / FRAME.fps, picture: index }],
  );

export const play = async <P, R>({
  frames,
  freshInspector,
  cost,
  limits = {},
}: {
  readonly frames: Iterable<Arrival<P>>;
  readonly freshInspector: () => Inspect<P, R>;
  readonly cost: Cost<P>;
  readonly limits?: Partial<Limits>;
}): Promise<{ readonly log: readonly Entry<R>[]; readonly counts: Counts }> => {
  const scheduler = schedulerOf<P, R>(limits);
  const { hang } = scheduler.limits;
  const log: Entry<R>[] = [];
  const inspector = { at: 0, task: null as Task<P> | null };
  const next: { event: Event<P, R> | null } = { event: null };
  let now = 0;
  const answering = answeringWith(freshInspector, {
    now: () => inspector.at,
    spend: (stage) => {
      inspector.at += inspector.task ? cost(stage, inspector.task) : 0;
    },
  });
  const indexAtWork = () => inspector.task?.index ?? 0;

  const obey = async (orders: readonly Order<P>[]) => {
    for (const order of orders) {
      if (order.do === "work") {
        const { index, rung, run } = order.task;
        log.push({ at: now, index, did: "work", rung, run });
        inspector.task = order.task;
        inspector.at = now;
        const answer = await answering.answer(order.task);
        next.event =
          inspector.at - now > hang
            ? { at: now + hang + 1, answer: null }
            : { at: inspector.at, answer };
      } else if (order.do === "restart") {
        log.push({ at: now, index: indexAtWork(), did: "lose" });
        answering.forget();
      } else if (order.do === "stop") {
        log.push({
          at: now,
          index: indexAtWork(),
          did: "stop",
          why: order.why,
        });
      }
    }
  };

  const deliver = async (answer: Answer<P, R>) => {
    const index = indexAtWork();
    const orders = scheduler.answer(answer, now);
    const screen = scheduler.screen(now);
    if ("failed" in answer) {
      log.push({ at: now, index, did: "fail", why: answer.failed });
    } else if (screen.there && screen.ticket === answer.ticket) {
      const { result, age } = screen;
      log.push({ at: now, index, did: "draw", result, age });
    }
    await obey(orders);
  };

  const settle = async (until: number) => {
    while (next.event && next.event.at <= until) {
      const { at, answer } = next.event;
      next.event = null;
      now = Math.max(now, at);
      await (answer ? deliver(answer) : obey(scheduler.tick(now)));
    }
  };

  for (const frame of frames) {
    await settle(frame.at);
    now = Math.max(now, frame.at);
    await obey(scheduler.arrive(frame, now));
  }
  scheduler.end(now);
  await settle(Infinity);
  return { log, counts: scheduler.counts() };
};
