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

type Eye = (parts: readonly number[]) => Look;
export type Scorer = {
  readonly name: string;
  readonly what: string;
  readonly looking: (truth: Truth, where: string) => Eye;
};

const ofAPart =
  (eye: (bad: boolean, defect: Box | null, parts: readonly number[]) => Look) =>
  ({ defective, defectInPart }: Truth): Eye =>
  (parts) => {
    const bad = parts.find((part) => defective[part]);
    return parts.length === 0
      ? "not a known part"
      : eye(
          bad !== undefined,
          bad === undefined ? null : (defectInPart[bad] ?? null),
          parts,
        );
  };

const wrongAbout = (share: number): Scorer => ({
  name: `wrong about ${share} of the parts`,
  what: "is wrong about a part in every look at it, with the same box each time",
  looking: (truth) => {
    const own = truth.defective.map((_, part) => {
      const random = streamOf(SEED, "part", truth.id, part);
      return { isWrong: random.uniform() < share, box: thrownBox(random) };
    });
    return ofAPart((bad, defect, parts) => {
      const wrong = parts
        .map((part) => own[part])
        .find((one) => one?.isWrong === true);
      return wrong ? says(!bad, SURE, wrong.box) : says(bad, SURE, defect);
    })(truth);
  },
});

const rightIn = (share: number): Scorer => ({
  name: `right in ${share} of the looks`,
  what: "errs in each look by itself, with its box anywhere on the part",
  looking: (truth, where) => {
    const random = streamOf(
      SEED,
      "look",
      share,
      truth.id,
      truth.condition,
      where,
    );
    return ofAPart((bad, defect) => {
      const isRight = random.uniform() < share;
      const box = thrownBox(random);
      return says(isRight === bad, SURE, isRight ? defect : box);
    })(truth);
  },
});

const steady = (
  name: string,
  what: string,
  size: number,
  onNothing: Look = "not a known part",
): Scorer => ({
  name,
  what,
  looking: (truth) => {
    const eye = ofAPart((bad, defect) => says(bad, size, defect))(truth);
    return (parts) => (parts.length === 0 ? onNothing : eye(parts));
  },
});

export const RIGHT = steady(
  "always right",
  "tests the machine, and says nothing of evidence",
  SURE,
);

export const SCORERS: readonly Scorer[] = [
  wrongAbout(0.05),
  wrongAbout(0.1),
  rightIn(0.9),
  rightIn(0.8),
  steady("unsure", "is on the right side with a ratio of 0.5", 0.5),
  steady("silent", "gives a ratio of nought", 0),
  RIGHT,
  steady(
    "calls nothing bad",
    "is always right of a part, and takes a box on nothing for a defective one",
    SURE,
    says(true, SURE, ON_NOTHING),
  ),
];
