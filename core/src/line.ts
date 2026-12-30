import { answeringWith, type Clock, type Inspect } from "./clock.ts";
import {
  schedulerOf,
  type Answer,
  type Arrival,
  type Limits,
  type Order,
  type Scheduler,
  type Stop,
  type Task,
} from "./schedule.ts";

export type Engine<P> = {
  readonly send: (task: Task<P>) => void;
  readonly restart: () => void;
};

export type EngineFor<P, R> = (
  answered: (answer: Answer<P, R>) => void,
) => Engine<P>;

export const onThisThread =
  <P, R>(freshInspector: () => Inspect<P, R>, clock: Clock): EngineFor<P, R> =>
  (answered) => {
    let answering = answeringWith(freshInspector, clock);
    return {
      send: (task) => {
        void answering.answer(task).then(answered);
      },
      restart: () => {
        answering = answeringWith(freshInspector, clock);
      },
    };
  };

export type Line<P, R> = Pick<
  Scheduler<P, R>,
  "counts" | "rung" | "timing" | "limits"
> & {
  readonly arrive: (frame: Arrival<P>) => void;
  readonly tick: () => void;
  readonly hide: () => void;
  readonly show: () => void;
  readonly change: () => void;
  readonly jump: () => void;
  readonly end: () => void;
  readonly gone: () => void;
  readonly screen: () => ReturnType<Scheduler<P, R>["screen"]>;
};

export const lineOf = <P, R>({
  engineFor,
  now,
  release,
  stopped,
  limits = {},
}: {
  readonly engineFor: EngineFor<P, R>;
  readonly now: () => number;
  readonly release: (picture: P) => void;
  readonly stopped: (why: Stop) => void;
  readonly limits?: Partial<Limits>;
}): Line<P, R> => {
  const scheduler = schedulerOf<P, R>(limits);
  const obey = (orders: readonly Order<P>[]) => {
    for (const order of orders) {
      if (order.do === "work") {
        engine.send(order.task);
      } else if (order.do === "release") {
        release(order.picture);
      } else if (order.do === "restart") {
        engine.restart();
      } else {
        stopped(order.why);
      }
    }
  };
  const engine = engineFor((answer) => {
    obey(scheduler.answer(answer, now()));
  });
  return {
    limits: scheduler.limits,
    counts: scheduler.counts,
    rung: scheduler.rung,
    timing: scheduler.timing,
    screen: () => scheduler.screen(now()),
    arrive: (frame) => {
      obey(scheduler.arrive(frame, now()));
    },
    tick: () => {
      obey(scheduler.tick(now()));
    },
    hide: () => {
      obey(scheduler.hide(now()));
    },
    show: () => {
      obey(scheduler.show(now()));
    },
    change: () => {
      obey(scheduler.change(now()));
    },
    jump: () => {
      obey(scheduler.jump(now()));
    },
    end: () => {
      obey(scheduler.end(now()));
    },
    gone: () => {
      obey(scheduler.gone(now()));
    },
  };
};
