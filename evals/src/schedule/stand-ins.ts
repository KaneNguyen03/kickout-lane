import type { Inspect, Stage, Task } from "@kickout-lane/core";

export const STAGES = ["gate", "locate", "track", "verify"] as const;

export const readsItsNumber = async <P>(
  { index }: Task<P>,
  stage: Stage,
): Promise<number> => {
  let read = 0;
  for (const name of STAGES) {
    read = await stage(name, () => index);
  }
  return read;
};

export const remembers = <P>(): Inspect<P, number> => {
  let looks = 0;
  return (_, stage) =>
    stage("track", () => {
      looks += 1;
      return looks;
    });
};
