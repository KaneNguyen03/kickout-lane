import { lineOf } from "@kickout-lane/core";
import { followPage } from "../src/line/page.ts";
import { framesOfVideo } from "../src/line/sources.ts";
import { inWorker } from "../src/line/worker.ts";

export const inspect = (
  video: HTMLVideoElement,
  say: (what: string) => void,
) => {
  const line = lineOf<ImageBitmap, { readonly number: number }>({
    engineFor: inWorker(
      () =>
        new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }),
    ),
    now: () => performance.now(),
    release: (picture) => {
      picture.close();
    },
    stopped: say,
  });
  const unfollow = followPage(line, (screen) => {
    say(
      screen.there
        ? `${screen.result.number}, ${screen.age} ms old`
        : screen.why,
    );
  });
  const stop = framesOfVideo(video, line);
  return () => {
    stop();
    unfollow();
  };
};
