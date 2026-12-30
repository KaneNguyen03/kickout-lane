export type Rung = {
  readonly width: 416 | 320 | 256;
  readonly crops: 1 | 2;
};

export const LADDER: readonly [Rung, ...Rung[]] = [
  { width: 416, crops: 2 },
  { width: 416, crops: 1 },
  { width: 320, crops: 1 },
  { width: 256, crops: 1 },
];
export const WINDOW = 30;
export const CALM = 0.6;
export const PATIENCE = 5000;

export type Move = "stay" | "down" | "up" | "too slow";

export type Pace = {
  readonly rung: () => Rung;
  readonly observe: (took: number, now: number) => Move;
  readonly forget: () => void;
  readonly rest: (ms: number) => void;
};

export const nearestRank = (values: readonly number[], share: number) =>
  [...values].sort((a, b) => a - b)[
    Math.max(0, Math.ceil(share * values.length) - 1)
  ] ?? 0;

export const paceOf = (
  budget: number,
  ladder: readonly [Rung, ...Rung[]] = LADDER,
): Pace => {
  const patience = ladder.map(() => PATIENCE);
  let at = 0;
  let climbed = false;
  let recent: number[] = [];
  let overFor = 0;
  let calmSince: number | null = null;

  const forget = () => {
    recent = [];
    overFor = 0;
    calmSince = null;
  };
  const move = (to: number, by: "down" | "up"): Move => {
    at = to;
    climbed = by === "up";
    forget();
    return by;
  };

  return {
    rung: () => ladder[at] ?? ladder[0],
    forget,
    rest: (ms) => {
      calmSince = calmSince === null ? null : calmSince + ms;
    },
    observe: (took, now) => {
      recent = [...recent, took].slice(-WINDOW);
      const slowest = nearestRank(recent, 0.95);
      overFor = slowest > budget ? overFor + 1 : 0;
      if (overFor >= WINDOW) {
        if (at === ladder.length - 1) {
          return "too slow";
        }
        if (climbed) {
          patience[at] = (patience[at] ?? PATIENCE) * 2;
        }
        return move(at + 1, "down");
      }
      if (at === 0 || recent.length < WINDOW || slowest >= CALM * budget) {
        calmSince = null;
        return "stay";
      }
      calmSince = Math.min(calmSince ?? now, now);
      return now - calmSince >= (patience[at - 1] ?? PATIENCE)
        ? move(at - 1, "up")
        : "stay";
    },
  };
};

export const takeTurns = (
  tracks: readonly number[],
  lastLooked: ReadonlyMap<number, number>,
  crops: number,
): readonly number[] =>
  [...tracks]
    .sort(
      (a, b) =>
        (lastLooked.get(a) ?? -Infinity) - (lastLooked.get(b) ?? -Infinity) ||
        a - b,
    )
    .slice(0, crops);
