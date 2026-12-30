import {
  arrivalsOf,
  lineOf,
  measured,
  onThisThread,
  play,
  smallestStep,
  streamOf,
  takeTurns,
  type Arrival,
  type EngineFor,
  type Inspect,
  type Line,
} from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { planFor } from "../sequences/make.ts";
import { now } from "../sequences/system.ts";
import { readsItsNumber, remembers } from "./stand-ins.ts";

type Picture = { readonly name: number };
const pictures = (count: number, every: number, from = 1) =>
  Array.from({ length: count }, (_, i): Arrival<number> => ({
    index: from + i,
    at: i * every,
    picture: from + i,
  }));

const lineWith = (
  inspect: () => Inspect<Picture, number>,
  clock: { at: number },
  wrap: (
    engineFor: EngineFor<Picture, number>,
  ) => EngineFor<Picture, number> = (engineFor) => engineFor,
) => {
  const released: number[] = [];
  const stops: string[] = [];
  const line: Line<Picture, number> = lineOf<Picture, number>({
    engineFor: wrap(onThisThread(inspect, { now: () => clock.at })),
    now: () => clock.at,
    release: ({ name }) => released.push(name),
    stopped: (why) => stops.push(why),
  });
  const arrive = (index: number) => {
    line.arrive({ index, at: clock.at, picture: { name: index } });
  };
  return { line, released, stops, arrive };
};
const settled = async () => {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
};
const reads: () => Inspect<Picture, number> =
  () =>
  ({ picture }, stage) =>
    stage("read", () => picture.name);

describe("the line on the page's own thread", () => {
  it("works a frame, draws it, and gives the picture before it back", async () => {
    const clock = { at: 0 };
    const { line, released, arrive } = lineWith(reads, clock);
    for (const index of [1, 2, 3]) {
      arrive(index);
      clock.at += 30;
      await settled();
    }
    expect(line.screen()).toMatchObject({ there: true, index: 3, result: 3 });
    expect(released).toEqual([1, 2]);
  });

  it("goes on after a stage that throws, and names it", async () => {
    const clock = { at: 0 };
    const throws: () => Inspect<Picture, number> =
      () =>
      async ({ picture }, stage) => {
        await stage("gate", () => 0);
        return stage("locate", () => {
          if (picture.name < 3) {
            throw new Error("no cloth");
          }
          return picture.name;
        });
      };
    const { line, arrive } = lineWith(throws, clock);
    arrive(1);
    await settled();
    expect(line.screen()).toEqual({ there: false, why: "it failed" });
    arrive(2);
    arrive(3);
    await settled();
    expect(line.screen()).toMatchObject({ index: 3 });
    expect(line.counts()).toMatchObject({ failed: 2, finished: 1 });
  });

  it("gives a hung stage up, and its late answer changes nothing", async () => {
    const clock = { at: 0 };
    const late: ((value: number) => void)[] = [];
    const hangs: () => Inspect<Picture, number> =
      () =>
      ({ picture }, stage) =>
        stage("verify", () =>
          picture.name === 1
            ? new Promise<number>((resolve) => late.push(resolve))
            : picture.name,
        );
    const { line, released, arrive } = lineWith(hangs, clock);
    arrive(1);
    arrive(2);
    await settled();
    clock.at = 3001;
    line.tick();
    await settled();
    arrive(3);
    await settled();
    expect(line.screen()).toMatchObject({ index: 3 });
    late.forEach((resolve) => {
      resolve(1);
    });
    await settled();
    expect(line.screen()).toMatchObject({ index: 3, result: 3 });
    expect(line.counts()).toMatchObject({ lost: 1, strays: 1 });
    expect(released).toEqual([2, 1]);
  });

  it("takes the first of two answers", async () => {
    const clock = { at: 0 };
    const { line, released, arrive } = lineWith(
      reads,
      clock,
      (engineFor) => (answered) =>
        engineFor((answer) => {
          answered(answer);
          answered(answer);
        }),
    );
    [1, 2, 3].forEach(arrive);
    await settled();
    expect(line.counts()).toMatchObject({ drawn: 2, strays: 2, replaced: 1 });
    expect(line.screen()).toMatchObject({ index: 3, result: 3 });
    expect(released).toEqual([2, 1]);
  });

  it("gives every frame one answer when real stages take real time", async () => {
    const released: number[] = [];
    const line = lineOf<Picture, number>({
      engineFor: onThisThread(reads, { now }),
      now,
      release: ({ name }) => released.push(name),
      stopped: () => undefined,
    });
    for (let index = 1; index <= 200; index += 1) {
      line.arrive({ index, at: now(), picture: { name: index } });
      if (index % 3 === 0) {
        await settled();
      }
    }
    await settled();
    const { captured, replaced, finished, drawn } = line.counts();
    expect(captured).toBe(200);
    expect(replaced + finished).toBe(200);
    expect(drawn).toBe(finished);
    expect(new Set(released).size).toBe(199);
  });
});

describe("an inspector starts anew with every run", () => {
  it("carries nothing it knew of the old source to the new one", async () => {
    const clock = { at: 0 };
    const { line, arrive } = lineWith(() => remembers<Picture>(), clock);
    [1, 2, 3].forEach(arrive);
    await settled();
    expect(line.screen()).toMatchObject({ result: 2 });
    line.change();
    arrive(1);
    await settled();
    expect(line.screen()).toMatchObject({ index: 1, result: 1 });
    line.hide();
    line.show();
    arrive(2);
    await settled();
    expect(line.screen()).toMatchObject({ index: 2, result: 1 });
  });
});

describe("the virtual clock", () => {
  const jitter = (wait: () => Promise<void>) =>
    play({
      frames: pictures(300, 1000 / 30),
      freshInspector: () => async (task, stage) => {
        await wait();
        return readsItsNumber(task, stage);
      },
      cost: (stage, { index }) =>
        streamOf("cost", stage, index).between(5, stage === "verify" ? 90 : 30),
    });

  it("plays the same frames to the same decisions, however long the machine takes", async () => {
    const quick = await jitter(async () => undefined);
    let turns = 0;
    const slow = await jitter(async () => {
      turns = (turns + 7) % 11;
      for (let i = 0; i < turns; i += 1) {
        await Promise.resolve();
      }
    });
    expect(slow).toEqual(quick);
    expect(quick.counts.replaced).toBeGreaterThan(50);
  });

  it("knows a frame that a sequence dropped from one that was too late", async () => {
    const [entry] = entriesOf("test");
    if (!entry) {
      throw new Error("no sequence");
    }
    const plan = planFor(entry, { kind: "drops", level: "severe" });
    const frames = arrivalsOf(plan);
    const never = plan.dropped.filter(Boolean).length;
    const before = plan.dropped.indexOf(false);
    const after = plan.dropped.length - 1 - plan.dropped.lastIndexOf(false);
    const run = (ms: number) =>
      play({
        frames,
        freshInspector: () => readsItsNumber,
        cost: () => ms,
        limits: { budget: Infinity },
      });
    const { counts } = await run(1);
    expect(counts).toMatchObject({ captured: frames.length, replaced: 0 });
    expect(counts.missing).toBe(never - before - after);
    const slow = (await run(40)).counts;
    expect(slow.missing).toBe(counts.missing);
    expect(slow.replaced).toBeGreaterThan(0);
  });

  it.each([3001, Infinity])(
    "gives up a stage of %s ms, and works the last frame of a source",
    async (ms) => {
      const { log, counts } = await play({
        frames: pictures(200, 1000 / 30),
        freshInspector: () => readsItsNumber,
        cost: (stage, { index }) =>
          index === 50 && stage === "locate" ? ms : 5,
      });
      expect(counts).toMatchObject({ lost: 1, waiting: 0, working: 0 });
      expect(log.at(-1)).toMatchObject({ did: "draw", index: 200 });
      expect(log.find(({ did }) => did === "lose")).toMatchObject({
        index: 50,
      });
    },
  );

  it("names the stage that threw", async () => {
    const { log } = await play({
      frames: pictures(1, 1),
      freshInspector: () => (_, stage) =>
        stage("locate", () => {
          throw new Error("no cloth");
        }),
      cost: () => 1,
    });
    expect(log.at(-1)).toMatchObject({ why: "locate: no cloth" });
  });
});

describe("the stage clocks", () => {
  const traces = async (extra: (stage: string) => number) => {
    const clock = { at: 0 };
    const spend = (stage: string) => {
      clock.at += 4 + extra(stage);
    };
    const line = lineOf<Picture, number>({
      engineFor: onThisThread(() => readsItsNumber<Picture>, {
        now: () => clock.at,
        spend,
      }),
      now: () => clock.at,
      release: () => undefined,
      stopped: () => undefined,
    });
    for (let index = 1; index <= 41; index += 1) {
      line.arrive({ index, at: clock.at, picture: { name: index } });
      await settled();
    }
    return line.timing().traces;
  };

  it("show a planted 30 ms in the stage that has it, and in no other", async () => {
    const planted = await traces((stage) => (stage === "locate" ? 30 : 0));
    const run = measured(planted, 0.005, true);
    expect(run).toMatchObject({
      frames: 40,
      stages: { gate: { p50: 4 }, locate: { p50: 34 }, verify: { p50: 4 } },
    });
  });

  it("refuse a coarse clock, a hidden page and a handful of frames, each in words", async () => {
    const good = await traces(() => 0);
    expect(measured(good, 1, true)).toEqual({
      refused: ["the clock moves in steps of 1 ms"],
    });
    expect(measured(good, 0.1, false)).toEqual({
      refused: ["the page is hidden"],
    });
    expect(measured(good.slice(0, 29), 0.1, true)).toEqual({
      refused: ["only 29 frames"],
    });
    expect("refused" in measured(good, 0.1, true)).toBe(false);
  });

  it("read how fine the clock is, and see one that was made coarse", () => {
    expect(smallestStep(now)).toBeLessThan(0.1);
    let at = 0;
    const coarse = () => {
      at += 0.25;
      return Math.floor(at);
    };
    expect(smallestStep(coarse)).toBe(1);
  });
});

describe("the tracks take turns", () => {
  it("one crop a frame looks at each of two tracks every second frame", () => {
    const looked = new Map<number, number>();
    const turns = Array.from({ length: 8 }, (_, frame) => {
      const chosen = takeTurns([7, 3], looked, 1);
      chosen.forEach((track) => looked.set(track, frame));
      return chosen;
    });
    expect(turns.flat()).toEqual([3, 7, 3, 7, 3, 7, 3, 7]);
  });

  it("a track that comes in is looked at next, and none waits longer than the others", () => {
    const random = streamOf("turns");
    const looked = new Map<number, number>();
    let tracks = [1, 2, 3];
    let last = 3;
    for (let frame = 0; frame < 500; frame += 1) {
      if (random.uniform() < 0.05) {
        last += 1;
        tracks = [...tracks.slice(tracks.length > 5 ? 1 : 0), last];
      }
      const crops = random.uniform() < 0.5 ? 1 : 2;
      const chosen = takeTurns(tracks, looked, crops);
      expect(chosen.length).toBe(Math.min(crops, tracks.length));
      const oldest = Math.max(
        ...chosen.map((track) => looked.get(track) ?? -1),
      );
      tracks
        .filter((track) => !chosen.includes(track))
        .forEach((track) => {
          expect(looked.get(track) ?? -1).toBeGreaterThanOrEqual(oldest);
        });
      chosen.forEach((track) => looked.set(track, frame));
    }
  });
});
