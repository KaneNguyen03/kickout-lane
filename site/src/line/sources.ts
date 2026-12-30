import type { Line } from "@kickout-lane/core";

export type Sink = Pick<
  Line<ImageBitmap, unknown>,
  "arrive" | "change" | "end"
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
  let listening = true;
  const onFrame: VideoFrameRequestCallback = (
    now,
    { presentedFrames, captureTime },
  ) => {
    request = video.requestVideoFrameCallback(onFrame);
    sink.arrive({
      index: presentedFrames,
      at: captureTime ?? now,
      picture: grab(video),
    });
  };
  const onEnd = () => {
    afterTheLastPicture(() => {
      if (listening) {
        sink.end();
      }
    });
  };
  sink.change();
  request = video.requestVideoFrameCallback(onFrame);
  video.addEventListener("ended", onEnd);
  return () => {
    listening = false;
    video.cancelVideoFrameCallback(request);
    video.removeEventListener("ended", onEnd);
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
  const onEnd = () => {
    sink.end();
  };
  tracks.forEach((track) => {
    track.addEventListener("ended", onEnd);
  });
  return () => {
    stopFrames();
    tracks.forEach((track) => {
      track.removeEventListener("ended", onEnd);
      track.stop();
    });
    video.srcObject = null;
  };
};
