import {
  FRAME,
  TRACKING,
  gateOf,
  lineOf,
  looksOf,
  measured,
  nearestRank,
  onThisThread,
  smallestStep,
  streamOf,
  trackerOf,
  verdictsOf,
  type Box,
  type EngineFor,
  type Line,
  type Look,
  type Tracked,
} from "@kickout-lane/core";
import { followPage } from "../src/line/page.ts";
import { framesOfCamera, framesOfVideo } from "../src/line/sources.ts";
import { inWorker } from "../src/line/worker.ts";
import {
  HANGS_AT,
  SIZE,
  drawNumber,
  numberOn,
  readsNumbers,
  type Read,
} from "./numbers.ts";

const now = () => performance.now();
const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
const until = async (happened: () => boolean, atMost = 120_000) => {
  const end = now() + atMost;
  while (!happened() && now() < end) {
    await sleep(20);
  }
};
const video =
  document.querySelector("video") ?? document.createElement("video");

const numbered = (from: number, rate: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE.width;
  canvas.height = SIZE.height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("no canvas to draw numbers on");
  }
  let value = from;
  drawNumber(context, value);
  const timer = setInterval(() => {
    value += 1;
    drawNumber(context, value);
  }, 1000 / rate);
  return {
    stream: canvas.captureStream(rate),
    stop: () => {
      clearInterval(timer);
    },
  };
};

const recorded = async (from: number, seconds: number) => {
  const { stream, stop } = numbered(from, 30);
  const recorder = new MediaRecorder(stream, { videoBitsPerSecond: 8e6 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = ({ data }) => chunks.push(data);
  const done = new Promise<void>((resolve) => {
    recorder.onstop = () => {
      resolve();
    };
  });
  recorder.start();
  await sleep(seconds * 1000);
  recorder.stop();
  stop();
  await done;
  return URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
};

const HANG = 10_000;
const NEVER = 60_000;

const started = (name: string) =>
  new Worker(new URL("./worker.ts", import.meta.url), { type: "module", name });
const ENGINES: Readonly<
  Record<string, (ms: number) => EngineFor<ImageBitmap, Read>>
> = {
  worker: (ms) => inWorker(() => started(`${ms}`)),
  "a worker that hangs once": (ms) => {
    const names = [`${ms} hangs`];
    return inWorker(() => started(names.pop() ?? `${ms}`));
  },
  page: (ms) => onThisThread(readsNumbers(ms), { now }),
};

const watched = (where: string, ms: number, hang = NEVER) => {
  const seen = {
    numbers: [] as number[],
    wrong: 0,
    backwards: 0,
    oldest: 0,
    released: 0,
    empty: new Set<string>(),
    looks: [] as number[],
    behindTheVideo: [] as number[],
  };
  const engineFor = ENGINES[where]?.(ms);
  if (!engineFor) {
    throw new Error(`no engine ${where}`);
  }
  const line: Line<ImageBitmap, Read> = lineOf<ImageBitmap, Read>({
    engineFor,
    now,
    release: (picture) => {
      picture.close();
      seen.released += 1;
    },
    stopped: () => undefined,
    limits: { hang },
  });
  let ticket = 0;
  const unfollow = followPage(line, (screen) => {
    if (!screen.there) {
      seen.empty.add(screen.why);
      return;
    }
    seen.oldest = Math.max(seen.oldest, screen.ended ? 0 : screen.age);
    if (screen.ticket === ticket) {
      return;
    }
    seen.backwards += screen.ticket < ticket ? 1 : 0;
    ticket = screen.ticket;
    const { number, looks } = screen.result;
    seen.wrong += numberOn(screen.picture) === number ? 0 : 1;
    seen.numbers.push(number);
    seen.looks.push(looks);
    seen.behindTheVideo.push(numberOn(video) - number);
  });
  const told = () => ({
    ...seen,
    empty: [...seen.empty],
    counts: line.counts(),
    screen: line.screen().there,
    clockStep: smallestStep(now),
    timing: measured(line.timing().traces, smallestStep(now), true),
    first: line.timing().firstMs,
  });
  const runs = () =>
    seen.looks.filter((looks, i) => looks <= (seen.looks[i - 1] ?? Infinity))
      .length;
  return { line, unfollow, told, runs };
};

const playVideo = async (url: string) => {
  video.srcObject = null;
  video.src = url;
  await video.play();
};

const setHidden = (hidden: boolean) => {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => (hidden ? "hidden" : "visible"),
  });
  document.dispatchEvent(new Event("visibilitychange"));
};

const spreadOf = (times: readonly number[]) => ({
  p50: nearestRank(times, 0.5),
  p95: nearestRank(times, 0.95),
});

const checks = {
  timeOfTheGate: async (frames: number) => {
    const canvas = new OffscreenCanvas(1280, 720);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      throw new Error("no canvas to time the gate on");
    }
    const random = streamOf("the time of the gate");
    const cells = Array.from({ length: 1500 }, () => [
      random.integer(1700),
      random.integer(720),
      random.between(4, 60),
      random.integer(256),
    ]);
    const gate = gateOf({
      "too dark": 1,
      "too much glare": 1,
      "too noisy": 99,
      moving: 99,
      blurred: 0,
      "too compressed": null,
    });
    const reading: number[] = [];
    const judging: number[] = [];
    for (let frame = -30; frame < frames; frame += 1) {
      context.fillStyle = "rgb(90 90 90)";
      context.fillRect(0, 0, 1280, 720);
      cells.forEach(([x = 0, y = 0, side = 0, light = 0]) => {
        context.fillStyle = `rgb(${light} ${light} ${light})`;
        context.fillRect(((x + 20 * (frame + 30)) % 1700) - 200, y, side, side);
      });
      const start = now();
      const pixels = context.getImageData(0, 0, 1280, 720);
      const read = now();
      gate(pixels, (frame * 1000) / 30);
      const judged = now();
      if (frame >= 0) {
        reading.push(read - start);
        judging.push(judged - read);
      }
      await sleep(0);
    }
    return {
      frames,
      clockStep: smallestStep(now),
      pixels: spreadOf(reading),
      gate: spreadOf(judging),
    };
  },
  timeOfTheTracker: async (parts: number, steps: number, by: number) => {
    const random = streamOf("the time of the tracker", parts);
    const offsets = Array.from({ length: steps + 30 }, () => [
      random.between(-by, by),
      random.between(-by, by),
    ]);
    const offsetAt = (step: number, axis: 0 | 1) => offsets[step]?.[axis] ?? 0;
    const lanes = Math.max(1, Math.round(Math.sqrt(parts / 2)));
    const columns = Math.ceil(parts / lanes);
    const [wide, tall] = [FRAME.width / columns, FRAME.height / lanes];
    const breath = () => random.between(-5, 5);
    const boxesAt = (step: number) =>
      Array.from({ length: lanes * (columns + 1) }, (_, i): Box[] => {
        const lane = i % lanes;
        const along = Math.floor(i / lanes) * wide + 100 * step;
        const left =
          (along % ((columns + 1) * wide)) -
          wide +
          breath() +
          offsetAt(step, 0);
        const top = lane * tall + 0.05 * tall + breath() + offsetAt(step, 1);
        const x = Math.max(0, left);
        const width = Math.min(FRAME.width, left + 0.9 * wide) - x;
        return width > 0.2 * wide && random.uniform() >= 0.1
          ? [[x, Math.max(0, top), width, 0.9 * tall]]
          : [];
      }).flat();
    const looks = looksOf();
    const verdicts = verdictsOf();
    const withTheCrops = {
      tracker: trackerOf(TRACKING),
      took: [] as number[],
      then: (tracked: Tracked) => {
        looks.choose(tracked, null, 1).forEach((number) => {
          looks.looked(number, 4);
        });
        looks.leave(tracked.ended);
      },
    };
    const withTheMachine = {
      tracker: trackerOf(TRACKING),
      took: [] as number[],
      then: (tracked: Tracked, at: number, look: Look) => {
        verdicts
          .choose(tracked, at, { word: null, notKnown: [] }, 2)
          .forEach((number) => {
            verdicts.looked(number, look);
            looksTaken += 1;
          });
        tracked.tracks.forEach(({ number }) => verdicts.told(number));
        verdicts.leave(tracked.ended);
      },
    };
    let looksTaken = 0;
    const inTurn = [withTheCrops, withTheMachine];
    const places = streamOf("defects that never agree", parts);
    let boxes = 0;
    for (let step = -30; step < steps; step += 1) {
      const given = boxesAt(step + 30);
      const at = (step + 30) * 167;
      const shift = {
        dx: 100 + offsetAt(step + 30, 0) - offsetAt(step + 29, 0),
        dy: offsetAt(step + 30, 1) - offsetAt(step + 29, 1),
        sure: 2,
      };
      const neverAgrees: Look = {
        ratio: 1.5,
        defectInPart: [places.uniform(), places.uniform(), 0.01, 0.01],
      };
      for (const { tracker, took, then } of inTurn.reverse()) {
        const start = now();
        then(tracker.step(at, given, shift), at, neverAgrees);
        const end = now();
        if (step >= 0) {
          took.push(end - start);
        }
      }
      boxes += step >= 0 ? given.length : 0;
      if (step % 20 === 0) {
        await sleep(0);
      }
    }
    return {
      parts,
      by,
      boxes: boxes / steps,
      looks: looksTaken / (steps + 30),
      clockStep: smallestStep(now),
      tracker: spreadOf(withTheCrops.took),
      withTheMachine: spreadOf(withTheMachine.took),
    };
  },
  videoToTheEnd: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
    const url = await recorded(100, 3);
    const stop = framesOfVideo(video, line);
    const ended = new Promise((resolve) => {
      video.addEventListener("ended", resolve, { once: true });
    });
    await playVideo(url);
    await ended;
    await until(() => line.counts().working + line.counts().waiting === 0);
    await sleep(1500);
    stop();
    unfollow();
    return told();
  },
  jumpsBack: async (where: string, ms: number) => {
    const { line, unfollow, told, runs } = watched(where, ms);
    const url = await recorded(100, 4);
    const stop = framesOfVideo(video, line);
    await playVideo(url);
    await until(() => (told().numbers.at(-1) ?? 0) > 125);
    const before = told().numbers.length;
    video.dispatchEvent(new Event("ended"));
    video.currentTime = 0.3;
    await until(() => runs() === 2);
    await sleep(200);
    const result = { ...told(), before };
    stop();
    unfollow();
    return result;
  },
  loops: async (where: string, ms: number) => {
    const { line, unfollow, told, runs } = watched(where, ms);
    const url = await recorded(100, 1.5);
    const stop = framesOfVideo(video, line);
    let jumps = 0;
    const onJump = () => {
      jumps += 1;
    };
    video.addEventListener("seeking", onJump);
    video.loop = true;
    await playVideo(url);
    await until(() => runs() > 3);
    video.loop = false;
    video.removeEventListener("seeking", onJump);
    const result = { ...told(), jumps };
    stop();
    unfollow();
    return result;
  },
  cameraPulledOut: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
    const camera = numbered(1, 30);
    const stop = framesOfCamera(video, camera.stream, line);
    await video.play();
    await until(() => told().numbers.length > 5);
    camera.stream.getVideoTracks().forEach((track) => {
      track.stop();
      track.dispatchEvent(new Event("ended"));
    });
    const gone = line.screen();
    await sleep(500);
    const result = { ...told(), gone, later: line.screen() };
    camera.stop();
    stop();
    unfollow();
    return result;
  },
  videoThenCamera: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
    const url = await recorded(100, 4);
    const stopVideo = framesOfVideo(video, line);
    const drawn = (atLeast: number) =>
      until(() => told().numbers.length >= atLeast);
    await playVideo(url);
    await drawn(1);
    const before = told().numbers.length;
    video.dispatchEvent(new Event("ended"));
    stopVideo();
    const camera = numbered(8000, 60);
    const stopCamera = framesOfCamera(video, camera.stream, line);
    await video.play();
    await drawn(before + 5);
    setHidden(true);
    const hidden = line.screen();
    await sleep(500);
    const worked = line.counts().captured;
    setHidden(false);
    const back = line.screen();
    await drawn(told().numbers.length + 5);
    const { counts, ...rest } = told();
    camera.stop();
    stopCamera();
    unfollow();
    return { ...rest, counts, before, hidden, back, worked };
  },
  realCamera: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    const stop = framesOfCamera(video, stream, line);
    await video.play();
    await until(() => told().numbers.length > 5);
    const result = told();
    stop();
    unfollow();
    return result;
  },
  steadily: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
    const camera = numbered(1, 30);
    const stop = framesOfCamera(video, camera.stream, line);
    await video.play();
    await until(() => line.timing().traces.length >= 40);
    const result = told();
    camera.stop();
    stop();
    unfollow();
    return result;
  },
  hangs: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms, HANG);
    const camera = numbered(HANGS_AT - 20, 30);
    const stop = framesOfCamera(video, camera.stream, line);
    await video.play();
    await until(() => (told().numbers.at(-1) ?? 0) > HANGS_AT + 50);
    const result = told();
    camera.stop();
    stop();
    unfollow();
    return result;
  },
};

export type Checks = typeof checks;

Object.assign(globalThis, { checks });
