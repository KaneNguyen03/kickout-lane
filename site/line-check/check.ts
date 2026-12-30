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
  return { line, unfollow, told };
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
    const url = await recorded(100, 3);
    const { line, unfollow, told } = watched(where, ms);
    const stop = framesOfVideo(video, line);
    const ended = new Promise((resolve) => {
      video.addEventListener("ended", resolve, { once: true });
    });
    await playVideo(url);
    await ended;
    await sleep(1500);
    stop();
    unfollow();
    return told();
  },
  videoThenCamera: async (where: string, ms: number) => {
    const url = await recorded(100, 4);
    const { line, unfollow, told } = watched(where, ms);
    const stopVideo = framesOfVideo(video, line);
    await playVideo(url);
    await sleep(1500);
    const before = told().numbers.length;
    video.dispatchEvent(new Event("ended"));
    stopVideo();
    const camera = numbered(8000, 60);
    const stopCamera = framesOfCamera(video, camera.stream, line);
    await video.play();
    await sleep(1500);
    setHidden(true);
    const hidden = line.screen();
    await sleep(500);
    const worked = line.counts().captured;
    setHidden(false);
    const back = line.screen();
    await sleep(1000);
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
    await sleep(2500);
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
    await sleep(3500);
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
    await sleep(6500);
    const result = told();
    camera.stop();
    stop();
    unfollow();
    return result;
  },
};

export type Checks = typeof checks;

Object.assign(globalThis, { checks });
