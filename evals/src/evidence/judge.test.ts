import { FRAME, verdictsOf, type Box, type Look } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf, type Job } from "../harness/choice.ts";
import { opaqueName, sceneOf } from "../harness/scenes.ts";
import { refusalsOf } from "../harness/refusals.ts";
import { files, readJson } from "../sequences/system.ts";
import { markOf } from "../quality/marks.ts";
import type { Shifts } from "../tracker/shifts.ts";
import { countsOf, rowOf, type One } from "./count.ts";
import { LINES, followed, judged, type Judged } from "./judge.ts";
import type { Report } from "./report.ts";
import {
  OF_NOTHING,
  OF_PARTS,
  RIGHT,
  SCORERS,
  SILENT,
  truthOf,
  type Scorer,
  type Truth,
} from "./scorers.ts";
import type { Seen } from "./seen.ts";
import { CALIBRATION } from "./tables.ts";

const shiftsOf = new Map(
  readJson<Shifts[]>("data/tracker-shifts.json").map((one) => [
    one.sequence,
    one.shifts,
  ]),
);
const seenAtThePhone = new Map(
  readJson<{ sequence: string; marks: string; movementKnown: string }[]>(
    "data/evidence-seen.json",
  ).map(({ sequence, marks, movementKnown }): [string, Pick<Seen, "at">] => [
    sequence,
    {
      at: {
        "173 ms": {
          shifts: shiftsOf.get(sequence)?.["173 ms"] ?? [],
          marks,
          movementKnown,
        },
      },
    },
  ]),
);
const clean: readonly Job[] = entriesOf("calibration")
  .filter(({ category }) => category === "capsules")
  .map((entry) => ({ entry, condition: { kind: "clean" } }));
const beltOf = (job: Job, boxes: "true" | "bent") => {
  const seen = seenAtThePhone.get(opaqueName(job.entry, job.condition));
  if (!seen) {
    throw new Error(`${job.entry.id} was not kept`);
  }
  return followed(job, boxes, LINES.phone, seen);
};
const named = (start: string): Scorer => {
  const scorer = SCORERS.find(({ name }) => name.startsWith(start));
  if (!scorer) {
    throw new Error(`no scorer ${start}`);
  }
  return scorer;
};

describe("the made scorers", () => {
  const truth: Truth = {
    id: "drawn",
    condition: "clean",
    defective: Array.from({ length: 4000 }, (_, part) => part % 2 === 1),
    defectInPart: Array.from({ length: 4000 }, (_, part) =>
      part % 2 === 1 ? [0.1, 0.1, 0.2, 0.2] : null,
    ),
  };
  const isRight = (look: Look, part: number) =>
    look !== "not a known part" && look.ratio > 0 === (part % 2 === 1);
  const looks = (scorer: Scorer, times: number) => {
    const eye = scorer.looking(truth, "here");
    return truth.defective.map((_, part) =>
      Array.from({ length: times }, () => eye([part])),
    );
  };

  it.each([0.05, 0.1])(
    "one is wrong about %s of the parts in every look, and points at one place",
    (share) => {
      const byPart = looks(named(`wrong about ${share} `), 3);
      const wrong = byPart.filter(
        (own, part) => !isRight(own[0] ?? "not a known part", part),
      );
      expect(wrong.length / byPart.length).toBeGreaterThan(share * 0.8);
      expect(wrong.length / byPart.length).toBeLessThan(share * 1.2);
      for (const own of byPart) {
        expect(own[1]).toEqual(own[0]);
        expect(own[2]).toEqual(own[0]);
      }
    },
  );

  it.each([0.9, 0.8])(
    "one is right in %s of the looks, each by itself",
    (share) => {
      const byPart = looks(named(`right in ${share} `), 2);
      const right = byPart.map((own, part) =>
        own.map((look) => isRight(look, part)),
      );
      const of = (n: number) =>
        right.filter((own) => own.filter(Boolean).length === n).length /
        right.length;
      expect(of(2)).toBeCloseTo(share ** 2, 1);
      expect(of(0)).toBeCloseTo((1 - share) ** 2, 1);
    },
  );

  it("the true defect's box has no side under 0.05 of the part's", () => {
    const sides = entriesOf("calibration").flatMap((entry) =>
      truthOf({ entry, condition: { kind: "clean" } }).defectInPart.flatMap(
        (box) => (box ? [box[2], box[3]] : []),
      ),
    );
    expect(sides).toHaveLength(2 * 206);
    expect(Math.min(...sides)).toBe(0.05);
  });

  it("one that is right in 0.8 of the looks says log 4, and one errs in the same looks and claims 1.5", () => {
    const honest = looks(named("right in 0.8 of the looks"), 3).flat();
    const claims = looks(named("right in 0.8 of the looks, and"), 3).flat();
    const sizeOf = (look: Look) =>
      look === "not a known part" ? NaN : look.ratio;
    expect(new Set(honest.map((look) => Math.abs(sizeOf(look))))).toEqual(
      new Set([Math.log(0.8 / (1 - 0.8))]),
    );
    expect(Math.log(0.8 / (1 - 0.8))).toBeCloseTo(Math.log(4), 12);
    expect(new Set(claims.map((look) => Math.abs(sizeOf(look))))).toEqual(
      new Set([1.5]),
    );
    expect(claims.map((look) => sizeOf(look) > 0)).toEqual(
      honest.map((look) => sizeOf(look) > 0),
    );
  });

  it("the ones that err by chance are drawn eight times, each time otherwise and each time the same again", () => {
    for (const scorer of SCORERS) {
      const inDraw = (draw: number) => {
        const eye = scorer.looking(truth, "here", draw);
        return JSON.stringify(
          Array.from({ length: 300 }, (_, i) => [eye([i]), eye([])]),
        );
      };
      const drawn = Array.from({ length: 8 }, (_, draw) => inDraw(draw));
      expect(new Set(drawn).size, scorer.name).toBe(scorer.draws);
      expect(inDraw(1)).toBe(drawn[1]);
    }
  });

  it("one's right box wanders by up to 0.05 of the part's sides and keeps its size", () => {
    const eye = named("always right, its box").looking(truth, "here");
    const boxes = Array.from({ length: 400 }, () => {
      const look = eye([1]);
      return look === "not a known part" ? null : look.defectInPart;
    });
    for (const axis of [0, 1] as const) {
      const places = boxes.map((box) => box?.[axis] ?? NaN);
      expect(Math.min(...places)).toBeGreaterThanOrEqual(0.05);
      expect(Math.min(...places)).toBeLessThan(0.055);
      expect(Math.max(...places)).toBeLessThanOrEqual(0.15);
      expect(Math.max(...places)).toBeGreaterThan(0.145);
    }
    expect(new Set(boxes.map((box) => `${box?.[2]}, ${box?.[3]}`))).toEqual(
      new Set(["0.2, 0.2"]),
    );
  });

  it("a box on nothing is no known part, but for the four that are made to err there", () => {
    const ofNothing = (scorer: Scorer) => {
      const eye = scorer.looking(truth, "here");
      return Array.from({ length: 400 }, () => eye([]));
    };
    for (const scorer of [...OF_PARTS, SILENT]) {
      expect(new Set(ofNothing(scorer))).toEqual(new Set(["not a known part"]));
    }
    const [same = [], anywhere = [], half = [], good = []] =
      OF_NOTHING.map(ofNothing);
    const placesIn = (all: readonly Look[]) =>
      new Set(
        all.flatMap((look) =>
          look === "not a known part" ? [] : [JSON.stringify(look)],
        ),
      ).size;
    expect(placesIn(same)).toBe(1);
    expect(same[0]).toMatchObject({ ratio: 1.5 });
    expect(placesIn(anywhere)).toBe(400);
    expect(placesIn(half)).toBe(1);
    const known = half.filter((look) => look !== "not a known part").length;
    expect(known / 400).toBeCloseTo(0.5, 1);
    expect(new Set(good)).toEqual(
      new Set([{ ratio: -1.5, defectInPart: null }]),
    );
  });

  it("a box round a good and a bad part shows the bad one", () => {
    expect(RIGHT.looking(truth, "here")([0, 1])).toEqual({
      ratio: 1.5,
      defectInPart: [0.1, 0.1, 0.2, 0.2],
    });
  });
});

describe("what the machine hands in", () => {
  it("is refused by nobody, and every number leaves with one word", async () => {
    for (const boxes of ["true", "bent"] as const) {
      for (const job of clean.slice(0, 6)) {
        const belt = await beltOf(job, boxes);
        for (const scorer of SCORERS) {
          const { handed, numbers } = judged(belt, scorer);
          expect(
            refusalsOf(
              { format: 1, inspector: scorer.name, sequences: [handed] },
              [sceneOf(job.entry, job.condition)],
            ),
          ).toEqual([]);
          const told = new Set(
            belt.tracked.flatMap(({ tracks }) =>
              tracks.map(({ number }) => number),
            ),
          );
          expect(numbers.map(({ number }) => number).sort()).toEqual(
            [...told].sort(),
          );
          for (const { said, lookedAt } of numbers) {
            expect(said.verdict).toMatch(/^(PASS|FAIL|HOLD)$/);
            if (said.verdict !== "HOLD") {
              expect(lookedAt.length).toBeGreaterThanOrEqual(
                said.verdict === "FAIL" ? 3 : 4,
              );
            }
          }
        }
      }
    }
  });
});

describe("what the hand-in leaves out", () => {
  const first = async () => {
    const [job] = clean;
    if (!job) {
      throw new Error("no capsules");
    }
    return beltOf(job, "true");
  };

  it("a box that lies outside the frame", async () => {
    const belt = await first();
    const middle = belt.worked.length >> 1;
    const gone = belt.tracked[middle]?.tracks[0]?.number;
    const outside: readonly Box[] = [
      [-300, 100, 100, 100],
      [FRAME.width, 100, 100, 100],
      [100, -300, 100, 100],
      [100, FRAME.height, 100, 100],
    ];
    for (const box of outside) {
      const { handed } = judged(
        {
          ...belt,
          tracked: belt.tracked.map((one, i) => ({
            ...one,
            tracks: one.tracks.map((track) =>
              i === middle && track.number === gone
                ? { ...track, box, found: false }
                : track,
            ),
          })),
        },
        RIGHT,
      );
      const inFrame = (i: number) =>
        handed.frames[i]?.tracks.map(({ track }) => track);
      expect(inFrame(middle - 1)).toContain(gone);
      expect(inFrame(middle)).not.toContain(gone);
      expect(inFrame(middle)).not.toHaveLength(0);
    }
  });

  it("the score of a part that has no view yet", async () => {
    const belt = await first();
    const { handed, numbers } = judged(belt, RIGHT);
    const neverLookedAt = new Set(
      numbers.flatMap(({ number, lookedAt }) =>
        lookedAt.length === 0 ? [number] : [],
      ),
    );
    const scores = handed.frames.flatMap(({ tracks }) =>
      tracks.map(({ track, score }) => ({ track, score })),
    );
    const ofThose = scores.filter(({ track }) => neverLookedAt.has(track));
    expect(ofThose).not.toHaveLength(0);
    expect(new Set(ofThose.map(({ score }) => score))).toEqual(new Set([null]));
    expect(
      new Set(
        scores.flatMap(({ track, score }) => (score === null ? [] : [track])),
      ).size,
    ).toBe(numbers.length - neverLookedAt.size);
  });
});

describe("a reason that only the core can show", () => {
  it("counts a frame in which the part is under 64 px among those whose movement is known", () => {
    const reasonAfter = (widths: readonly number[]) => {
      const verdicts = verdictsOf();
      [...widths, 200].forEach((width, i, all) => {
        verdicts.choose(
          {
            tracks: [
              {
                number: 1,
                began: 0,
                box: [100, 100, width, 100],
                found: true,
                speed: [0, 0],
                lot: 0,
              },
            ],
            between: 100,
          },
          100 * i,
          { word: null, notKnown: i === all.length - 1 ? ["moving"] : [] },
          0,
        );
      });
      return verdicts.leave([1])[0]?.said;
    };
    expect(reasonAfter([200, 200, 50])).toMatchObject({
      reason: "movement not known",
    });
    expect(reasonAfter([200, 200, 50, 50])).toMatchObject({
      reason: "not enough looks",
    });
  });
});

describe("what the gate says of a frame", () => {
  it("is heard: a film that is too dark throughout gives no look and no verdict", async () => {
    const [job] = clean;
    if (!job) {
      throw new Error("no capsules");
    }
    const belt = await beltOf(job, "true");
    const dark = markOf({ over: ["too dark"], word: "too dark", notKnown: [] });
    const { numbers } = judged(
      {
        ...belt,
        seen: { ...belt.seen, marks: dark.repeat(belt.worked.length) },
      },
      RIGHT,
    );
    expect(numbers.flatMap(({ lookedAt }) => lookedAt)).toEqual([]);
    const reasons = numbers.map(({ said }) =>
      said.verdict === "HOLD" ? said.reason : said.verdict,
    );
    expect(reasons).toContain("too dark");
    expect(
      reasons.filter(
        (reason) => reason !== "too dark" && reason !== "too small",
      ),
    ).toEqual([]);
  });
});

describe("what is counted of a picture and of a number", () => {
  const first = async () => {
    const [job] = clean;
    if (!job) {
      throw new Error("no capsules");
    }
    return { job, belt: await beltOf(job, "true") };
  };

  it("a FAIL that lies on no part covers nothing and is wrong", async () => {
    const { job, belt } = await first();
    const found = judged(belt, RIGHT);
    const of = (more: Partial<Judged["reading"]>) =>
      countsOf(
        { ...found, reading: { ...found.reading, verdict: "FAIL", ...more } },
        belt.truth,
        job.entry.pair,
      );
    expect(of({ label: "anomaly", onAPart: true })).toMatchObject({
      counts: { covered: 1, wrongPictures: 0 },
    });
    expect(of({ label: "anomaly", onAPart: false })).toMatchObject({
      counts: { covered: 0, wrongPictures: 1 },
    });
    expect(of({ label: "normal", onAPart: true })).toMatchObject({
      counts: { covered: 1, wrongPictures: 1 },
    });
  });

  it("a number is on nothing when more than half of its boxes are", async () => {
    const { belt } = await first();
    const withNothingIn = (isNothing: (worked: number) => boolean) =>
      judged(
        {
          ...belt,
          belt: {
            ...belt.belt,
            frames: new Map(
              [...belt.belt.frames].map(([frame, one]) => [
                frame,
                isNothing(belt.worked.indexOf(frame))
                  ? {
                      ...one,
                      handed: one.handed.map((box) => ({ ...box, of: [] })),
                    }
                  : one,
              ]),
            ),
          },
        },
        RIGHT,
      ).numbers;
    const third = withNothingIn((worked) => worked % 3 === 0).filter(
      ({ lookedAt }) => lookedAt.length > 2,
    );
    expect(third).not.toHaveLength(0);
    expect(third.filter((one) => one.mostlyOnNothing)).toEqual([]);
    expect(withNothingIn(() => true).every((one) => one.mostlyOnNothing)).toBe(
      true,
    );
  });
});

describe.runIf(files.existsSync(CALIBRATION))("the published counts", () => {
  it.each(["true", "bent"] as const)(
    "come out again for the capsules at the phone's sum, on %s boxes",
    async (boxes) => {
      const scorers = [RIGHT, named("wrong about 0.1 ")];
      const ones = new Map<Scorer, One[]>(
        scorers.map((scorer) => [scorer, []]),
      );
      for (const job of clean) {
        const belt = await beltOf(job, boxes);
        for (const [scorer, own] of ones) {
          for (let draw = 0; draw < scorer.draws; draw += 1) {
            own.push(
              countsOf(
                judged(belt, scorer, draw),
                belt.truth,
                job.entry.pair,
                draw,
              ),
            );
          }
        }
      }
      const { rows } = readJson<Report>(CALIBRATION);
      for (const [{ name }, own] of ones) {
        const where = {
          condition: "clean",
          category: "capsules",
          boxes,
          line: LINES.phone.name,
          scorer: name,
        };
        expect(
          rows.find((row) =>
            Object.entries(where).every(
              ([key, value]) => row.where[key as keyof typeof where] === value,
            ),
          ),
        ).toEqual(JSON.parse(JSON.stringify(rowOf(where, own))));
      }
    },
  );
});
