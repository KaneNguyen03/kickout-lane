import { bootstrap, mean } from "../harness/statistics.ts";
import {
  FOLDS,
  errorOfDifference,
  foldOf,
  numberOf,
  type Picture,
} from "./choose.ts";

export type Answers = {
  readonly spoiled: boolean;
  readonly bothSizes: boolean;
  readonly light: boolean;
};
export const AT_FIRST: Answers = {
  spoiled: false,
  bothSizes: true,
  light: false,
};
export const lettersOf = ({ spoiled, bothSizes, light }: Answers) =>
  [spoiled, bothSizes, light].map((answer) => (answer ? "y" : "n")).join("");

export type Where = "clean" | "far" | "spoiled" | "mild" | "moderate";
const LEVELS = ["clean", "mild", "moderate"] as const;
export type Reader = (
  setting: string,
  answers: Answers,
  where: Where,
) => readonly Picture[];

export const averaged = (
  every: readonly (readonly Picture[])[],
): readonly Picture[] =>
  (every[0] ?? []).map(({ pair }, i) => {
    const own = every.flatMap((pictures) => pictures[i] ?? []);
    return {
      pair,
      hit: mean(own.map(({ hit }) => Number(hit ?? 0))) ?? 0,
      within: mean(
        own.flatMap(({ within }) => (within === null ? [] : [within])),
      ),
    };
  });

export type Difference = { readonly gain: number; readonly error: number };
export const against = (
  one: readonly Picture[],
  other: readonly Picture[],
): Difference => ({
  gain: numberOf(one) - numberOf(other),
  error: errorOfDifference(one, other),
});
const wins = ({ gain, error }: Difference) => gain > error;
const loses = ({ gain, error }: Difference) => gain < 0 && -gain >= error;

export type At = (where: Where) => readonly Picture[];
export const overLevels = (read: At) => averaged(LEVELS.map(read));

export const setAgainst = (
  own: readonly Picture[],
  other: readonly Picture[],
  by: "hit" | "within",
) => {
  const pairs = own.flatMap((picture, i) => {
    const [a, b] = [picture[by], other[i]?.[by] ?? null];
    return a === null || b === null ? [] : [Number(a) - Number(b)];
  });
  return {
    difference: mean(pairs),
    between: bootstrap(pairs, mean),
    pictures: pairs.length,
  };
};

export const askedAgain = (
  clean: At,
  spoiled: At,
  keep: (pair: string) => boolean,
) => {
  const own = (at: At) => overLevels(at).filter(({ pair }) => keep(pair));
  const told = against(own(spoiled), own(clean));
  return { told, spoiled: wins(told) };
};

export const agreedOn = (answers: readonly boolean[]) =>
  answers.length > 0 && answers.every((answer) => answer);

export const runsWhere = (
  backbone: readonly Picture[],
  light: readonly Picture[],
) => {
  const told = against(backbone, light);
  return { told, runs: wins(told) ? "the backbone" : "light" };
};

export const answersFor = (
  read: Reader,
  setting: string,
  keep: (pair: string) => boolean,
) => {
  const on = (answers: Answers, ...wheres: readonly Where[]) =>
    averaged(wheres.map((where) => read(setting, answers, where))).filter(
      ({ pair }) => keep(pair),
    );
  let answers = AT_FIRST;
  const spoiled = { ...answers, spoiled: true };
  const noisy = against(on(spoiled, "spoiled"), on(answers, "spoiled"));
  const clean = against(on(spoiled, "clean"), on(answers, "clean"));
  if (wins(noisy) && !loses(clean)) {
    answers = spoiled;
  }
  const own = { ...answers, bothSizes: false };
  const sizes = against(on(own, "clean", "far"), on(answers, "clean", "far"));
  if (wins(sizes)) {
    answers = own;
  }
  const withLight = { ...answers, light: true };
  const light = against(on(withLight, "clean"), on(answers, "clean"));
  return {
    answers: wins(light) ? withLight : answers,
    told: { noisy, clean, sizes, light },
  };
};

export const allAnswers = (
  read: Reader,
  settings: readonly string[],
  taken: string,
) => {
  const folds = Array.from({ length: FOLDS }, (_, fold) => {
    const setting = settings[fold] ?? taken;
    return {
      setting,
      ...answersFor(read, setting, (pair) => foldOf(pair) !== fold),
    };
  });
  const agreed = (name: keyof Answers) => {
    const first = folds[0]?.answers[name] ?? AT_FIRST[name];
    return folds.every(({ answers }) => answers[name] === first)
      ? first
      : AT_FIRST[name];
  };
  return {
    folds,
    taken: {
      setting: taken,
      answers: {
        spoiled: agreed("spoiled"),
        bothSizes: agreed("bothSizes"),
        light: agreed("light"),
      },
    },
  };
};
