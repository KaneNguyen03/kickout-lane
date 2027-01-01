import {
  QUALITY_LIMITS,
  TRACKING,
  gateOf,
  looksOf,
  trackerOf,
  type Box,
  type Inspect,
  type Left,
  type Pixels,
} from "@kickout-lane/core";

export const inspecting =
  (
    locate: (picture: Pixels) => readonly Box[],
    needsAfter: (number: number, box: Box, picture: Pixels) => number,
  ) =>
  (): Inspect<Pixels, readonly Left[]> => {
    const gate = gateOf(QUALITY_LIMITS);
    const tracker = trackerOf(TRACKING);
    const looks = looksOf();
    return async ({ picture, at, rung }, stage) => {
      const { word, numbers } = await stage("gate", () => gate(picture, at));
      const boxes = await stage("locate", () => locate(picture));
      const tracked = await stage("track", () =>
        tracker.step(at, boxes, numbers),
      );
      const chosen = looks.choose(tracked, word, rung.crops);
      await stage("verify", () => {
        tracked.tracks.forEach(({ number, box }) => {
          if (chosen.includes(number)) {
            looks.looked(number, needsAfter(number, box, picture));
          }
        });
      });
      return looks.leave(tracked.ended);
    };
  };
