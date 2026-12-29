import { FRAME, place, type Box, type Pose } from "@kickout-lane/core";
import { bootstrap, mean, nearestRank, wilson } from "./statistics.ts";
import type {
  Figure,
  FigureName,
  HandedSequence,
  HandedTrack,
  Reading,
  Scene,
  Word,
} from "./types.ts";

export const VIEWS = { FAIL: 3, PASS: 4 } as const;
export const AGREES = 0.5;
export const DEFECT_IN_VIEW = 0.5;
export const GROWTH = 1 / 56;
export const LEAST_CAPSULE = 0.25;
export const SHOWN_WHOLE = 0.9;

type Views = { readonly FAIL: number; readonly PASS: number };

const areaOf = ([, , w, h]: Box) => w * h;

const cutToFrame = ([x, y, w, h]: Box): Box => {
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  return [
    left,
    top,
    Math.max(0, Math.min(FRAME.width, x + w) - left),
    Math.max(0, Math.min(FRAME.height, y + h) - top),
  ];
};

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

const agreement = (
  track: Box,
  part: Box,
  touching: boolean,
  leastArea: number,
) => {
  const shared = overlap(track, part);
  if (shared <= 0 || (touching && areaOf(track) < leastArea)) {
    return 0;
  }
  const over = touching ? areaOf(track) : areaOf(track) + areaOf(part) - shared;
  return over > 0 ? shared / over : 0;
};

const unionArea = (boxes: readonly Box[]) => {
  const xs = [...new Set(boxes.flatMap(([x, , w]) => [x, x + w]))].sort(
    (a, b) => a - b,
  );
  return xs.slice(1).reduce((total, right, i) => {
    const left = xs[i] ?? right;
    const spans = boxes
      .filter(([x, , w]) => x <= left && x + w >= right)
      .map(([, y, , h]) => [y, y + h] as const)
      .sort((a, b) => a[0] - b[0]);
    let covered = 0;
    let reached = -Infinity;
    for (const [from, to] of spans) {
      covered += Math.max(0, to - Math.max(from, reached));
      reached = Math.max(reached, to);
    }
    return total + (right - left) * covered;
  }, 0);
};

const inPhotograph = (
  { photo, scaled }: Scene,
  { x, y, angle }: Pose,
  px: number,
  py: number,
) => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const across = cos * (px - x) + sin * (py - y);
  const down = -sin * (px - x) + cos * (py - y);
  return [
    (across / scaled.width + 0.5) * photo.width,
    (down / scaled.height + 0.5) * photo.height,
  ] as const;
};

const pairShare = (
  worse: readonly (number | null)[],
  better: readonly (number | null)[],
) =>
  mean(
    worse.flatMap((a) =>
      better.map((b) =>
        a === null || b === null || a < b ? 0 : a > b ? 1 : 0.5,
      ),
    ),
  );

const highest = (scores: readonly (number | null)[]) =>
  scores.reduce<number | null>(
    (top, score) =>
      score !== null && (top === null || score > top) ? score : top,
    null,
  );

type Followed = {
  readonly part: number | null;
  readonly word: Word;
  readonly reason: string | null;
  readonly since: number;
  readonly early: boolean;
  readonly revised: number;
  readonly score: number | null;
  readonly frames: ReadonlySet<number>;
  readonly last: number;
  readonly offsets: readonly number[];
};

export const readerOf = (scene: Scene, views: Views = VIEWS) => {
  const frames = new Map(
    scene.frames.map(({ frame, pose }) => {
      const placed = (box: Box) => place(box, scene.photo, scene.scaled, pose);
      return [
        frame,
        {
          pose,
          parts: scene.parts.map(({ box }) => {
            const { box: upright, visible } = placed(box);
            return { box: cutToFrame(upright), whole: visible >= SHOWN_WHOLE };
          }),
          defects: scene.defects.map(
            (box) => placed(box).visible >= DEFECT_IN_VIEW,
          ),
        },
      ] as const;
    }),
  );
  const wholeIn = scene.parts.map((_, part) =>
    scene.frames.flatMap(({ frame }) =>
      frames.get(frame)?.parts[part]?.whole ? [frame] : [],
    ),
  );
  const growth =
    (nearestRank(
      scene.parts.map(({ box }) => Math.max(box[2], box[3])),
      0.5,
    ) ?? 0) * GROWTH;
  const grown = scene.defects.map(([x, y, w, h]): Box => [
    x - growth,
    y - growth,
    w + 2 * growth,
    h + 2 * growth,
  ]);

  const leastArea =
    LEAST_CAPSULE *
    (nearestRank(
      scene.parts
        .filter(({ touching }) => !touching)
        .map(({ box }) => areaOf(box)),
      0.5,
    ) ?? 0) *
    ((scene.scaled.width * scene.scaled.height) /
      (scene.photo.width * scene.photo.height));
  const anyDefective = scene.parts.some(({ defective }) => defective);

  const follow = (
    entries: readonly { frame: number; track: HandedTrack }[],
  ): Followed => {
    const boxes = entries.map(({ track }) => cutToFrame(track.box));
    const lain = entries.map(({ frame }, entry) => {
      const box = boxes[entry] ?? [0, 0, 0, 0];
      const parts = frames.get(frame)?.parts ?? [];
      let best: number | null = null;
      let most = 0;
      for (let i = 0; i < parts.length; i += 1) {
        const part = parts[i];
        const agreed = part
          ? agreement(
              box,
              part.box,
              scene.parts[i]?.touching ?? false,
              leastArea,
            )
          : 0;
        if (agreed >= AGREES && agreed > most) {
          best = i;
          most = agreed;
        }
      }
      return best;
    });
    const votes = scene.parts.map(
      (_, part) => lain.filter((on) => on === part).length,
    );
    const most = Math.max(0, ...votes);
    const part = 2 * most >= entries.length ? votes.indexOf(most) : null;
    const said = entries.map(({ track }) => track.verdict);
    const word = said[said.length - 1] ?? "HOLD";
    const start = said.findLastIndex((verdict) => verdict !== word) + 1;
    const since = entries[start]?.frame ?? 0;
    const viewsBy = (entry: number) =>
      entries.filter(
        ({ frame }, i) =>
          i <= entry &&
          part !== null &&
          lain[i] === part &&
          frames.get(frame)?.parts[part]?.whole === true,
      ).length;
    const givenTooSoon = (entry: number) => {
      const verdict = said[entry];
      return (
        part !== null &&
        (verdict === "PASS" || verdict === "FAIL") &&
        said[entry - 1] !== verdict &&
        viewsBy(entry) < views[verdict]
      );
    };
    const counts = !givenTooSoon(start);
    return {
      part,
      word: counts ? word : "HOLD",
      reason: counts
        ? (entries[entries.length - 1]?.track.reason ?? null)
        : "early verdict",
      since,
      early: said.some((_, entry) => givenTooSoon(entry)),
      revised: said.filter(
        (verdict, i) =>
          (verdict === "PASS" || verdict === "FAIL") &&
          i + 1 < said.length &&
          said[i + 1] !== verdict,
      ).length,
      score:
        entries.findLast(({ track }) => track.score !== null)?.track.score ??
        null,
      frames: new Set(entries.map(({ frame }) => frame)),
      last: entries[entries.length - 1]?.frame ?? 0,
      offsets: entries.flatMap(({ frame }, i) => {
        const truth = frames.get(frame)?.parts[part ?? -1]?.box;
        const box = boxes[i];
        const single = !scene.parts[part ?? -1]?.touching;
        if (!truth || !box || !single || lain[i] !== part) {
          return [];
        }
        return [
          Math.hypot(
            box[0] + box[2] / 2 - truth[0] - truth[2] / 2,
            box[1] + box[3] / 2 - truth[1] - truth[3] / 2,
          ),
        ];
      }),
    };
  };

  const pointOf = (
    handed: HandedSequence,
    trackOf: ReadonlyMap<number, Followed>,
  ) => {
    let best: {
      value: number;
      x: number;
      y: number;
      frame: number;
      failsItsPart: boolean;
    } | null = null;
    for (const { frame, tracks } of handed.frames) {
      for (const { track, peak } of tracks) {
        const by = trackOf.get(track);
        const part = by?.part ?? null;
        const counted =
          part === null || frames.get(frame)?.parts[part]?.whole === true;
        if (peak && counted && (best === null || peak[2] > best.value)) {
          best = {
            value: peak[2],
            x: peak[0],
            y: peak[1],
            frame,
            failsItsPart:
              part !== null &&
              by?.word === "FAIL" &&
              (scene.parts[part]?.defective === true || !anyDefective),
          };
        }
      }
    }
    return best;
  };

  const judged = (
    handed: HandedSequence,
    trackOf: ReadonlyMap<number, Followed>,
  ): Reading["peak"] => {
    if (scene.label === "normal") {
      return null;
    }
    const point = pointOf(handed, trackOf);
    const at = point ? frames.get(point.frame) : undefined;
    const targets = grown.filter((_, i) => at?.defects[i] ?? true);
    const covered = scene.parts.flatMap(({ box }, i) =>
      (at?.parts[i]?.whole ?? true) ? [box] : [],
    );
    const chance =
      targets.length > 0
        ? unionArea(targets) / unionArea([...targets, ...covered])
        : 0;
    if (!point || !at) {
      return { hit: false, chance };
    }
    const [u, v] = inPhotograph(scene, at.pose, point.x, point.y);
    return {
      hit:
        point.failsItsPart &&
        targets.some(
          ([x, y, w, h]) => u >= x && u <= x + w && v >= y && v <= y + h,
        ),
      chance,
    };
  };

  return (handed: HandedSequence): Reading => {
    const entries = new Map<number, { frame: number; track: HandedTrack }[]>();
    for (const { frame, tracks } of handed.frames) {
      for (const track of tracks) {
        entries.set(track.track, [
          ...(entries.get(track.track) ?? []),
          { frame, track },
        ]);
      }
    }
    const tracks = [...entries].map(
      ([id, list]) => [id, follow(list)] as const,
    );
    const followed = tracks.map(([, track]) => track);
    const parts = scene.parts.map(({ defective, touching }, part) => {
      const mine = followed.filter((track) => track.part === part);
      const saying = (word: Word) =>
        mine.filter((track) => track.word === word);
      const passes = touching
        ? mine.length > 0 && saying("PASS").length === mine.length
        : saying("PASS").length > 0;
      const word: Word =
        saying("FAIL").length > 0 ? "FAIL" : passes ? "PASS" : "HOLD";
      const sinces = saying(word).map((track) => track.since);
      const since =
        touching && word === "PASS" ? Math.max(...sinces) : Math.min(...sinces);
      const holding = saying("HOLD").sort((a, b) => a.last - b.last);
      const together = mine.some((track, i) =>
        mine.some(
          (other, j) =>
            j > i && [...track.frames].some((frame) => other.frames.has(frame)),
        ),
      );
      return {
        word,
        reason:
          word === "HOLD"
            ? (holding[holding.length - 1]?.reason ?? "never tracked")
            : null,
        time: word === "HOLD" ? null : since - (wholeIn[part]?.[0] ?? 0) + 1,
        score: highest(mine.map((track) => track.score)),
        defective,
        touching,
        double: !touching && together,
        switched: !touching && mine.length > 1 && !together,
      };
    });
    const onNothing = followed.filter((track) => track.part === null);
    const verdict: Word =
      parts.some(({ word }) => word === "FAIL") ||
      onNothing.some(({ word }) => word === "FAIL")
        ? "FAIL"
        : parts.every(({ word }) => word === "PASS")
          ? "PASS"
          : "HOLD";
    const reasons = parts.flatMap(({ reason }) => (reason ? [reason] : []));
    const timesOf = (word: Word) =>
      parts.flatMap((part) =>
        part.word === word && part.time !== null ? [part.time] : [],
      );
    const times = verdict === "HOLD" ? [] : timesOf(verdict);
    const single = parts.filter(({ touching }) => !touching);
    const scoresOf = (defective: boolean) =>
      single
        .filter((part) => part.defective === defective)
        .map(({ score }) => score);
    return {
      picture: scene.picture,
      category: scene.category,
      condition: scene.condition,
      label: scene.label,
      verdict,
      onAPart: verdict !== "FAIL" || parts.some(({ word }) => word === "FAIL"),
      reason:
        verdict === "HOLD"
          ? ([...reasons].sort(
              (a, b) =>
                reasons.filter((reason) => reason === b).length -
                reasons.filter((reason) => reason === a).length,
            )[0] ?? null)
          : null,
      time:
        times.length === 0
          ? null
          : verdict === "FAIL"
            ? Math.min(...times)
            : Math.max(...times),
      score: highest(parts.map(({ score }) => score)),
      parts: parts.map(({ word, reason, score, defective, touching }) => ({
        word,
        reason,
        score,
        defective,
        touching,
      })),
      within: pairShare(scoresOf(true), scoresOf(false)),
      peak: judged(handed, new Map(tracks)),
      onNothing: onNothing.length,
      doubles: parts.filter(({ double }) => double).length,
      switches: parts.filter(({ switched }) => switched).length,
      early: followed.filter(({ early }) => early).length,
      revised: followed.reduce((total, { revised }) => total + revised, 0),
      offset: nearestRank(
        followed.flatMap(({ offsets }) => offsets),
        0.5,
      ),
    };
  };
};

export const readAll = (
  scenes: readonly Scene[],
  sequences: readonly HandedSequence[],
  views: Views = VIEWS,
) => {
  const handed = new Map(sequences.map((item) => [item.sequence, item]));
  return scenes.flatMap((scene) => {
    const item = handed.get(scene.sequence);
    return item ? [readerOf(scene, views)(item)] : [];
  });
};

const pooled: Readonly<Record<string, (condition: string) => boolean>> = {
  "every mild": (condition) => condition.endsWith("-mild"),
  "every moderate": (condition) => condition.endsWith("-moderate"),
  "every severe but drops": (condition) =>
    condition.endsWith("-severe") && condition !== "drops-severe",
};

const byPicture = (readings: readonly Reading[]) => {
  const pictures = new Map<string, Reading[]>();
  for (const reading of readings) {
    pictures.set(reading.picture, [
      ...(pictures.get(reading.picture) ?? []),
      reading,
    ]);
  }
  return [...pictures.values()];
};

const isCovered = ({ verdict, onAPart }: Reading) =>
  verdict !== "HOLD" && onAPart;
const isWrong = ({ verdict, label, onAPart }: Reading) =>
  (verdict === "PASS" && label === "anomaly") ||
  (verdict === "FAIL" && (label === "normal" || !onAPart));

export const figuresOf = (
  readings: readonly Reading[],
  condition: string,
  category = "all",
  wanted?: FigureName,
): Figure[] => {
  const inCondition = pooled[condition] ?? ((name) => name === condition);
  const chosen = readings.filter(
    (reading) =>
      inCondition(reading.condition) &&
      (category === "all" || reading.category === category),
  );
  const coverage = mean(chosen.map((reading) => Number(isCovered(reading))));
  const row = (
    figure: FigureName,
    value: number | null,
    of: number,
    interval: readonly [number, number] | null = null,
  ): Figure[] =>
    value === null || coverage === null
      ? []
      : [
          {
            figure,
            condition,
            category,
            value,
            of,
            low: interval?.[0] ?? null,
            high: interval?.[1] ?? null,
            coverage,
          },
        ];
  const averaged = (
    figure: FigureName,
    counted: readonly Reading[],
    valueOf: (reading: Reading) => number,
    everyPictureOnce: boolean,
  ) => {
    const pictures = byPicture(counted);
    const value = mean(counted.map(valueOf));
    return row(
      figure,
      value,
      pictures.length,
      value === null
        ? null
        : everyPictureOnce && pictures.length === counted.length
          ? wilson(value * counted.length, counted.length)
          : bootstrap(pictures, (drawn) => mean(drawn.flat().map(valueOf))),
    );
  };
  const share = (
    figure: FigureName,
    counted: readonly Reading[],
    is: (reading: Reading) => boolean,
  ) => averaged(figure, counted, (reading) => Number(is(reading)), true);

  const anomalous = chosen.filter(({ label }) => label === "anomaly");
  const normal = chosen.filter(({ label }) => label === "normal");
  const failed = ({ verdict }: Reading) => verdict === "FAIL";
  const times = chosen.flatMap(({ time }) => (time === null ? [] : [time]));
  const compared = chosen.filter(({ within }) => within !== null);
  const pointed = chosen.filter(({ peak }) => peak !== null);
  const auroc = (drawn: readonly (readonly Reading[])[]) => {
    const all = drawn.flat();
    const categories = [...new Set(all.map((reading) => reading.category))];
    return mean(
      categories.flatMap((name) => {
        const scores = (label: string) =>
          all
            .filter(
              (reading) => reading.category === name && reading.label === label,
            )
            .map(({ score }) => score);
        const value = pairShare(scores("anomaly"), scores("normal"));
        return value === null ? [] : [value];
      }),
    );
  };
  const partShare = (figure: FigureName, defective: boolean) => {
    const pictures = byPicture(chosen).map((picture) => {
      const parts = picture
        .flatMap((reading) => reading.parts)
        .filter((part) => part.defective === defective);
      return {
        failed: parts.filter(({ word }) => word === "FAIL").length,
        of: parts.length,
      };
    });
    const total = (
      drawn: readonly { failed: number; of: number }[],
      what: "failed" | "of",
    ) => drawn.reduce((sum, picture) => sum + picture[what], 0);
    const shareIn = (drawn: Parameters<typeof total>[0]) => {
      const of = total(drawn, "of");
      return of > 0 ? total(drawn, "failed") / of : null;
    };
    return row(
      figure,
      shareIn(pictures),
      pictures.filter(({ of }) => of > 0).length,
      bootstrap(pictures, shareIn),
    );
  };

  const figures: Readonly<Record<FigureName, () => Figure[]>> = {
    coverage: () => share("coverage", chosen, isCovered),
    "defect recall": () =>
      share(
        "defect recall",
        anomalous,
        (reading) => failed(reading) && reading.onAPart,
      ),
    "early verdicts": () =>
      share("early verdicts", chosen, ({ early }) => early > 0),
    "false alarm": () => share("false alarm", normal, failed),
    "committed wrong": () =>
      share(
        "committed wrong",
        chosen.filter(({ verdict }) => verdict !== "HOLD"),
        isWrong,
      ),
    "time p50": () => row("time p50", nearestRank(times, 0.5), times.length),
    "time p95": () => row("time p95", nearestRank(times, 0.95), times.length),
    "same photograph": () =>
      averaged("same photograph", compared, ({ within }) => within ?? 0, false),
    "peak on the defect": () =>
      share("peak on the defect", pointed, ({ peak }) => peak?.hit ?? false),
    chance: () =>
      row(
        "chance",
        mean(pointed.map(({ peak }) => peak?.chance ?? 0)),
        pointed.length,
      ),
    "picture AUROC": () =>
      row(
        "picture AUROC",
        auroc(byPicture(chosen)),
        byPicture(chosen).length,
        bootstrap(byPicture(chosen), auroc),
      ),
    "part recall": () => partShare("part recall", true),
    "part false alarm": () => partShare("part false alarm", false),
  };
  return wanted
    ? figures[wanted]()
    : Object.values(figures).flatMap((figure) => figure());
};
