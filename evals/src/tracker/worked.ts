import { arrivalsOf, play, type Inspect, type Plan } from "@kickout-lane/core";

export type Schedule = {
  readonly name: string;
  readonly worked: (plan: Plan) => Promise<readonly number[]>;
};

const everyOne =
  (apart: number) =>
  (plan: Plan): Promise<readonly number[]> => {
    let next = 0;
    return Promise.resolve(
      arrivalsOf(plan).flatMap(({ index }) => {
        if (index < next) {
          return [];
        }
        next = index + apart;
        return [index];
      }),
    );
  };

const nothingToSay: Inspect<number, null> = (_, stage) =>
  stage("the whole frame", () => null);

const taking = (ms: number) => async (plan: Plan) => {
  const { log } = await play({
    frames: arrivalsOf(plan),
    freshInspector: () => nothingToSay,
    cost: () => ms,
    limits: { budget: Infinity },
  });
  return log.flatMap((entry) => (entry.did === "work" ? [entry.index] : []));
};

export const RATES: readonly Schedule[] = [
  { name: "30", worked: everyOne(1) },
  { name: "7.5", worked: everyOne(4) },
  { name: "6", worked: everyOne(5) },
];

export const PLAYED = {
  laptop: { name: "74 ms", worked: taking(74) },
  phone: { name: "173 ms", worked: taking(173) },
  phoneWithTwo: { name: "223 ms", worked: taking(223) },
  asThePlanCounted: { name: "125 ms", worked: taking(125) },
} satisfies Readonly<Record<string, Schedule>>;

export const SCHEDULES: readonly Schedule[] = [
  ...RATES,
  ...Object.values(PLAYED),
];
