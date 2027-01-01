import { FRAME, streamOf, type Box, type Random } from "@kickout-lane/core";
import type * as Core from "@kickout-lane/core";
import { roundBoth, type Handed } from "./boxes.ts";
import {
  belts,
  beltOfParts,
  boxesAt,
  everyNth,
  numbersOfParts,
  shaken,
  shown,
  timeOf,
  type Film,
  type Seen,
} from "./drawn.ts";

export type Line = {
  readonly trackerOf: () => Core.Tracker;
  readonly coast: number;
} & Pick<typeof Core, "cropsFor" | "framesLeft" | "liesInside" | "looksOf">;

const BELTS = 24;
const BELTS_WITH_GAPS = 8;
const APART = [1, 4, 5] as const;
const BREATH = 5;
const MUCH_LARGER = 1.5;
const SHAKEN = 25;
const SHAKEN_FOR_NUMBERS = 15;
const SHAKEN_HARD = 40;
const BELTS_SHAKEN_HARD = 100;
const MAY_LOSE = 5;
const PHONE_RATES = [4, 5] as const;
const CLEAR = [60, 140];

const holds = (truth: boolean, what: string) => {
  if (!truth) {
    throw new Error(what);
  }
};

const bentAt =
  (film: Film, random: Random, missed = 0.1) =>
  (frame: number): readonly Handed[] =>
    boxesAt(film, frame).flatMap(({ box: [x, y, w, h], of }) => {
      const [a = 0, b = 0, c = 0, d = 0] = [0, 1, 2, 3].map(() =>
        random.between(-BREATH, BREATH),
      );
      return random.uniform() < missed
        ? []
        : [{ box: [x + a, y + b, w + c - a, h + d - b] as Box, of }];
    });

const remembered = (handedAt: (frame: number) => readonly Handed[]) => {
  const kept = new Map<number, readonly Handed[]>();
  return (frame: number) => {
    const known = kept.get(frame) ?? handedAt(frame);
    kept.set(frame, known);
    return known;
  };
};

const onBentBelts = (
  name: string,
  check: (
    film: Film,
    frames: readonly number[],
    handedAt: (frame: number) => readonly Handed[],
    random: Random,
  ) => void,
  make: typeof beltOfParts = beltOfParts,
) => {
  belts(name, BELTS, make).forEach(({ film, random }, i) => {
    const apart = APART[i % APART.length] ?? 1;
    check(
      film,
      everyNth(film.frames, apart),
      remembered(bentAt(film, random)),
      random,
    );
  });
};

const oneNumberEach = (seen: readonly Seen[], when: string) => {
  const owners = new Map<number, number>();
  for (const [part, numbers] of numbersOfParts(seen)) {
    holds(
      numbers.length === 1,
      `${when}: part ${part} has had ${numbers.length} numbers`,
    );
    const [number = 0] = numbers;
    holds(
      !owners.has(number),
      `${when}: parts ${owners.get(number)} and ${part} have one number`,
    );
    owners.set(number, part);
  }
};

const sameParts = (a: readonly Seen[], b: readonly Seen[], when: string) => {
  const named = new Map<number, number>();
  a.forEach(({ numberOf, frame }, i) => {
    const other = b[i]?.numberOf ?? new Map<number, number>();
    holds(numberOf.size === other.size, `${when}: another count in ${frame}`);
    for (const [part, number] of numberOf) {
      const theirs = other.get(part) ?? NaN;
      holds(
        (named.get(number) ?? theirs) === theirs,
        `${when}: part ${part} goes on under another number in ${frame}`,
      );
      named.set(number, theirs);
    }
  });
};

const chosenParts = (line: Line, seen: readonly Seen[], crops: number) => {
  const looks = line.looksOf();
  return seen.map(({ tracked, numberOf }) => {
    const partOf = new Map(
      [...numberOf].map(([part, number]) => [number, part]),
    );
    const chosen = looks.choose(tracked, null, crops);
    chosen.forEach((number) => {
      looks.looked(number, 4);
    });
    return chosen
      .map((number) => partOf.get(number) ?? -1)
      .sort((a, b) => a - b)
      .join(" ");
  });
};

const shuffled = <T>(values: readonly T[], random: Random) =>
  values
    .map((value) => ({ value, at: random.uniform() }))
    .sort((a, b) => a.at - b.at)
    .map(({ value }) => value);

const mirrored = (axis: 0 | 1, handed: readonly Handed[]) =>
  handed.map(({ box: [x, y, w, h], of }) => ({
    box: (axis === 0
      ? [FRAME.width - x - w, y, w, h]
      : [x, FRAME.height - y - h, w, h]) as Box,
    of,
  }));

const gapsOf = (coast: number, apart: number) =>
  Math.floor((coast + 1e-6) / timeOf(apart));

const shakenBelts = (count: number, by: number) =>
  belts("shaken", count, (own) =>
    beltOfParts(own, { gap: CLEAR, lanes: 1 + own.integer(3) }),
  ).map(({ film, random }) => shaken(film, random, by));

const wholeViewsKeepOneNumber = (line: Line, film: Film, apart: number) => {
  const seen = shown(line.trackerOf(), film, everyNth(film.frames, apart));
  oneNumberEach(
    seen.map((one) => ({
      ...one,
      numberOf: new Map(
        [...one.numberOf].filter(([part]) => {
          const { w = 0, middleAt } = film.parts[part] ?? {};
          const [x = 0] = middleAt?.(one.frame) ?? [];
          return x >= w / 2 && x <= FRAME.width - w / 2;
        }),
      ),
    })),
    `every ${apart}, shaken`,
  );
};

type Property = {
  readonly name: string;
  readonly holds: (line: Line) => void;
};

export const properties: readonly Property[] = [
  {
    name: "a box belongs to one track at most, and a track takes one box a frame",
    holds: (line) => {
      const check: Parameters<typeof onBentBelts>[1] = (
        film,
        frames,
        handedAt,
      ) => {
        const seen = shown(line.trackerOf(), film, frames, handedAt);
        for (const { frame, handed, tracked } of seen) {
          const found = tracked.tracks.filter((track) => track.found);
          const boxes = new Set(found.map(({ box }) => box));
          holds(
            boxes.size === found.length,
            `a box has two tracks in ${frame}`,
          );
          holds(
            found.every(({ box }) => handed.some((own) => own.box === box)),
            `a box that nobody handed in is called found in ${frame}`,
          );
          holds(
            new Set(tracked.tracks.map(({ number }) => number)).size ===
              tracked.tracks.length,
            `a number stands twice in ${frame}`,
          );
        }
      };
      onBentBelts("one box", check);
      onBentBelts("one box, crowded", check, (random) =>
        beltOfParts(random, { gap: [-90, -20] }),
      );
    },
  },
  {
    name: "a number is never given twice in a run",
    holds: (line) => {
      onBentBelts(
        "numbers",
        (film, frames, handedAt) => {
          const given = new Map<number, string>();
          for (const { tracked, frame } of shown(
            line.trackerOf(),
            film,
            frames,
            handedAt,
          )) {
            for (const { number, began, lot } of tracked.tracks) {
              const who = `${began}/${lot}`;
              holds(
                (given.get(number) ?? who) === who,
                `${number} is given again in ${frame}`,
              );
              given.set(number, who);
            }
          }
        },
        (random) => beltOfParts(random, { rows: 18 }),
      );
    },
  },
  {
    name: "the order in which the boxes come in changes nothing",
    holds: (line) => {
      onBentBelts("order", (film, frames, handedAt, random) => {
        const first = shown(line.trackerOf(), film, frames, handedAt);
        const second = shown(line.trackerOf(), film, frames, (frame) =>
          shuffled(handedAt(frame), random),
        );
        first.forEach(({ numberOf, frame }, i) => {
          for (const [part, number] of numberOf) {
            holds(
              second[i]?.numberOf.get(part) === number,
              `part ${part} has another number in ${frame}`,
            );
          }
        });
      });
    },
  },
  {
    name: "the belt the other way and the picture mirrored change nothing but the mirror",
    holds: (line) => {
      const check: Parameters<typeof onBentBelts>[1] = (
        film,
        frames,
        handedAt,
      ) => {
        const first = shown(line.trackerOf(), film, frames, handedAt);
        for (const axis of [0, 1] as const) {
          const second = shown(line.trackerOf(), film, frames, (frame) =>
            mirrored(axis, handedAt(frame)),
          );
          const when = axis === 0 ? "the other way" : "upside down";
          sameParts(first, second, when);
          const [a, b] = [first, second].map((seen) =>
            chosenParts(line, seen, 1),
          );
          a?.forEach((parts, i) => {
            holds(parts === b?.[i], `${when}: another part gets the crop`);
          });
        }
      };
      onBentBelts("mirror", check);
      onBentBelts("mirror, shaken", check, (random) =>
        shaken(beltOfParts(random), random, SHAKEN),
      );
    },
  },
  {
    name: "with other numbers on the tracks the same parts get the crops",
    holds: (line) => {
      onBentBelts("other numbers", (film, frames, handedAt, random) => {
        const names = shuffled(
          Array.from({ length: 999 }, (_, i) => i),
          random,
        );
        const rename = (number: number) => names[number] ?? NaN;
        const looks = new Map<number, number>();
        for (const { tracked, frame } of shown(
          line.trackerOf(),
          film,
          frames,
          handedAt,
        )) {
          const asking = tracked.tracks.map((track) => ({
            ...track,
            needs: 4 - (looks.get(track.number) ?? 0),
          }));
          const chosen = line.cropsFor(asking, 2, tracked.between);
          const other = line.cropsFor(
            shuffled(asking, random).map((track) => ({
              ...track,
              number: rename(track.number),
            })),
            2,
            tracked.between,
          );
          holds(
            chosen.map(rename).join() === other.join(),
            `another part gets the crop in ${frame}`,
          );
          chosen.forEach((number) => {
            looks.set(number, (looks.get(number) ?? 0) + 1);
          });
        }
      });
    },
  },
  {
    name: "a part that runs evenly keeps its number through any gap shorter than the coasting time",
    holds: (line) => {
      for (const { film } of belts("gaps", BELTS_WITH_GAPS)) {
        for (const apart of APART) {
          const frames = everyNth(film.frames, apart);
          oneNumberEach(
            shown(line.trackerOf(), film, frames),
            `every ${apart}, no gap`,
          );
          const longest = gapsOf(line.coast, apart);
          for (let gap = 2; gap <= longest; gap += 1) {
            for (const from of [8, 14, 21].filter(
              (at) => at + gap < frames.length,
            )) {
              oneNumberEach(
                shown(
                  line.trackerOf(),
                  film,
                  frames.filter((_, i) => i <= from || i >= from + gap),
                ),
                `every ${apart}, frames gone for ${gap - 1}`,
              );
              const blind = new Set(frames.slice(from + 1, from + gap));
              oneNumberEach(
                shown(line.trackerOf(), film, frames, (frame) =>
                  boxesAt(film, frame).filter(
                    ({ of: [part = 0] }) => part % 3 !== 0 || !blind.has(frame),
                  ),
                ),
                `every ${apart}, every third part missed for ${gap - 1}`,
              );
            }
          }
        }
      }
    },
  },
  {
    name: "in a row of parts that are all alike each keeps its number while the first ones leave",
    holds: (line) => {
      for (const direction of [1, -1]) {
        for (const spacing of [150, 170, 200, 260]) {
          const film: Film = {
            parts: Array.from({ length: 10 }, (_, i) => ({
              w: 130,
              h: 110,
              middleAt: (t: number) => [
                direction > 0
                  ? 21 * t - 100 - spacing * i
                  : FRAME.width + 100 + spacing * i - 21 * t,
                300,
              ],
            })),
            frames: 150,
          };
          for (const apart of APART) {
            oneNumberEach(
              shown(line.trackerOf(), film, everyNth(film.frames, apart)),
              `every ${apart}, ${spacing} px from one to the next`,
            );
          }
        }
      }
    },
  },
  {
    name: "after a gap longer than the coasting time a part has another number",
    holds: (line) => {
      const film: Film = {
        parts: [{ w: 300, h: 200, middleAt: (t) => [250 + 4 * t, 360] }],
        frames: 200,
      };
      for (const apart of APART) {
        const missed = gapsOf(line.coast, apart) + 1;
        const frames = everyNth(200, apart).filter(
          (_, i) => i <= 3 || i >= 3 + missed,
        );
        const numbers = numbersOfParts(
          shown(line.trackerOf(), film, frames),
        ).get(0);
        holds(numbers?.length === 2, `every ${apart}: ${numbers?.join(" ")}`);
      }
    },
  },
  {
    name: "two parts that lie close or touch never exchange their numbers",
    holds: (line) => {
      for (const { film, random } of belts("close", BELTS, (own) =>
        beltOfParts(own, { gap: [-12, 4] }),
      )) {
        for (const apart of APART) {
          const frames = everyNth(film.frames, apart);
          const bent = remembered(bentAt(film, random, 0));
          oneNumberEach(
            shown(line.trackerOf(), film, frames, bent),
            `every ${apart}, breathing`,
          );
          const under = gapsOf(line.coast, apart) - 1;
          const [a, b] = [2, 3];
          const inViewOfBoth = frames.filter((frame) => {
            const there = boxesAt(film, frame).map(({ of: [part] }) => part);
            return there.includes(a) && there.includes(b);
          });
          const together = new Set(inViewOfBoth.slice(2, 2 + under));
          const seen = shown(line.trackerOf(), film, frames, (frame) => {
            const all = boxesAt(film, frame);
            const both = all.filter(({ of: [part] }) =>
              [a, b].some((one) => one === part),
            );
            const [first, second] = both;
            return together.has(frame) && first && second
              ? [
                  ...all.filter((one) => !both.includes(one)),
                  { box: roundBoth(first.box, second.box), of: [a, b] },
                ]
              : all;
          });
          oneNumberEach(seen, `every ${apart}, two under one box for ${under}`);
          for (const { frame, handed, tracked } of seen) {
            const both = handed.find(({ of }) => of.length > 1);
            const larger = Math.max(
              ...boxesAt(film, frame).flatMap(({ box: [, , w, h], of }) =>
                of[0] === a || of[0] === b ? [w * h] : [],
              ),
            );
            holds(
              !both ||
                both.box[2] * both.box[3] < MUCH_LARGER * larger ||
                !tracked.tracks.some(
                  ({ box, found }) => found && box === both.box,
                ),
              `every ${apart}: a box round two parts could get a crop in ${frame}`,
            );
          }
        }
      }
    },
  },
  {
    name: "a new part that comes in where another has just left has a number of its own",
    holds: (line) => {
      for (const apart of APART) {
        for (const wait of [1, 2, 5, 9]) {
          for (const w of [70, 130, 300]) {
            const speed = 20;
            const gone = Math.ceil((FRAME.width - 600 + w / 2) / speed);
            const film: Film = {
              parts: [
                { w, h: 150, middleAt: (t) => [600 + speed * t, 360] },
                {
                  w,
                  h: 150,
                  from: gone + wait,
                  middleAt: (t) => [
                    FRAME.width + w / 2 - speed * (t - gone - wait),
                    360,
                  ],
                },
              ],
              frames: gone + 70,
            };
            oneNumberEach(
              shown(line.trackerOf(), film, everyNth(film.frames, apart)),
              `every ${apart}, ${w} px wide, ${wait} frames later`,
            );
          }
        }
      }
    },
  },
  {
    name: "every track ends once, with one word, and none is left when the run ends",
    holds: (line) => {
      onBentBelts("words", (film, frames, handedAt, random) => {
        const tracker = line.trackerOf();
        const looks = line.looksOf();
        const begun = new Set<number>();
        const words = new Map<number, string>();
        const leave = (ended: readonly number[]) => {
          looks.leave(ended).forEach(({ number, word }) => {
            holds(!words.has(number), `${number} ends twice`);
            holds(word.length > 0, `${number} ends without a word`);
            words.set(number, word);
          });
        };
        const stop = 10 + random.integer(frames.length - 10);
        for (const { tracked } of shown(
          tracker,
          film,
          frames.slice(0, stop),
          handedAt,
        )) {
          tracked.tracks.forEach(({ number }) => {
            holds(!words.has(number), `${number} goes on after its end`);
            begun.add(number);
          });
          looks.choose(tracked, null, 1).forEach((number) => {
            looks.looked(number, 4);
          });
          leave(tracked.ended);
        }
        leave(tracker.end());
        holds(
          begun.size === words.size,
          `${begun.size} began and ${words.size} ended`,
        );
        holds(tracker.end().length === 0, "a track is left after the end");
      });
    },
  },
  {
    name: "a crop goes to a part that can still use it, and none is left over while one could",
    holds: (line) => {
      const random = streamOf("kickout-lane-tracker-drawn-1", "crops");
      for (let i = 0; i < 4000; i += 1) {
        const between = random.uniform() < 0.1 ? null : random.between(33, 230);
        const asking = Array.from({ length: random.integer(9) }, (_, n) => {
          const w = random.between(40, 300);
          return {
            number: n + 1,
            box: [
              random.between(-20, FRAME.width - w + 20),
              random.between(0, 400),
              w,
              random.between(40, 300),
            ] as Box,
            speed: [
              random.uniform() < 0.1
                ? null
                : random.sign() * random.between(0.4, 0.8),
              random.uniform() < 0.1 ? null : random.between(-0.02, 0.02),
            ] as const,
            found: random.uniform() < 0.9,
            lot: random.next(),
            needs: random.integer(5),
          };
        });
        const crops = 1 + random.integer(2);
        const chosen = line.cropsFor(asking, crops, between);
        const open = asking.filter(
          ({ found, box, needs }) =>
            found &&
            needs > 0 &&
            box[2] >= 64 &&
            box[0] >= 1 &&
            box[1] >= 1 &&
            box[0] + box[2] <= FRAME.width - 1 &&
            box[1] + box[3] <= FRAME.height - 1,
        );
        const reaches = ({ box, speed, needs }: (typeof asking)[number]) => {
          if (between === null) {
            return true;
          }
          const later = (needs - 1) * between;
          const x = box[0] + (speed[0] ?? 0) * later;
          const y = box[1] + (speed[1] ?? 0) * later;
          return (
            x >= 1 &&
            y >= 1 &&
            x + box[2] <= FRAME.width - 1 &&
            y + box[3] <= FRAME.height - 1
          );
        };
        const got = open.filter(({ number }) => chosen.includes(number));
        const without = open.filter(({ number }) => !chosen.includes(number));
        holds(chosen.length <= crops, "more crops than the step allows");
        holds(
          new Set(chosen).size === chosen.length,
          "a part twice in a frame",
        );
        holds(
          got.length === chosen.length,
          "a crop for a part that cannot be looked at",
        );
        holds(
          chosen.length === Math.min(crops, open.length),
          "a crop is left over while a part could use it",
        );
        holds(
          !got.some((one) => !reaches(one)) || !without.some(reaches),
          "a crop goes to a part that can no longer reach a verdict",
        );
        holds(
          got
            .filter(reaches)
            .every((one) =>
              without
                .filter(reaches)
                .every((other) => other.needs >= one.needs),
            ),
          "a part further from its verdict goes first",
        );
      }
    },
  },
  {
    name: "among parts equally near to a verdict the one that leaves first goes first, and then the lot decides",
    holds: (line) => {
      const part = (number: number, x: number, lot: number) => ({
        number,
        box: [x, 300, 100, 100] as Box,
        speed: [0.6, 0] as const,
        found: true,
        lot,
        needs: 4,
      });
      const first = (asking: Parameters<Line["cropsFor"]>[0]) =>
        line.cropsFor(asking, 1, 167)[0];
      holds(
        first([part(1, 200, 1), part(2, 600, 9)]) === 2,
        "the one that stays longer goes first",
      );
      holds(
        first([part(1, 600, 9), part(2, 610, 1)]) === 2,
        "in one frame's reach it is not the lot that decides",
      );
      const upper = belts("the lot", 400, (random) =>
        beltOfParts(random, { lanes: 2, gap: [20, 40], rows: 2 }),
      ).flatMap(({ film }) => {
        const tracks =
          shown(line.trackerOf(), film, [30, 31]).at(-1)?.tracked.tracks ?? [];
        const [a, b] = tracks;
        return a && b && a.box[1] !== b.box[1]
          ? [a.lot < b.lot === a.box[1] < b.box[1]]
          : [];
      });
      const share = upper.filter(Boolean).length / upper.length;
      holds(
        upper.length > 100 && share > 0.4 && share < 0.6,
        `the lot serves one side of the belt: ${share}`,
      );
    },
  },
  {
    name: "nothing is carried from one run to the next",
    holds: (line) => {
      onBentBelts("runs", (film, frames, handedAt) => {
        const first = shown(line.trackerOf(), film, frames, handedAt);
        const second = shown(line.trackerOf(), film, frames, handedAt);
        first.forEach(({ numberOf, frame }, i) => {
          for (const [part, number] of numberOf) {
            holds(
              second[i]?.numberOf.get(part) === number,
              `part ${part} has another number in ${frame} of the second run`,
            );
          }
        });
      });
    },
  },
  {
    name: "a shift of the picture that is not sure changes nothing, and a wrong one that is called sure costs an even belt no number",
    holds: (line) => {
      for (const { film, random } of belts("the picture", BELTS)) {
        for (const apart of APART) {
          const frames = everyNth(film.frames, apart);
          const alone = shown(line.trackerOf(), film, frames);
          const wrong = (sure: number) => () => ({
            dx: random.between(-160, 160),
            dy: random.between(-20, 20),
            sure,
          });
          const handedAt = (frame: number) => boxesAt(film, frame);
          const unsure = shown(
            line.trackerOf(),
            film,
            frames,
            handedAt,
            wrong(1.1),
          );
          alone.forEach(({ numberOf, frame }, i) => {
            for (const [part, number] of numberOf) {
              holds(
                unsure[i]?.numberOf.get(part) === number,
                `an unsure shift gives part ${part} another number in ${frame}`,
              );
            }
          });
          oneNumberEach(
            shown(line.trackerOf(), film, frames, handedAt, wrong(9)),
            `every ${apart}, a wrong shift called sure`,
          );
        }
      }
    },
  },
  {
    name: "on a belt that is shaken anew in every frame all whole views of a part carry one number, of those that come in as well",
    holds: (line) => {
      for (const film of shakenBelts(BELTS, SHAKEN_FOR_NUMBERS)) {
        for (const apart of APART) {
          wholeViewsKeepOneNumber(line, film, apart);
        }
      }
    },
  },
  {
    name: "a box on nothing inside a part costs that part neither its number nor a view",
    holds: (line) => {
      for (const { film, random } of belts("inside", BELTS, (own) =>
        beltOfParts(own, { gap: CLEAR, lanes: 2 }),
      )) {
        const wide = film.parts.findIndex(({ w, h }) => w >= 150 && h >= 120);
        const host = film.parts[wide];
        if (!host) {
          continue;
        }
        const [across, down] = [random.uniform(), random.uniform()];
        const insideAt = (frame: number): Handed => {
          const [x, y] = host.middleAt(frame);
          return {
            box: [
              x - host.w / 2 + across * (host.w - 70),
              y - host.h / 2 + down * (host.h - 60),
              70,
              60,
            ],
            of: [],
          };
        };
        for (const apart of APART) {
          const frames = everyNth(film.frames, apart);
          const whole = frames.filter((frame) => {
            const [x] = host.middleAt(frame);
            return x > host.w && x < FRAME.width - host.w;
          });
          const strange = new Set(whole.slice(1, 3));
          const seen = shown(line.trackerOf(), film, frames, (frame) => [
            ...boxesAt(film, frame),
            ...(strange.has(frame) ? [insideAt(frame)] : []),
          ]);
          oneNumberEach(seen, `every ${apart}, a box inside a part`);
          for (const { frame, numberOf } of seen) {
            holds(
              !whole.includes(frame) || numberOf.has(wide),
              `every ${apart}: the part has no number in ${frame}`,
            );
          }
        }
      }
    },
  },
];

export const askedOfTheWinner: Property = {
  name: "at a phone's rates hardly any belt that is shaken as hard as severe shake loses a number",
  holds: (line) => {
    const films = shakenBelts(BELTS_SHAKEN_HARD, SHAKEN_HARD);
    for (const apart of PHONE_RATES) {
      const lost = films.filter((film) => {
        try {
          wholeViewsKeepOneNumber(line, film, apart);
          return false;
        } catch {
          return true;
        }
      });
      holds(
        lost.length <= MAY_LOSE,
        `every ${apart}: ${lost.length} of ${films.length} belts lose a number`,
      );
    }
  },
};

export const brokenBy = (line: Line): readonly string[] =>
  properties.flatMap(({ name, holds: ask }) => {
    try {
      ask(line);
      return [];
    } catch (error) {
      return [`${name}: ${error instanceof Error ? error.message : "?"}`];
    }
  });
