import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { framesOfVideo } from "./sources.ts";

const madeVideo = () => {
  const asked: VideoFrameRequestCallback[] = [];
  let presentedFrames = 0;
  const video = Object.assign(new EventTarget(), {
    videoWidth: 1280,
    videoHeight: 720,
    seeking: false,
    currentTime: 0,
    requestVideoFrameCallback: (callback: VideoFrameRequestCallback) =>
      asked.push(callback),
    cancelVideoFrameCallback: () => undefined,
  });
  const shows = (mediaTime: number) => {
    presentedFrames += 1;
    asked.pop()?.(0, {
      mediaTime,
      presentedFrames,
      presentationTime: 0,
      expectedDisplayTime: 0,
      width: 1280,
      height: 720,
    });
  };
  const jumpsTo = (place: number) => {
    Object.assign(video, { seeking: true, currentTime: place });
    video.dispatchEvent(new Event("seeking"));
  };
  return { video: video as unknown as HTMLVideoElement, shows, jumpsTo };
};

const toldBy = (
  play: (made: ReturnType<typeof madeVideo>, leave: () => void) => void,
) => {
  const told: (number | string)[] = [];
  const made = madeVideo();
  const leave = framesOfVideo(made.video, {
    arrive: ({ index }) => told.push(index),
    change: () => told.push("change"),
    jump: () => told.push("jump"),
    end: () => told.push("end"),
    gone: () => told.push("gone"),
  });
  play(made, leave);
  return told;
};

describe("a film whose pictures come in an order that Chrome gives now and then", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "OffscreenCanvas",
      class {
        getContext = () => ({ drawImage: () => undefined });
        transferToImageBitmap = () => ({});
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("begins again, and a last picture of the round before comes after the jump: it is left out", () => {
    expect(
      toldBy(({ shows, jumpsTo }) => {
        shows(2.32);
        jumpsTo(0);
        shows(2.36);
        shows(0);
        shows(0.04);
      }),
    ).toEqual(["change", 1, "jump", 3, 4]);
  });

  it("is dragged on, and a picture of before comes first: it is left out", () => {
    expect(
      toldBy(({ shows, jumpsTo }) => {
        shows(0.625);
        jumpsTo(3.5);
        shows(0.658);
        shows(3.49);
      }),
    ).toEqual(["change", 1, "jump", 3]);
  });

  it("is moved by less than a picture, and the same one comes again: it is taken", () => {
    expect(
      toldBy(({ shows, jumpsTo }) => {
        shows(3.49);
        jumpsTo(3.501);
        shows(3.49);
      }),
    ).toEqual(["change", 1, "jump", 2]);
  });

  it("is sent to a place before it has shown anything, and its first picture comes all the same: it is left out", () => {
    expect(
      toldBy(({ shows, jumpsTo }) => {
        jumpsTo(2.5);
        shows(0);
        shows(2.5);
        shows(2.54);
      }),
    ).toEqual(["change", "jump", 2, 3]);
  });

  it("two pictures of before come after the jump: both are left out", () => {
    expect(
      toldBy(({ shows, jumpsTo }) => {
        shows(2.32);
        jumpsTo(0);
        shows(2.36);
        shows(2.36);
        shows(0);
      }),
    ).toEqual(["change", 1, "jump", 4]);
  });

  it("plays far behind its own clock and nobody jumps: every picture is taken", () => {
    expect(
      toldBy(({ shows, video }) => {
        shows(1);
        Object.assign(video, { currentTime: 1.5 });
        shows(1.04);
      }),
    ).toEqual(["change", 1, 2]);
  });

  it("was left for another source: its jumps and its end are told to nobody", () => {
    expect(
      toldBy(({ shows, jumpsTo }, leave) => {
        shows(1);
        leave();
        jumpsTo(0);
      }),
    ).toEqual(["change", 1]);
  });
});
