import {
  streamOf,
  type Answer,
  type Arrival,
  type Limits,
  type Order,
  type Random,
  type Rung,
  type Scheduler,
  type Task,
} from "@kickout-lane/core";

export type Line = {
  readonly schedulerOf: (
    limits?: Partial<Limits>,
  ) => Scheduler<Picture, string>;
};

export type Picture = { readonly name: string };

export const EVENTS = 400;
export const SCRIPTS = 60;

type Held = "waiting" | "working" | "shown" | "lost" | "gone";

type Watched = {
  readonly scheduler: Scheduler<Picture, string>;
  readonly held: Map<string, Held>;
  readonly tasks: Task<Picture>[];
  readonly drawn: { ticket: number; index: number; run: number }[];
  readonly orders: Order<Picture>[];
  now: number;
  working: Task<Picture> | null;
};

const fail = (what: string): never => {
  throw new Error(what);
};
const holds = (truth: boolean, what: string) => {
  if (!truth) {
    fail(what);
  }
};

const watch = (line: Line, limits?: Partial<Limits>): Watched => ({
  scheduler: line.schedulerOf(limits),
  held: new Map(),
  tasks: [],
  drawn: [],
  orders: [],
  now: 1000,
  working: null,
});

const obey = (seen: Watched, orders: readonly Order<Picture>[]) => {
  for (const order of orders) {
    seen.orders.push(order);
    if (order.do === "work") {
      holds(seen.working === null, "a second frame is given out at once");
      seen.working = order.task;
      seen.tasks.push(order.task);
      seen.held.set(order.task.picture.name, "working");
    } else if (order.do === "release") {
      const was = seen.held.get(order.picture.name);
      holds(was !== undefined && was !== "gone", "a picture is let go twice");
      holds(
        was !== "working" || seen.working?.picture !== order.picture,
        "a picture is let go while it is worked on",
      );
      seen.held.set(order.picture.name, "gone");
    } else if (order.do === "restart") {
      if (seen.working) {
        seen.held.set(seen.working.picture.name, "lost");
      }
      seen.working = null;
    }
  }
};

export const arrive = (seen: Watched, index: number, at = seen.now) => {
  const picture = { name: `${seen.held.size}: frame ${index}` };
  seen.held.set(picture.name, "waiting");
  const frame: Arrival<Picture> = { index, at, picture };
  obey(seen, seen.scheduler.arrive(frame, seen.now));
  return frame;
};

const answerTo = (task: Task<Picture>, ok = true): Answer<Picture, string> => ({
  ticket: task.ticket,
  picture: task.picture,
  stages: [["stand-in", 1]],
  ...(ok ? { result: task.picture.name } : { failed: "stand-in: it threw" }),
});

export const answer = (
  seen: Watched,
  task: Task<Picture> | null = seen.working,
  ok = true,
) => {
  if (!task) {
    return;
  }
  const awaited = seen.working?.ticket === task.ticket;
  if (awaited) {
    seen.working = null;
    seen.held.set(task.picture.name, "shown");
  }
  obey(seen, seen.scheduler.answer(answerTo(task, ok), seen.now));
  const screen = seen.scheduler.screen(seen.now);
  if (awaited && screen.there && screen.ticket === task.ticket) {
    seen.drawn.push({
      ticket: task.ticket,
      index: screen.index,
      run: task.run,
    });
  }
};

const check = (seen: Watched) => {
  const { counts, screen } = seen.scheduler;
  const n = counts();
  holds(n.waiting <= 1 && n.working <= 1, "the queue holds two");
  holds(
    n.working === (seen.working ? 1 : 0),
    "the count of frames at work is wrong",
  );
  holds(
    n.captured ===
      n.replaced +
        n.discarded +
        n.waiting +
        n.working +
        n.finished +
        n.failed +
        n.lost,
    `a frame is not accounted for: ${JSON.stringify(n)}`,
  );
  holds(
    n.waiting === 0 || n.working === 1,
    "a frame waits while nothing is at work",
  );
  const shown = screen(seen.now);
  if (shown.there) {
    holds(
      shown.result === shown.picture.name &&
        shown.picture.name.endsWith(`frame ${shown.index}`),
      "a result is shown on another picture, or under another number",
    );
    holds(
      seen.held.get(shown.picture.name) === "shown",
      "a picture on the screen was let go",
    );
    holds(
      shown.ended ||
        (shown.age >= 0 && shown.age <= seen.scheduler.limits.stale),
      `the screen shows a result ${shown.age} ms old`,
    );
  }
  const kept = [...seen.held.values()].filter(
    (state) => state !== "gone" && state !== "lost",
  ).length;
  holds(kept <= 3, `${kept} pictures are kept at once`);
};

export const neverOlder = (seen: Watched) => {
  seen.drawn.forEach(({ ticket }, i) => {
    const before = seen.drawn[i - 1];
    holds(
      !before || ticket > before.ticket,
      "a frame older than one already drawn is drawn",
    );
  });
};

const eventOf = (random: Random, seen: Watched, camera: { index: number }) => {
  const dice = random.uniform();
  const last = seen.tasks[seen.tasks.length - 1] ?? null;
  const older =
    seen.tasks[random.integer(Math.max(1, seen.tasks.length))] ?? null;
  if (dice < 0.5) {
    camera.index += random.uniform() < 0.1 ? 1 + random.integer(4) : 1;
    arrive(seen, camera.index, seen.now - random.between(0, 5));
  } else if (dice < 0.8) {
    answer(seen, seen.working, random.uniform() > 0.1);
  } else if (dice < 0.84) {
    answer(seen, last);
  } else if (dice < 0.88) {
    answer(seen, older);
  } else if (dice < 0.93) {
    obey(seen, seen.scheduler.tick(seen.now));
  } else if (dice < 0.95) {
    obey(seen, seen.scheduler.hide(seen.now));
    seen.now += random.between(0, 60_000);
    obey(seen, seen.scheduler.show(seen.now));
  } else if (dice < 0.96) {
    obey(seen, seen.scheduler.change(seen.now));
    camera.index = random.integer(1000);
  } else if (dice < 0.97) {
    obey(seen, seen.scheduler.end(seen.now));
  } else if (dice < 0.98) {
    seen.now -= random.between(0, 2000);
  } else {
    seen.now += random.between(0, 4000);
  }
  seen.now += random.between(0, 60);
};

const scripted = (line: Line) => {
  for (let script = 0; script < SCRIPTS; script += 1) {
    const random = streamOf("schedule", script);
    const seen = watch(line);
    const camera = { index: 0 };
    for (let step = 0; step < EVENTS; step += 1) {
      try {
        eventOf(random, seen, camera);
        check(seen);
        neverOlder(seen);
      } catch (error) {
        fail(
          `script ${script}, event ${step}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }
};

export const steady = (
  line: Line,
  ms: (rung: Rung, now: number) => number,
  forMs: number,
  limits?: Partial<Limits>,
  every = 1000 / 30,
) => {
  const seen = watch(line, limits);
  const start = seen.now;
  const rungs: { at: number; rung: Rung }[] = [];
  let index = 0;
  let next = start;
  let due = Infinity;
  while (Math.min(next, due) < start + forMs) {
    if (due <= next) {
      seen.now = due;
      answer(seen);
    } else {
      seen.now = next;
      index += 1;
      arrive(seen, index);
      next += every;
    }
    const task = seen.tasks[seen.tasks.length - 1];
    if (seen.working && task === seen.working) {
      if (due <= seen.now || due === Infinity) {
        due = seen.now + ms(task.rung, seen.now);
      }
    } else {
      due = Infinity;
    }
    if (task && rungs[rungs.length - 1]?.rung !== task.rung) {
      rungs.push({ at: seen.now - start, rung: task.rung });
    }
    check(seen);
  }
  neverOlder(seen);
  return { seen, rungs };
};

export type Property = {
  readonly name: string;
  readonly holds: (line: Line) => void;
};

export const properties: readonly Property[] = [
  {
    name: "in any order of events: one waits, one is at work, every frame is counted, every picture is let go once",
    holds: scripted,
  },
  {
    name: "the newest frame waits, and each one it replaces is counted",
    holds: (line) => {
      const seen = watch(line);
      [1, 2, 3, 4].forEach((index) => arrive(seen, index));
      holds(
        seen.scheduler.counts().replaced === 2,
        "two were replaced, not counted so",
      );
      answer(seen);
      holds(seen.working?.index === 4, "the newest frame is not the next");
    },
  },
  {
    name: "a frame that never arrived is missing, and one that was replaced is not",
    holds: (line) => {
      const seen = watch(line);
      [1, 2, 5, 6].forEach((index) => arrive(seen, index));
      const { missing, replaced, captured } = seen.scheduler.counts();
      holds(missing === 2, `2 never arrived, ${missing} are said to`);
      holds(replaced === 2 && captured === 4, "the replaced are miscounted");
    },
  },
  {
    name: "an answer that nobody waits for is not drawn",
    holds: (line) => {
      const seen = watch(line);
      arrive(seen, 1);
      const first = seen.working;
      seen.now += 3500;
      obey(seen, seen.scheduler.tick(seen.now));
      arrive(seen, 2);
      const second = seen.working;
      holds(second !== null && second !== first, "the hung frame blocks all");
      seen.now += 50;
      answer(seen, first);
      holds(
        !seen.scheduler.screen(seen.now).there,
        "the late answer is drawn while another frame is at work",
      );
      answer(seen, second);
      const screen = seen.scheduler.screen(seen.now);
      holds(
        screen.there && screen.index === 2,
        "the right answer is not drawn",
      );
      answer(seen, second);
      check(seen);
      holds(seen.scheduler.counts().strays === 2, "two strays, not counted so");
    },
  },
  {
    name: "a stage that throws costs its frame and no more",
    holds: (line) => {
      const seen = watch(line);
      [1, 2].forEach((index) => arrive(seen, index));
      answer(seen, seen.working, false);
      holds(seen.working?.index === 2, "the line stands still after a throw");
      seen.now += 40;
      answer(seen);
      const { failed, finished } = seen.scheduler.counts();
      holds(failed === 1 && finished === 1, "the failure is miscounted");
    },
  },
  {
    name: "a stage that hangs is given up, and the third in a row ends the line",
    holds: (line) => {
      const seen = watch(line);
      for (let index = 1; index <= 12; index += 1) {
        arrive(seen, index);
        seen.now += 1100;
        obey(seen, seen.scheduler.tick(seen.now));
      }
      const restarts = seen.orders.filter((order) => order.do === "restart");
      const stops = seen.orders.filter((order) => order.do === "stop");
      holds(restarts.length === 3, `${restarts.length} restarts, not 3`);
      holds(stops.length === 1, "the line does not say that it stops");
      const screen = seen.scheduler.screen(seen.now);
      holds(!screen.there && screen.why === "it hangs", "it does not say why");
    },
  },
  {
    name: "what is on the screen says its age, and is gone after a second",
    holds: (line) => {
      const seen = watch(line);
      arrive(seen, 1, seen.now - 10);
      seen.now += 90;
      answer(seen);
      const fresh = seen.scheduler.screen(seen.now + 100);
      holds(fresh.there && fresh.age === 200, "the age is not the frame's");
      const old = seen.scheduler.screen(seen.now + 1000);
      holds(!old.there && old.why === "too old", "an old result stays");
    },
  },
  {
    name: "a page hidden for a minute comes back with nothing on the screen and nothing of before",
    holds: (line) => {
      const seen = watch(line);
      [1, 2, 3].forEach((index) => arrive(seen, index));
      answer(seen);
      const { run } = seen.working ?? fail("nothing at work");
      obey(seen, seen.scheduler.hide(seen.now));
      holds(!seen.scheduler.screen(seen.now).there, "it is drawn while hidden");
      seen.now += 60_000;
      obey(seen, seen.scheduler.show(seen.now));
      holds(
        !seen.scheduler.screen(seen.now).there,
        "the minute-old one is back",
      );
      answer(seen);
      holds(
        !seen.scheduler.screen(seen.now).there,
        "a frame from before the minute is drawn after it",
      );
      arrive(seen, 4);
      holds(
        seen.working?.run === run + 1,
        "the inspector is not told to forget",
      );
      seen.now += 50;
      answer(seen);
      holds(seen.scheduler.screen(seen.now).there, "the line does not go on");
      check(seen);
    },
  },
  {
    name: "a change of the source clears the screen, and the old source's answer is not drawn on the new one",
    holds: (line) => {
      const seen = watch(line);
      [500, 501, 502].forEach((index) => arrive(seen, index));
      answer(seen);
      const { run } = seen.working ?? fail("nothing at work");
      obey(seen, seen.scheduler.change(seen.now));
      holds(!seen.scheduler.screen(seen.now).there, "the old picture stays");
      arrive(seen, 1);
      seen.now += 50;
      answer(seen);
      holds(
        !seen.scheduler.screen(seen.now).there,
        "the old source's answer is drawn",
      );
      holds(
        seen.working?.run === run + 1,
        "the inspector is not told to forget",
      );
      holds(seen.scheduler.counts().missing === 0, "a new count is no gap");
      seen.now += 50;
      answer(seen);
      const screen = seen.scheduler.screen(seen.now);
      holds(screen.there && screen.index === 1, "the new source is not shown");
    },
  },
  {
    name: "a source that ends: its last frame is worked, drawn and stays",
    holds: (line) => {
      const seen = watch(line);
      [1, 2].forEach((index) => arrive(seen, index));
      obey(seen, seen.scheduler.end(seen.now));
      answer(seen);
      holds(seen.working?.index === 2, "the last frame is not worked");
      seen.now += 50;
      answer(seen);
      const screen = seen.scheduler.screen(seen.now + 60_000);
      holds(
        screen.there && screen.ended && screen.index === 2,
        "the end is not shown as the end",
      );
      arrive(seen, 3);
      holds(seen.scheduler.counts().captured === 2, "a frame after the end");
    },
  },
  {
    name: "a clock that steps back shows nothing of a negative age, and moves no step",
    holds: (line) => {
      const seen = watch(line);
      arrive(seen, 1);
      seen.now += 50;
      answer(seen);
      const back = seen.scheduler.screen(seen.now - 100);
      holds(
        !back.there && back.why === "the clock",
        "a result from the future",
      );
      const { rungs, seen: later } = steady(
        line,
        (_, now) => (now % 700 < 20 ? -50 : 60),
        8e3,
      );
      holds(
        later.scheduler.timing().traces.every(({ took }) => took >= 0),
        "a time that ran backwards is counted",
      );
      holds(rungs.length === 1, "a step on times that ran backwards");
    },
  },
  {
    name: "over budget it steps down in the order that was measured, and stops when the last step misses",
    holds: (line) => {
      const { rungs, seen } = steady(line, () => 200, 60_000);
      holds(
        rungs.map(({ rung }) => `${rung.width}/${rung.crops}`).join(" ") ===
          "416/2 416/1 320/1 256/1",
        `the order is ${JSON.stringify(rungs)}`,
      );
      const screen = seen.scheduler.screen(seen.now);
      holds(!screen.there && screen.why === "too slow", "it does not say why");
      holds(
        seen.orders.filter((order) => order.do === "stop").length === 1,
        "it stops more than once",
      );
      obey(seen, seen.scheduler.hide(seen.now));
      obey(seen, seen.scheduler.show(seen.now));
      const later = seen.scheduler.screen(seen.now);
      holds(
        !later.there && later.why === "too slow",
        "it forgets why it stopped",
      );
      const { captured } = seen.scheduler.counts();
      arrive(seen, 1e6);
      holds(
        seen.scheduler.counts().captured === captured,
        "a stopped line takes frames",
      );
    },
  },
  {
    name: "it goes back up after five calm seconds and not before",
    holds: (line) => {
      const { rungs } = steady(
        line,
        (_, now) => (now < 6000 ? 150 : 20),
        60_000,
      );
      const top = rungs.map(({ rung }) => rung.crops);
      holds(top[0] === 2 && top[1] === 1, "it did not step down first");
      const up = rungs.find(({ rung }, i) => i > 0 && rung.crops === 2);
      holds(up !== undefined, "it never goes back up");
      const { rungs: middle } = steady(
        line,
        (rung) => (rung.crops === 2 ? 150 : 60),
        60_000,
      );
      holds(middle.length === 2, "it goes up from over 60 % of the budget");
    },
  },
  {
    name: "two hiccups move no step, and a tenth of slow frames does",
    holds: (line) => {
      const slowEvery = (frames: number) => {
        let frame = 0;
        return steady(
          line,
          () => {
            frame += 1;
            return frame % frames < 2 ? 160 : 30;
          },
          60_000,
        ).rungs.length;
      };
      holds(slowEvery(40) === 1, "two slow frames in forty moved a step");
      holds(slowEvery(20) > 1, "a tenth of slow frames moved none");
    },
  },
  {
    name: "it does not swing: a step that failed is tried half as often each time",
    holds: (line) => {
      const { rungs } = steady(
        line,
        (rung) => (rung.crops === 2 ? 130 : 25),
        600_000,
      );
      const tries = rungs.filter(({ rung }) => rung.crops === 2).length - 1;
      holds(tries >= 2, `it gives up for good after ${tries}`);
      holds(tries <= 7, `${tries} times up and down in ten minutes`);
    },
  },
  {
    name: "the first frame of the inspector stands apart and moves no step",
    holds: (line) => {
      let first = true;
      const { seen, rungs } = steady(
        line,
        () => {
          const ms = first ? 900 : 40;
          first = false;
          return ms;
        },
        10_000,
      );
      holds(rungs.length === 1, "the first frame moved a step");
      const { firstMs, traces } = seen.scheduler.timing();
      holds(firstMs === 900, `the first frame is said to take ${firstMs} ms`);
      holds(
        traces.every(({ took }) => took < 100),
        "the first frame lies among the others",
      );
    },
  },
];
