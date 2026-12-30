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
      (shown.ended && shown.newer === 0) ||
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
    const { change, jump } = seen.scheduler;
    obey(seen, (random.uniform() < 0.5 ? change : jump)(seen.now));
    camera.index = random.integer(1000);
  } else if (dice < 0.97) {
    const { end, gone } = seen.scheduler;
    obey(seen, (random.uniform() < 0.5 ? end : gone)(seen.now));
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

type Disturb = (seen: Watched) => void;
const jumps: Disturb = (seen) => {
  obey(seen, seen.scheduler.jump(seen.now));
};
const isHiddenFor =
  (ms: number): Disturb =>
  (seen) => {
    obey(seen, seen.scheduler.hide(seen.now));
    seen.now += ms;
    obey(seen, seen.scheduler.show(seen.now));
  };
const stopOf = ({ orders }: Watched) =>
  orders.find((order) => order.do === "stop")?.why ?? "it goes on";

export const steady = (
  line: Line,
  ms: (rung: Rung, now: number) => number,
  forMs: number,
  limits?: Partial<Limits>,
  every = 1000 / 30,
  disturbance: { readonly every: number; readonly does: Disturb } = {
    every: Infinity,
    does: () => undefined,
  },
) => {
  const seen = watch(line, limits);
  const start = seen.now;
  const rungs: { at: number; rung: Rung }[] = [];
  let index = 0;
  let next = start;
  let due = Infinity;
  let disturbed = start;
  while (Math.min(next, due) < start + forMs) {
    if (due <= next) {
      seen.now = due;
      answer(seen);
    } else {
      seen.now = next;
      if (seen.now - disturbed >= disturbance.every) {
        disturbance.does(seen);
        disturbed = seen.now;
        due = Math.max(due, seen.now);
      }
      index += 1;
      obey(seen, seen.scheduler.tick(seen.now));
      arrive(seen, index);
      next = seen.now + every;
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
    name: "three hangs end the line only in a row, and not the time a page was hidden",
    holds: (line) => {
      const seen = watch(line);
      let index = 0;
      const hang = () => {
        index += 1;
        arrive(seen, index);
        seen.now += 3001;
        obey(seen, seen.scheduler.tick(seen.now));
      };
      for (let round = 0; round < 5; round += 1) {
        hang();
        hang();
        index += 1;
        arrive(seen, index);
        seen.now += 40;
        answer(seen);
      }
      holds(
        seen.orders.every((order) => order.do !== "stop"),
        "hangs that are far apart end the line",
      );
      const hidden = watch(line);
      arrive(hidden, 1);
      hidden.now += 100;
      obey(hidden, hidden.scheduler.hide(hidden.now));
      hidden.now += 60_000;
      obey(hidden, hidden.scheduler.tick(hidden.now));
      obey(hidden, hidden.scheduler.show(hidden.now));
      hidden.now += 100;
      obey(hidden, hidden.scheduler.tick(hidden.now));
      holds(
        hidden.scheduler.counts().lost === 0,
        "the time a page was hidden counts as a hang",
      );
    },
  },
  {
    name: "a frame with an old number is turned away",
    holds: (line) => {
      const seen = watch(line);
      [5, 5, 4, 6].forEach((index) => arrive(seen, index));
      const { captured, turnedAway, missing } = seen.scheduler.counts();
      holds(
        captured === 2 && turnedAway === 2 && missing === 0,
        `${captured} taken and ${turnedAway} turned away, not two and two`,
      );
    },
  },
  {
    name: "what is on the screen says its age, and is gone after a second",
    holds: (line) => {
      const seen = watch(line);
      arrive(seen, 0, seen.now - 20);
      answer(seen);
      arrive(seen, 1, seen.now - 10);
      seen.now += 90;
      answer(seen);
      const fresh = seen.scheduler.screen(seen.now + 100);
      holds(fresh.there && fresh.age === 200, "the age is not the frame's");
      arrive(seen, 2);
      arrive(seen, 3);
      const passed = seen.scheduler.screen(seen.now);
      holds(
        passed.there && passed.newer === 2,
        "it does not say how many frames are newer",
      );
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
    name: "nothing of the old source reaches the new one: no word, no hang, no first frame",
    holds: (line) => {
      const failing = watch(line);
      arrive(failing, 1);
      obey(failing, failing.scheduler.change(failing.now));
      answer(failing, failing.working, false);
      const screen = failing.scheduler.screen(failing.now);
      holds(
        !screen.there && screen.why === "nothing yet",
        "the new source is said to have failed",
      );
      const hanging = watch(line);
      const hang = () => {
        hanging.now += 3001;
        obey(hanging, hanging.scheduler.tick(hanging.now));
      };
      [1, 2, 3].forEach((index) => {
        arrive(hanging, index);
        if (index < 3) {
          hang();
        }
      });
      obey(hanging, hanging.scheduler.change(hanging.now));
      hang();
      [1, 2].forEach((index) => {
        arrive(hanging, index);
        hang();
      });
      holds(
        hanging.scheduler.counts().lost === 5 &&
          hanging.orders.every((order) => order.do !== "stop"),
        "a hang of the old source counts against the new one",
      );
      const first = watch(line);
      for (const [index, ms] of [
        [1, 40],
        [2, 40],
      ] as const) {
        arrive(first, index);
        first.now += ms;
        answer(first);
      }
      obey(first, first.scheduler.change(first.now));
      for (const [index, ms] of [
        [1, 800],
        [2, 40],
      ] as const) {
        arrive(first, index);
        first.now += ms;
        answer(first);
      }
      const { firstMs, traces } = first.scheduler.timing();
      holds(
        firstMs === 800 && traces.every(({ took }) => took < 100),
        `the new run's first frame lies among the others, and ${firstMs} ms is said to be the first`,
      );
    },
  },
  {
    name: "a film that loops and a page hidden now and then do not hide a dead worker",
    holds: (line) => {
      const never = () => Infinity;
      for (const [what, every, does] of [
        ["a film of 3.9 s that loops", 3900, jumps],
        ["a film of 2.7 s that loops", 2700, jumps],
        ["a film of 9 s that loops", 9000, jumps],
        ["a page hidden every 5 s", 5000, isHiddenFor(500)],
        ["a page hidden every 8 s", 8000, isHiddenFor(500)],
      ] as const) {
        const { seen } = steady(line, never, 60_000, {}, 1000 / 30, {
          every,
          does,
        });
        holds(
          stopOf(seen) === "it hangs" && seen.scheduler.counts().lost === 3,
          `${what}: ${stopOf(seen)} after ${seen.scheduler.counts().lost} hangs`,
        );
      }
    },
  },
  {
    name: "a film that loops steps down, and says that it is too slow",
    holds: (line) => {
      const { seen, rungs } = steady(line, () => 300, 120_000, {}, 1000 / 30, {
        every: 3900,
        does: jumps,
      });
      holds(rungs.length === 4, `${rungs.length - 1} steps down, not 3`);
      const { length } = seen.scheduler.timing().traces;
      holds(length > 60, `${length} frames are left to measure`);
      holds(stopOf(seen) === "too slow", stopOf(seen));
      jumps(seen);
      const after = seen.scheduler.screen(seen.now);
      holds(
        !after.there && after.why === "too slow",
        "a jump makes it forget that it stopped",
      );
      obey(seen, seen.scheduler.change(seen.now));
      const { captured } = seen.scheduler.counts();
      arrive(seen, 1);
      holds(
        seen.scheduler.counts().captured === captured + 1 &&
          seen.working?.index === 1,
        "a new source does not revive a line that has stopped",
      );
    },
  },
  {
    name: "the seconds that a page is hidden are no calm ones, and those before it are kept",
    holds: (line) => {
      const calmBefore = (every: number, hidden: number) => {
        const { rungs } = steady(
          line,
          (rung) => (rung.crops === 2 ? 150 : 20),
          30_000,
          {},
          1000 / 30,
          { every, does: isHiddenFor(hidden) },
        );
        const [, down, up] = rungs;
        return (up?.at ?? Infinity) - (down?.at ?? 0);
      };
      const never = calmBefore(Infinity, 0);
      const often = calmBefore(3000, 1000);
      holds(never < 7000, `it goes up after ${never} ms`);
      holds(often > never + 900, "the hidden seconds count as calm");
      holds(often < never + 4000, "every hidden second begins the calm anew");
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
      obey(seen, seen.scheduler.hide(seen.now));
      obey(seen, seen.scheduler.show(seen.now));
      holds(
        !seen.scheduler.screen(seen.now).there,
        "the end outlives a hidden page",
      );
    },
  },
  {
    name: "a result that was gone does not come back when the source ends",
    holds: (line) => {
      const failing = watch(line);
      arrive(failing, 1);
      answer(failing);
      for (let index = 2; index <= 60; index += 1) {
        failing.now += 1000;
        arrive(failing, index);
        answer(failing, failing.working, false);
      }
      obey(failing, failing.scheduler.end(failing.now));
      const failed = failing.scheduler.screen(failing.now);
      holds(
        !failed.there && failed.why === "it failed",
        "a minute-old result is back",
      );
      const { seen: slow } = steady(line, () => 1200, 10_000, {
        budget: Infinity,
      });
      obey(slow, slow.scheduler.end(slow.now));
      while (slow.working) {
        holds(
          !slow.scheduler.screen(slow.now).there,
          "a result that is not the last is shown after its second",
        );
        slow.now += 1200;
        answer(slow);
      }
      const last = slow.scheduler.screen(slow.now + 60_000);
      holds(
        last.there && last.ended && last.newer === 0,
        "the last frame of a slow line does not stay",
      );
    },
  },
  {
    name: "a source that is gone leaves nothing on the screen, and says so",
    holds: (line) => {
      const seen = watch(line);
      [1, 2, 3].forEach((index) => arrive(seen, index));
      answer(seen);
      obey(seen, seen.scheduler.gone(seen.now));
      const screen = seen.scheduler.screen(seen.now);
      holds(
        !screen.there && screen.why === "the source is gone",
        "it does not say that the source is gone",
      );
      answer(seen);
      holds(
        !seen.scheduler.screen(seen.now).there,
        "the answer of a source that is gone is drawn",
      );
      arrive(seen, 4);
      holds(seen.scheduler.counts().captured === 3, "it still takes frames");
      check(seen);
      const ended = watch(line);
      arrive(ended, 1);
      answer(ended);
      obey(ended, ended.scheduler.end(ended.now));
      obey(ended, ended.scheduler.gone(ended.now));
      const after = ended.scheduler.screen(ended.now);
      holds(
        !after.there && after.why === "the source is gone",
        "a source that has ended can no longer be gone",
      );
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
      const { rungs: rare } = steady(
        line,
        (rung) => (rung.crops === 2 ? 150 : 20),
        60_000,
        {},
        250,
      );
      const [, down, again] = rare;
      holds(
        down !== undefined && again !== undefined,
        "a camera of four a second moves no step",
      );
      holds(
        (again?.at ?? 0) - (down?.at ?? 0) > 12_000,
        "it goes up on five seconds of a window that is not full",
      );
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
      const hung = watch(line);
      for (const [index, ms] of [
        [1, 40],
        [2, 3001],
        [3, 900],
        [4, 40],
      ] as const) {
        arrive(hung, index);
        hung.now += ms;
        obey(hung, hung.scheduler.tick(hung.now));
        answer(hung);
      }
      const { firstMs: again, traces: later } = hung.scheduler.timing();
      holds(
        again === 900 && later.every(({ took }) => took < 100),
        "after a restart the first frame lies among the others",
      );
    },
  },
];
