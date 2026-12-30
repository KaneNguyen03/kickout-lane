import type { Line } from "@kickout-lane/core";

export type Sink = Pick<
  Line<ImageBitmap, unknown>,
  "arrive" | "change" | "jump" | "end" | "gone"
>;

const LONG_SIDE = 1280;

const grabberOf = (): ((video: HTMLVideoElement) => ImageBitmap) => {
  const canvas = new OffscreenCanvas(1, 1);
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("this browser gives no 2D canvas off the screen");
  }
  return (video) => {
    const { videoWidth, videoHeight } = video;
    const scale = Math.min(1, LONG_SIDE / Math.max(videoWidth, videoHeight));
    canvas.width = Math.max(1, Math.round(videoWidth * scale));
    canvas.height = Math.max(1, Math.round(videoHeight * scale));
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.transferToImageBitmap();
  };
};

const afterTheLastPicture = (run: () => void) => {
  requestAnimationFrame(() => {
    requestAnimationFrame(run);
  });
};

export const framesOfVideo = (
  video: HTMLVideoElement,
  sink: Sink,
): (() => void) => {
  const grab = grabberOf();
  let request = 0;
  let ending = false;
  let lastPlace: number | null = null;
  const isFromBeforeTheJump = (place: number) =>
    video.seeking &&
    place !== lastPlace &&
    Math.abs(place - (lastPlace ?? 0)) < Math.abs(place - video.currentTime);
  const onFrame: VideoFrameRequestCallback = (
    now,
    { presentedFrames, captureTime, mediaTime },
  ) => {
    request = video.requestVideoFrameCallback(onFrame);
    if (isFromBeforeTheJump(mediaTime)) {
      return;
    }
    lastPlace = mediaTime;
    sink.arrive({
      index: presentedFrames,
      at: captureTime ?? now,
      picture: grab(video),
    });
  };
  const onEnd = () => {
    ending = true;
    afterTheLastPicture(() => {
      if (ending) {
        sink.end();
      }
    });
  };
  const onJump = () => {
    ending = false;
    sink.jump();
  };
  sink.change();
  request = video.requestVideoFrameCallback(onFrame);
  video.addEventListener("ended", onEnd);
  video.addEventListener("seeking", onJump);
  return () => {
    ending = false;
    video.cancelVideoFrameCallback(request);
    video.removeEventListener("ended", onEnd);
    video.removeEventListener("seeking", onJump);
  };
};

export const framesOfCamera = (
  video: HTMLVideoElement,
  stream: MediaStream,
  sink: Sink,
): (() => void) => {
  video.srcObject = stream;
  const stopFrames = framesOfVideo(video, sink);
  const tracks = stream.getVideoTracks();
  const onGone = () => {
    sink.gone();
  };
  tracks.forEach((track) => {
    track.addEventListener("ended", onGone);
  });
  return () => {
    stopFrames();
    tracks.forEach((track) => {
      track.removeEventListener("ended", onGone);
      track.stop();
    });
    video.srcObject = null;
  };
};
