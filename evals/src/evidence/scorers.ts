import {
  conditionName,
  streamOf,
  type Box,
  type Look,
  type Random,
} from "@kickout-lane/core";
import type { Job } from "../harness/choice.ts";
import { defectiveParts } from "../harness/made.ts";
import { sceneOf } from "../harness/scenes.ts";
import { sightOf } from "../harness/sight.ts";

const SEED = "kickout-lane-evidence-scorer-1";
const SURE = 1.5;
const LEAST_BOX = 0.05;
const THROWN = 0.3;
const ON_NOTHING: Box = [0.35, 0.35, THROWN, THROWN];

export type Truth = {
  readonly id: string;
  readonly condition: string;
  readonly defective: readonly boolean[];
  readonly defectInPart: readonly (Box | null)[];
};

const middleOf = ([x, y, w, h]: Box) => [x + w / 2, y + h / 2] as const;

export const truthOf = ({ entry, condition }: Job): Truth => {
  const scene = sceneOf(entry, condition);
  const bad = scene.label === "anomaly" ? defectiveParts(sightOf(scene)) : [];
  return {
    id: entry.id,
    condition: conditionName(condition),
    defective: scene.parts.map((_, part) => bad.includes(part)),
    defectInPart: scene.parts.map(({ box: [x, y, w, h] }, part) => {
      const defect =
        scene.defects.find((one) => {
          const [u, v] = middleOf(one);
          return u >= x && u <= x + w && v >= y && v <= y + h;
        }) ?? scene.defects[0];
      return bad.includes(part) && defect
        ? [
            (defect[0] - x) / w,
            (defect[1] - y) / h,
            Math.max(LEAST_BOX, defect[2] / w),
            Math.max(LEAST_BOX, defect[3] / h),
          ]
        : null;
    }),
  };
};

const thrownBox = (random: Random): Box => [
  random.between(0, 1 - THROWN),
  random.between(0, 1 - THROWN),
  THROWN,
  THROWN,
];
const says = (bad: boolean, size: number, defectInPart: Box | null): Look => ({
  ratio: bad ? size : -size,
  defectInPart: bad ? defectInPart : null,
});

export type At = { readonly frame: number; readonly handed: number };
type Eye = (parts: readonly number[], at?: At) => Look;
export type Scorer = {
  readonly name: string;
  readonly what: string;
  readonly draws: number;
  readonly looking: (truth: Truth, where: string, draw?: number) => Eye;
};
type OfAPart = (
  bad: boolean,
  defect: Box | null,
  parts: readonly number[],
) => Look;

export const DRAWS = 8;
const NOT_KNOWN: Look = "not a known part";

const seeded = (draw: number, ...key: readonly (string | number)[]) =>
  streamOf(SEED, ...key, ...(draw === 0 ? [] : [draw]));

const eyeOf =
  (
    { defective, defectInPart }: Truth,
    ofAPart: OfAPart,
    onNothing: () => Look = () => NOT_KNOWN,
  ): Eye =>
  (parts) => {
    const bad = parts.find((part) => defective[part]);
    return parts.length === 0
      ? onNothing()
      : ofAPart(
          bad !== undefined,
          bad === undefined ? null : (defectInPart[bad] ?? null),
          parts,
        );
  };

const wrongAbout = (share: number): Scorer => ({
  name: `wrong about ${share} of the parts`,
  what: "is wrong about a part in every look at it, with the same box each time",
  draws: DRAWS,
  looking: (truth, _, draw = 0) => {
    const own = truth.defective.map((_, part) => {
      const random = seeded(draw, "part", truth.id, part);
      return { isWrong: random.uniform() < share, box: thrownBox(random) };
    });
    return eyeOf(truth, (bad, defect, parts) => {
      const wrong = parts
        .map((part) => own[part])
        .find((one) => one?.isWrong === true);
      return wrong ? says(!bad, SURE, wrong.box) : says(bad, SURE, defect);
    });
  },
});

const rightIn = (
  share: number,
  name: string,
  what: string,
  size = Math.log(share / (1 - share)),
): Scorer => ({
  name: `right in ${share} of the looks${name}`,
  what: `errs in each look by itself, with its box anywhere on the part, and ${what}`,
  draws: DRAWS,
  looking: (truth, where, draw = 0) => {
    const random = seeded(
      draw,
      "look",
      share,
      truth.id,
      truth.condition,
      where,
    );
    return eyeOf(truth, (bad, defect) => {
      const isRight = random.uniform() < share;
      const box = thrownBox(random);
      return says(isRight === bad, size, isRight ? defect : box);
    });
  },
});

const steady = (
  name: string,
  what: string,
  size: number,
  onNothing: Look = NOT_KNOWN,
): Scorer => ({
  name,
  what,
  draws: 1,
  looking: (truth) =>
    eyeOf(
      truth,
      (bad, defect) => says(bad, size, defect),
      () => onNothing,
    ),
});

const WANDERS = 0.05;
const wandering: Scorer = {
  name: `always right, its box wanders by ${WANDERS}`,
  what: "is right in every look, with its box moved each time by up to so much of the part's sides either way",
  draws: DRAWS,
  looking: (truth, where, draw = 0) => {
    const random = seeded(draw, "wanders", truth.id, truth.condition, where);
    const moved = () => random.between(-WANDERS, WANDERS);
    return eyeOf(truth, (bad, defect) =>
      says(
        bad,
        SURE,
        defect && [
          defect[0] + moved(),
          defect[1] + moved(),
          defect[2],
          defect[3],
        ],
      ),
    );
  },
};

const ofNothing = (
  name: string,
  what: string,
  look: (random: Random) => Look,
): Scorer => ({
  name,
  what: `is always right of a part, and of a box on nothing ${what}`,
  draws: DRAWS,
  looking: (truth, where, draw = 0) => {
    const random = seeded(draw, name, truth.id, truth.condition, where);
    return eyeOf(
      truth,
      (bad, defect) => says(bad, SURE, defect),
      () => look(random),
    );
  },
});

export const RIGHT = steady(
  "always right",
  "tests the machine, and says nothing of evidence",
  SURE,
);
export const SILENT = steady("silent", "gives a ratio of nought", 0);

export const OF_PARTS: readonly Scorer[] = [
  wrongAbout(0.05),
  wrongAbout(0.1),
  rightIn(0.9, "", "says so"),
  rightIn(0.8, "", "says so"),
  rightIn(0.8, ", and claims 1.5", "says more than it knows", SURE),
  steady("unsure", "is on the right side with a ratio of 0.5", 0.5),
  wandering,
  RIGHT,
];
export const OF_NOTHING: readonly Scorer[] = [
  steady(
    "calls nothing bad",
    "is always right of a part, and says of a box on nothing that it is defective, at the same place each time",
    SURE,
    says(true, SURE, ON_NOTHING),
  ),
  ofNothing(
    "calls nothing bad, anywhere",
    "says that it is defective, at another place each time",
    (random) => says(true, SURE, thrownBox(random)),
  ),
  ofNothing(
    "knows nothing in half of its looks",
    "says so in half of its looks by chance, and in the others that it is defective, at the same place",
    (random) =>
      random.uniform() < 0.5 ? NOT_KNOWN : says(true, SURE, ON_NOTHING),
  ),
  steady(
    "calls nothing good",
    "is always right of a part, and says of a box on nothing that it is good",
    SURE,
    says(false, SURE, null),
  ),
];
export const SCORERS: readonly Scorer[] = [...OF_PARTS, SILENT, ...OF_NOTHING];
