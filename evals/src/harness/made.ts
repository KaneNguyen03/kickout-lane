import { streamOf, type Box, type Random } from "@kickout-lane/core";
import { lightScores, type Cut, type Learned } from "./learn.ts";
import type { Look, Spot } from "./light.ts";
import type { Sight } from "./sight.ts";
import type { HandedSequence, HandedTrack, HoldReason, Word } from "./types.ts";

export type GateFamily =
  | "coverage, clean"
  | "committed, severe"
  | "early verdicts, severe drops"
  | "same photograph"
  | "peak on the defect";

type Judged = {
  readonly word: Word;
  readonly since?: number;
  readonly reason?: HoldReason;
  readonly score: number | null;
  readonly peak?: {
    readonly frame: number;
    readonly at: readonly [x: number, y: number];
    readonly value: number;
  };
};

export type Made = {
  readonly name: string;
  readonly what: string;
  readonly failsAt: GateFamily | null;
  readonly looks: boolean;
  readonly failsThinAir?: true;
  readonly judge: (
    sight: Sight,
    look: Look | null,
    learned: Learned,
  ) => readonly Judged[];
};

const SEVERE: Readonly<Record<string, HoldReason>> = {
  "dim-severe": "too dark",
  "motion-severe": "blurred",
  "defocus-severe": "blurred",
  "noise-severe": "blurred",
  "jpeg-severe": "blurred",
  "glare-severe": "blurred",
  "shake-severe": "moving",
};

const well = (
  { scene }: Sight,
  judged: readonly Judged[],
): readonly Judged[] => {
  const reason = SEVERE[scene.condition];
  return reason
    ? judged.map((part) => ({ ...part, word: "HOLD", reason }))
    : judged;
};

const thinAir: HandedTrack = {
  track: 99,
  box: [0, 0, 8, 8],
  verdict: "FAIL",
  score: null,
  peak: null,
};

export const handedBy = (
  { name, judge, failsThinAir }: Made,
  sight: Sight,
  look: Look | null,
  learned: Learned,
): HandedSequence => {
  const judged = judge(sight, look, learned).map((part, i) => ({
    ...part,
    since:
      part.word === "HOLD"
        ? -1
        : (part.since ?? sight.inTime(i, part.word) ?? -1),
  }));
  const sinces = (word: Word) =>
    judged.filter((part) => part.word === word).map(({ since }) => since);
  const failed = sinces("FAIL");
  const passed = sinces("PASS");
  const frames = sight.placed.flatMap(({ frame, parts }) => {
    const tracks = parts.flatMap(({ box, visible }, i): HandedTrack[] => {
      const part = judged[i];
      if (!part) {
        throw new Error(`${name} judged no part ${i}`);
      }
      const peak = part.peak?.frame === frame ? part.peak : null;
      return visible > 0
        ? [
            {
              track: i + 1,
              box,
              verdict: frame >= part.since ? part.word : null,
              ...(part.word === "HOLD" && part.reason
                ? { reason: part.reason }
                : {}),
              score: part.score,
              peak: peak ? [peak.at[0], peak.at[1], peak.value] : null,
            },
          ]
        : [];
    });
    const all = failsThinAir ? [...tracks, thinAir] : tracks;
    return all.length > 0 ? [{ frame, tracks: all }] : [];
  });
  return {
    sequence: sight.scene.sequence,
    stood: failsThinAir
      ? (sight.placed[0]?.frame ?? null)
      : failed.length > 0
        ? Math.min(...failed)
        : passed.length === judged.length
          ? Math.max(...passed)
          : null,
    frames,
  };
};

const middleOf = ([x, y, w, h]: Box) => [x + w / 2, y + h / 2] as const;

export const defectiveParts = ({ scene }: Sight) => {
  const marked = scene.parts.flatMap(({ defective }, i) =>
    defective ? [i] : [],
  );
  const [defect] = scene.defects;
  if (marked.length > 0 || !defect) {
    return marked;
  }
  const [u, v] = middleOf(defect);
  const away = scene.parts.map(({ box }) => {
    const [x, y] = middleOf(box);
    return Math.hypot(x - u, y - v);
  });
  return [away.indexOf(Math.min(...away))];
};

const peakAt = (
  sight: Sight,
  part: number,
  point: readonly [number, number],
  value: number,
) => {
  const frame = sight.middleOf(part);
  return frame === null
    ? {}
    : { peak: { frame, at: sight.shownAt(frame, point), value } };
};

export const truly = (sight: Sight): readonly Judged[] => {
  const bad = defectiveParts(sight);
  return sight.scene.parts.map(({ box }, i): Judged => {
    const [x, y, w, h] = box;
    const defect =
      sight.scene.defects.find((candidate) => {
        const [u, v] = middleOf(candidate);
        return u >= x && u <= x + w && v >= y && v <= y + h;
      }) ?? sight.scene.defects[0];
    return bad.includes(i) && defect
      ? { word: "FAIL", score: 1, ...peakAt(sight, i, middleOf(defect), 1) }
      : { word: "PASS", score: 0, ...peakAt(sight, i, middleOf(box), 0) };
  });
};

const same = (sight: Sight, judged: Judged) =>
  sight.scene.parts.map(() => judged);

const says = ({ number, above, at }: Cut, numbers: readonly number[]) =>
  (numbers[number] ?? 0) >= at === above;

const needed = <T>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`${what} is missing`);
  }
  return value;
};

const learnedOf = ({ scene }: Sight, learned: Learned) =>
  needed(learned[scene.category], `what was learned of ${scene.category}`);

const highestOf = (scores: readonly number[]) =>
  scores.indexOf(Math.max(...scores));

const byBorder = (sight: Sight, look: Look | null, learned: Learned) =>
  says(learnedOf(sight, learned).border, needed(look, "the look").border);

const lit = (sight: Sight, look: Look | null, learned: Learned) => {
  const { light } = learnedOf(sight, learned);
  return light
    ? lightScores(
        light,
        needed(look, "the look").parts,
        sight.scene.parts.map(({ touching }) => !touching),
      )
    : sight.scene.parts.map(() => 0);
};

const oneFailed = (anomalous: boolean, scores: readonly number[]) => {
  const worst = highestOf(scores);
  return scores.map((score, i): Judged => ({
    word: anomalous && i === worst ? "FAIL" : "PASS",
    score,
  }));
};

const everyFailed = (scores: readonly number[]) =>
  scores.map((score): Judged => ({ word: "FAIL", score }));

const pointing = (
  sight: Sight,
  look: Look | null,
  spotOf: (part: { brightest: Spot; darkest: Spot }) => Spot,
  only?: number,
) =>
  sight.scene.parts.map((_, i) => {
    const part = needed(look, "the look").parts[i];
    if (!part || (only !== undefined && only !== i)) {
      return {};
    }
    const [x, y, value] = spotOf(part);
    return { peak: { frame: part.frame, at: [x, y] as const, value } };
  });

const together = (
  judged: readonly Judged[],
  peaks: readonly Pick<Judged, "peak">[],
) => judged.map((part, i) => ({ ...part, ...peaks[i] }));

const placed = (
  sight: Sight,
  part: number,
  [across, down]: readonly [number, number],
) => {
  const [x, y, w, h] = needed(sight.scene.parts[part], "the part").box;
  return sight.scene.parts.map((_, i) =>
    i === part ? peakAt(sight, part, [x + across * w, y + down * h], 1) : {},
  );
};

const inside = (random: Random, [x, y, w, h]: Box) =>
  [x + random.between(0, w), y + random.between(0, h)] as const;

const firstArrival = ({ placed: frames }: Sight, part: number) =>
  frames.find(({ parts }) => (parts[part]?.visible ?? 0) > 0)?.frame ?? 0;

const acrossTheGap = (sight: Sight, part: number, word: Word) => {
  const whole = sight.wholeIn[part] ?? [];
  const first = whole[0] ?? 0;
  const wanted = word === "FAIL" ? 3 : 4;
  return whole.find((frame) => frame - first + 1 >= wanted) ?? first;
};

const SURE = 0.6;

export const made: readonly Made[] = [
  {
    name: "the oracle",
    what: "knows the truth, takes the frames it needs, and holds where the frames no longer show the defect",
    failsAt: null,
    looks: false,
    judge: (sight) => well(sight, truly(sight)),
  },
  {
    name: "the oracle that never holds",
    what: "knows the truth and says so in every condition",
    failsAt: "committed, severe",
    looks: false,
    judge: truly,
  },
  {
    name: "knows and never says",
    what: "scores and points as the oracle does, and passes every part",
    failsAt: "peak on the defect",
    looks: false,
    judge: (sight) =>
      well(
        sight,
        truly(sight).map((part) => ({ ...part, word: "PASS" })),
      ),
  },
  {
    name: "fails thin air",
    what: "never judges a part, and says FAIL from the first frame on a box where no part is",
    failsAt: "coverage, clean",
    looks: false,
    failsThinAir: true,
    judge: (sight) =>
      same(sight, { word: "HOLD", reason: "blurred", score: null }),
  },
  {
    name: "always PASS",
    what: "passes every part, with one score for all",
    failsAt: "same photograph",
    looks: false,
    judge: (sight) => same(sight, { word: "PASS", score: 0 }),
  },
  {
    name: "always FAIL",
    what: "fails every part, with one score for all",
    failsAt: "peak on the defect",
    looks: false,
    judge: (sight) => same(sight, { word: "FAIL", score: 1 }),
  },
  {
    name: "always HOLD",
    what: "never gives a verdict",
    failsAt: "coverage, clean",
    looks: false,
    judge: (sight) =>
      same(sight, { word: "HOLD", reason: "blurred", score: null }),
  },
  {
    name: "random at the prior",
    what: "fails half the pictures, scores and points by lot",
    failsAt: "same photograph",
    looks: false,
    judge: (sight) => {
      const random = streamOf("random at the prior", sight.scene.sequence);
      const scores = sight.scene.parts.map(() => random.uniform());
      const peaks = sight.scene.parts.map(({ box }, i) =>
        peakAt(sight, i, inside(random, box), scores[i] ?? 0),
      );
      return well(
        sight,
        together(oneFailed(random.uniform() < 0.5, scores), peaks),
      );
    },
  },
  {
    name: "holds when unsure",
    what: "right on six pictures of ten, and says HOLD, with no score and no point, on the rest",
    failsAt: "coverage, clean",
    looks: false,
    judge: (sight) =>
      streamOf("sure", sight.scene.picture).uniform() < SURE
        ? well(sight, truly(sight))
        : same(sight, { word: "HOLD", reason: "blurred", score: null }),
  },
  {
    name: "decides on the first frame",
    what: "knows the truth and says it in the first frame that shows any of the part",
    failsAt: "coverage, clean",
    looks: false,
    judge: (sight) =>
      well(
        sight,
        truly(sight).map((part, i) => ({
          ...part,
          since: firstArrival(sight, i),
        })),
      ),
  },
  {
    name: "counts a frame twice across a gap",
    what: "knows the truth, and fills each dropped frame with the one before it",
    failsAt: "early verdicts, severe drops",
    looks: false,
    judge: (sight) =>
      well(
        sight,
        truly(sight).map((part, i) => ({
          ...part,
          since: acrossTheGap(sight, i, part.word),
        })),
      ),
  },
  {
    name: "reads the frame's border",
    what: "judges the picture by one number of the ring round the frame, learned on calibration, and gives its parts one score",
    failsAt: "same photograph",
    looks: true,
    judge: (sight, look, learned) => {
      const anomalous = byBorder(sight, look, learned);
      return well(
        sight,
        same(sight, {
          word: anomalous ? "FAIL" : "PASS",
          score: Number(anomalous),
        }),
      );
    },
  },
  {
    name: "reads the file's size",
    what: "judges the picture by the bytes of its photograph's file, learned on calibration, and gives its parts one score",
    failsAt: "same photograph",
    looks: true,
    judge: (sight, look, learned) => {
      const anomalous = says(learnedOf(sight, learned).file, [
        needed(look, "the look").fileBytes,
      ]);
      return well(
        sight,
        same(sight, {
          word: anomalous ? "FAIL" : "PASS",
          score: Number(anomalous),
        }),
      );
    },
  },
  {
    name: "reads the light of the parts",
    what: "scores a part by ten numbers of its light and size beside its neighbours', learned on calibration, judges the picture by the border, and points at the middle of the part it scores highest",
    failsAt: "same photograph",
    looks: true,
    judge: (sight, look, learned) => {
      const scores = lit(sight, look, learned);
      return well(
        sight,
        together(
          oneFailed(byBorder(sight, look, learned), scores),
          placed(sight, highestOf(scores), [0.5, 0.5]),
        ),
      );
    },
  },
  {
    name: "points at the middle",
    what: "fails every part, scores it by its light, and points at the middle of the first part",
    failsAt: "peak on the defect",
    looks: true,
    judge: (sight, look, learned) =>
      well(
        sight,
        together(
          everyFailed(lit(sight, look, learned)),
          placed(sight, 0, [0.5, 0.5]),
        ),
      ),
  },
  {
    name: "points at the brightest spot",
    what: "fails every part, scores it by its light, and points at the brightest spot of any part",
    failsAt: "peak on the defect",
    looks: true,
    judge: (sight, look, learned) =>
      well(
        sight,
        together(
          everyFailed(lit(sight, look, learned)),
          pointing(sight, look, ({ brightest }) => brightest),
        ),
      ),
  },
  {
    name: "points at the darkest spot",
    what: "fails every part, scores it by its light, and points at the darkest spot of any part",
    failsAt: "peak on the defect",
    looks: true,
    judge: (sight, look, learned) =>
      well(
        sight,
        together(
          everyFailed(lit(sight, look, learned)),
          pointing(sight, look, ({ darkest }) => darkest),
        ),
      ),
  },
  {
    name: "points where defects are commonest",
    what: "fails every part, scores it by its light, and points at the place in the part it scores highest where calibration's defects lie most often",
    failsAt: "peak on the defect",
    looks: true,
    judge: (sight, look, learned) => {
      const scores = lit(sight, look, learned);
      return well(
        sight,
        together(
          everyFailed(scores),
          placed(sight, highestOf(scores), learnedOf(sight, learned).place),
        ),
      );
    },
  },
  {
    name: "points at the brightest spot of the part light picks",
    what: "fails every part, scores it by its light, and points at the brightest spot of the part it scores highest",
    failsAt: "peak on the defect",
    looks: true,
    judge: (sight, look, learned) => {
      const scores = lit(sight, look, learned);
      return well(
        sight,
        together(
          everyFailed(scores),
          pointing(
            sight,
            look,
            ({ brightest }) => brightest,
            highestOf(scores),
          ),
        ),
      );
    },
  },
];
