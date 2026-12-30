import {
  arrivalsOf,
  play,
  takeTurns,
  type Inspect,
  type Plan,
} from "@kickout-lane/core";

const freshInspector = (): Inspect<number, readonly number[]> => {
  const lastLooked = new Map<number, number>();
  return async ({ index, rung }, stage) => {
    const tracks = await stage("locate", () => [7, 3]);
    return stage("verify", () => {
      const chosen = takeTurns(tracks, lastLooked, rung.crops);
      chosen.forEach((track) => lastLooked.set(track, index));
      return chosen;
    });
  };
};

export const lookedAt = (plan: Plan) =>
  play({
    frames: arrivalsOf(plan),
    freshInspector,
    cost: (stage, { rung }) => (stage === "verify" ? 40 * rung.crops : 45),
    limits: { budget: 220 },
  });
