import { beforeEach, describe, expect, it } from "vitest";
import { looksOf } from "./crops.ts";
import type { Look, View } from "./evidence.ts";
import { QUALITY_WORDS, type QualityWord } from "./gate.ts";
import { streamOf } from "./random.ts";
import type { Box } from "./scene.ts";
import type { Track } from "./track.ts";
import { verdictsOf } from "./verdict.ts";

const SPOT: Box = [0.4, 0.4, 0.2, 0.2];
const bad: View = { ratio: 1.5, defectInPart: SPOT };
const good: View = { ratio: -1.5, defectInPart: null };
const unsure: View = { ratio: 0.1, defectInPart: null };
const STRANGE = "not a known part";
const FRAME = 100;
const W = 200;

const track = (number: number, box: Box, more: Partial<Track> = {}): Track => ({
  number,
  began: 0,
  box,
  found: true,
  speed: [0, 0],
  lot: number,
  ...more,
});
const at = (x: number, w = W): Box => [x, 200, w, 150];

describe("what is said of a number", () => {
  let verdicts: ReturnType<typeof verdictsOf>;
  let now: number;
  beforeEach(() => {
    verdicts = verdictsOf();
    now = 0;
  });

  const frame = (
    tracks: readonly Track[],
    {
      word = null,
      movementKnown = true,
      crops = 1,
      after = FRAME,
    }: {
      word?: QualityWord | null;
      movementKnown?: boolean;
      crops?: number;
      after?: number;
    } = {},
  ) => {
    now += after;
    return verdicts.choose(
      { tracks, between: FRAME },
      now,
      { word, notKnown: movementKnown ? [] : ["moving"] },
      crops,
    );
  };
  const going = (
    looks: readonly Look[],
    { from = 10, step = 60, w = W, after = FRAME } = {},
  ) => {
    looks.forEach((look, i) => {
      const chosen = frame([track(1, at(from + i * step, w))], { after });
      expect(chosen).toEqual([1]);
      verdicts.looked(1, look);
    });
  };
  const said = (number = 1) => verdicts.told(number).said;
  const left = (number = 1) => verdicts.leave([number])[0]?.said;

  describe("collecting", () => {
    it("says nothing before a threshold is reached", () => {
      going([bad, bad]);
      expect(verdicts.told(1)).toMatchObject({ said: null, views: 2, sum: 3 });
    });

    it("says FAIL on the third view that agrees, and then asks for nothing", () => {
      going([bad, bad, bad]);
      expect(said()).toEqual({ verdict: "FAIL" });
      expect(frame([track(1, at(400))])).toEqual([]);
    });

    it("asks on while only two boxes agree", () => {
      going([bad, bad, { ratio: 1.5, defectInPart: [0, 0, 0.1, 0.1] }]);
      expect(said()).toBeNull();
      expect(frame([track(1, at(400))])).toEqual([1]);
    });

    it("says PASS on the fourth view and not on the third", () => {
      going([good, good, good]);
      expect(said()).toBeNull();
      going([good], { from: 400 });
      expect(said()).toEqual({ verdict: "PASS" });
    });
  });

  describe("when a look is a view", () => {
    it("asks for no crop until the part has moved by a quarter of its width", () => {
      going([good]);
      expect(frame([track(1, at(10 + W / 4 - 1))])).toEqual([]);
      expect(frame([track(1, at(10 + W / 4))])).toEqual([1]);
    });

    it("measures the way from the last view and not from the last frame", () => {
      going([good]);
      for (const x of [30, 50]) {
        expect(frame([track(1, at(x))])).toEqual([]);
      }
      expect(frame([track(1, at(70))])).toEqual([1]);
    });

    it("measures it from every view, and not from the last one alone", () => {
      going([good, good]);
      expect(frame([track(1, at(12))])).toEqual([]);
      expect(frame([track(1, at(40))])).toEqual([]);
      expect(frame([track(1, at(130))])).toEqual([1]);
    });

    it("takes a way down the picture as well", () => {
      going([good]);
      expect(frame([track(1, [10, 250, W, 150])])).toEqual([1]);
    });

    it("gives nobody a crop in a frame that is held, or of no known movement", () => {
      expect(frame([track(1, at(10))], { word: "blurred" })).toEqual([]);
      expect(frame([track(1, at(10))], { movementKnown: false })).toEqual([]);
      expect(frame([track(1, at(10))])).toEqual([1]);
    });

    it("takes no look that could not be a view, whoever gives it", () => {
      going([bad, bad]);
      frame([track(1, at(75))]);
      verdicts.looked(1, bad);
      frame([track(1, at(300))], { movementKnown: false });
      verdicts.looked(1, bad);
      frame([track(1, at(300))], { word: "moving" });
      verdicts.looked(1, bad);
      frame([track(1, at(-5))]);
      verdicts.looked(1, bad);
      frame([track(1, at(300, 63))]);
      verdicts.looked(1, bad);
      frame([track(1, at(300))]);
      frame([track(2, at(700))]);
      verdicts.looked(1, bad);
      expect(verdicts.told(1)).toMatchObject({ said: null, views: 2 });
      frame([track(1, at(300))]);
      verdicts.looked(1, bad);
      verdicts.looked(1, bad);
      expect(verdicts.told(1)).toMatchObject({
        said: { verdict: "FAIL" },
        views: 3,
      });
    });

    it("leaves a part out that cannot be looked at, and gives its crop to another", () => {
      const other = track(2, at(600));
      expect(frame([track(1, at(-5)), other])).toEqual([2]);
      expect(frame([track(3, at(300, 60)), other])).toEqual([2]);
      expect(frame([track(4, at(300), { found: false }), other])).toEqual([2]);
    });

    it("gives the crop to the one that needs fewest further views", () => {
      going([bad, bad]);
      expect(frame([track(2, at(500)), track(1, at(200))])).toEqual([1]);
    });
  });

  describe("a verdict that stands", () => {
    it("is kept through anything but the other one's whole condition", () => {
      going([good, good, good, good]);
      frame([track(1, at(300))], { word: "blurred" });
      frame([track(1, at(300), { found: false })]);
      frame([track(1, at(300))], { after: 5000 });
      expect(said()).toEqual({ verdict: "PASS" });
      expect(left()).toEqual({ verdict: "PASS" });
    });

    it("is revised when the other one's condition is met, by looks that the caller gives of itself", () => {
      const handIn = (look: Look, from: number) => {
        expect(frame([track(1, at(from))])).toEqual([]);
        verdicts.looked(1, look);
      };
      going([good, good, good, good]);
      for (const from of [300, 360, 420, 480, 540]) {
        handIn(bad, from);
      }
      expect(verdicts.told(1)).toMatchObject({
        said: { verdict: "PASS" },
        revised: 0,
      });
      handIn(bad, 600);
      expect(verdicts.told(1)).toMatchObject({
        said: { verdict: "FAIL" },
        revised: 1,
      });
      expect(verdicts.leave([1])).toEqual([
        { number: 1, said: { verdict: "FAIL" }, revised: 1 },
      ]);
    });
  });

  describe("not a known part", () => {
    it("is said on the third look that says so, and the number asks on after everybody else", () => {
      going([STRANGE, STRANGE]);
      expect(said()).toBeNull();
      going([STRANGE], { from: 300 });
      expect(said()).toEqual({ verdict: "HOLD", reason: STRANGE });
      const both = [track(1, at(600)), track(2, at(900))];
      expect(frame(both)).toEqual([2]);
      expect(frame(both, { crops: 2 })).toEqual([2, 1]);
      expect(frame([track(1, at(600))])).toEqual([1]);
    });

    it("stands until there is a verdict, past the clock and past as many views", () => {
      going([STRANGE, STRANGE, STRANGE, good, good, good]);
      frame([track(1, at(370))], { after: 3000 });
      expect(said()).toEqual({ verdict: "HOLD", reason: STRANGE });
      going([good], { from: 430 });
      expect(said()).toEqual({ verdict: "PASS" });
      expect(left()).toEqual({ verdict: "PASS" });
    });

    it("is said of a number that the clock holds, too", () => {
      going([unsure, STRANGE, STRANGE]);
      frame([track(1, at(140))], { after: 3000 });
      expect(said()).toEqual({ verdict: "HOLD", reason: STRANGE });
      going([unsure, unsure], { from: 250 });
      frame([track(1, at(320))]);
      expect(said()).toEqual({ verdict: "HOLD", reason: "not enough looks" });
      going([STRANGE, STRANGE], { from: 400 });
      going([unsure, unsure], { from: 550 });
      frame([track(1, at(620))]);
      expect(said()).toEqual({ verdict: "HOLD", reason: STRANGE });
    });

    it("keeps its place only until the next look", () => {
      going([STRANGE, good]);
      expect(frame([track(1, at(10))])).toEqual([1]);
    });

    it("stops a verdict while it is as frequent as the views", () => {
      going([STRANGE, STRANGE, STRANGE, STRANGE, good, good, good, good]);
      expect(verdicts.told(1)).toMatchObject({
        said: { verdict: "HOLD", reason: STRANGE },
        views: 4,
        sum: -6,
      });
      going([good], { from: 600 });
      expect(said()).toEqual({ verdict: "PASS" });
    });

    it("adds no evidence and is no view", () => {
      going([bad, STRANGE, bad]);
      expect(verdicts.told(1)).toMatchObject({ views: 2, sum: 3 });
    });

    it("counts as the place that was looked at last", () => {
      going([STRANGE]);
      expect(frame([track(1, at(10 + W / 4 - 1))])).toEqual([]);
      expect(frame([track(1, at(10 + W / 4))])).toEqual([1]);
    });

    it("is not said while its looks are no more than the views", () => {
      going([unsure, unsure, unsure, STRANGE, STRANGE, STRANGE]);
      expect(said()).toBeNull();
      going([STRANGE], { from: 400 });
      expect(said()).toEqual({ verdict: "HOLD", reason: STRANGE });
    });
  });

  describe("the clock", () => {
    it("holds a part three seconds after its first whole frame, and lets it go on", () => {
      frame([track(1, at(-50))]);
      going([good, good, good], { after: 1000 });
      frame([track(1, at(10 + 2 * 60))], { after: 999 });
      expect(said()).toBeNull();
      frame([track(1, at(10 + 2 * 60))], { after: 1 });
      expect(said()).toMatchObject({ verdict: "HOLD" });
      going([good], { from: 300 });
      expect(said()).toEqual({ verdict: "PASS" });
      expect(verdicts.told(1).revised).toBe(0);
    });

    it("holds a part that was never whole three seconds after it was first seen", () => {
      const half = track(1, at(-50), { began: 100 });
      frame([half]);
      frame([half], { after: 2999 });
      expect(said()).toBeNull();
      frame([half], { after: 1 });
      expect(said()).toEqual({
        verdict: "HOLD",
        reason: "partly out of view",
      });
    });

    it("asks the reason again while it holds the number, and once more when it leaves", () => {
      frame([track(1, at(-50))]);
      frame([track(1, at(-50))], { after: 3000 });
      expect(said()).toEqual({ verdict: "HOLD", reason: "partly out of view" });
      frame([track(1, at(10))], { word: "too dark" });
      expect(said()).toEqual({ verdict: "HOLD", reason: "too dark" });
      going([unsure, unsure, unsure], { from: 100 });
      expect(said()).toEqual({ verdict: "HOLD", reason: "too dark" });
      frame([track(1, at(225))]);
      expect(said()).toEqual({ verdict: "HOLD", reason: "not enough looks" });
      frame([track(1, at(225))], { after: 1000 });
      expect(said()).toEqual({ verdict: "HOLD", reason: "did not move" });
      going([unsure], { from: 300 });
      expect(left()).toEqual({ verdict: "HOLD", reason: "not sure" });
    });
  });

  describe("the reason of a HOLD", () => {
    const reason = () => {
      const last = left();
      return last?.verdict === "HOLD" ? last.reason : last?.verdict;
    };

    it("never whole", () => {
      frame([track(1, at(-50))]);
      expect(reason()).toBe("partly out of view");
    });

    it("too small, before anything that was seen of it", () => {
      going([STRANGE]);
      for (const x of [10, 100, 200]) {
        frame([track(1, at(x, 50))], { movementKnown: false });
      }
      expect(reason()).toBe("too small");
    });

    it("not a known part, before the gate's word", () => {
      going([STRANGE]);
      for (const x of [100, 200, 300, 400]) {
        frame([track(1, at(x))], { word: "too dark" });
      }
      expect(reason()).toBe(STRANGE);
    });

    it("the gate's word, before a movement that is not known", () => {
      for (const word of ["too dark", "too dark", "blurred"] as const) {
        frame([track(1, at(10))], { word });
      }
      frame([track(1, at(10))], { movementKnown: false });
      expect(reason()).toBe("too dark");
    });

    it("movement not known, when fewer than four frames could be views", () => {
      for (const x of [10, 70, 130]) {
        frame([track(1, at(x))], { movementKnown: false });
      }
      going([good, good, good], { from: 200 });
      expect(reason()).toBe("movement not known");
    });

    it("but not when four could", () => {
      frame([track(1, at(10))], { movementKnown: false });
      for (const x of [70, 130, 190, 250]) {
        frame([track(1, at(x)), track(2, at(600))], { crops: 0 });
      }
      expect(reason()).toBe("not enough looks");
    });

    it("not sure, with four views and no threshold", () => {
      going([unsure, unsure, unsure, unsure]);
      expect(reason()).toBe("not sure");
    });

    it("not sure, though the gate held a frame besides", () => {
      frame([track(1, at(10))], { word: "blurred" });
      going([unsure, unsure, unsure, unsure]);
      expect(reason()).toBe("not sure");
    });

    it("the gate's word, when it left fewer than four", () => {
      frame([track(1, at(10))], { word: "blurred" });
      going([unsure, unsure, unsure]);
      expect(reason()).toBe("blurred");
    });

    it("did not move, when a second went by since its last view", () => {
      going([good]);
      for (const after of [300, 300, 300]) {
        frame([track(1, at(12))], { after });
      }
      expect(verdicts.told(1).said).toBeNull();
      frame([track(1, at(12))], { after: 100 });
      expect(reason()).toBe("did not move");
    });

    it("and not when it moved on after all, or stood for less", () => {
      going([good, good]);
      frame([track(1, at(70))], { after: 999 });
      expect(reason()).toBe("not enough looks");
      going([good, good, good]);
      frame([track(1, at(130))], { after: 1000 });
      frame([track(1, at(300))], { crops: 0 });
      expect(reason()).toBe("not enough looks");
    });

    it("not enough looks, otherwise", () => {
      going([good, good, good]);
      expect(reason()).toBe("not enough looks");
    });
  });

  it("names a cut, a small and a held part as the choice of crops does", () => {
    const random = streamOf("the words of the choice of crops");
    const seen = new Set<string>();
    for (let run = 0; run < 400; run += 1) {
      verdicts = verdictsOf();
      const looks = looksOf();
      const share = random.uniform();
      for (let i = random.integer(9); i >= 0; i -= 1) {
        const word =
          random.uniform() < share
            ? (QUALITY_WORDS[random.integer(QUALITY_WORDS.length)] ?? null)
            : null;
        const box = at(random.integer(4) * 60 - 50, 50 + random.integer(28));
        const tracks = [track(1, box, { found: random.uniform() < 0.9 })];
        frame(tracks, { word, crops: 0 });
        looks.choose({ tracks, between: FRAME }, word, 0);
      }
      const word = looks.leave([1])[0]?.word ?? "";
      const own = left();
      seen.add(word);
      expect(own).toEqual({ verdict: "HOLD", reason: word });
    }
    expect([...seen].sort()).toEqual(
      [
        ...QUALITY_WORDS,
        "not enough looks",
        "partly out of view",
        "too small",
      ].sort(),
    );
  });

  describe("leaving", () => {
    it("gives every number one word, and forgets it", () => {
      frame([track(1, at(10)), track(2, at(400))]);
      verdicts.looked(1, good);
      expect(verdicts.leave([1, 2]).map(({ number }) => number)).toEqual([
        1, 2,
      ]);
      expect(verdicts.told(1)).toMatchObject({ said: null, views: 0, sum: 0 });
    });

    it("carries nothing over to another number", () => {
      going([bad, bad]);
      verdicts.leave([1]);
      frame([track(2, at(300))]);
      verdicts.looked(2, bad);
      expect(said(2)).toBeNull();
      expect(verdicts.told(2)).toMatchObject({ views: 1, sum: 1.5 });
    });

    it("carries nothing over to a new run", () => {
      going([bad, bad]);
      verdicts = verdictsOf();
      expect(verdicts.told(1)).toMatchObject({ said: null, views: 0, sum: 0 });
    });
  });
});
