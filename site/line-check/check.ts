import {
  lineOf,
  measured,
  onThisThread,
  smallestStep,
  type EngineFor,
  type Line,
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
const until = async (happened: () => boolean, atMost = 20_000) => {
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

const ENGINES: Readonly<
  Record<string, (ms: number) => EngineFor<ImageBitmap, Read>>
> = {
  worker: (ms) =>
    inWorker(
      () =>
        new Worker(new URL("./worker.ts", import.meta.url), {
          type: "module",
          name: String(ms),
        }),
    ),
  page: (ms) => onThisThread(readsNumbers(ms), { now }),
};

const watched = (where: string, ms: number) => {
  const seen = {
    numbers: [] as number[],
    wrong: 0,
    backwards: 0,
    oldest: 0,
    released: 0,
    stops: [] as string[],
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
    stopped: (why) => seen.stops.push(why),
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

const checks = {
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
    const drawn = () => told().numbers.length;
    const url = await recorded(100, 4);
    const stop = framesOfVideo(video, line);
    await playVideo(url);
    await until(() => video.currentTime > 1.5 && drawn() > 2);
    const before = drawn();
    video.dispatchEvent(new Event("ended"));
    video.currentTime = 0.3;
    await until(() => runs() === 2);
    const back = drawn();
    await until(() => drawn() > back + 1);
    video.pause();
    video.currentTime = 3.5;
    await until(() => runs() === 3);
    video.currentTime += 0.001;
    await until(() => runs() === 4, 5000);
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
    await drawn(3);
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
    await until(() => line.timing().traces.length >= 40, 60_000);
    const result = told();
    camera.stop();
    stop();
    unfollow();
    return result;
  },
  hangs: async (where: string, ms: number) => {
    const { line, unfollow, told } = watched(where, ms);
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
