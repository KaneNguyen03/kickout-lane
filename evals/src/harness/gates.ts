import { figuresOf } from "./score.ts";
import type { Figure, FigureName, Reading } from "./types.ts";

export type Gate = {
  readonly gate: string;
  readonly figure: FigureName;
  readonly condition: string;
  readonly category: string;
  readonly over: number;
  readonly atLeast?: number;
  readonly atMost?: number;
  readonly lowEndAbove?: number;
};

export type Gated = Gate & {
  readonly value: number | null;
  readonly low: number | null;
  readonly of: number;
  readonly met: boolean;
};

export const meets = (
  { over, atLeast, atMost, lowEndAbove }: Gate,
  row: Figure | undefined,
) => {
  if (!row || row.value === null || row.of < over) {
    return false;
  }
  return (
    (atLeast === undefined || row.value >= atLeast) &&
    (atMost === undefined || row.value <= atMost) &&
    (lowEndAbove === undefined || (row.low ?? -Infinity) > lowEndAbove)
  );
};

export const gated = (
  gates: readonly Gate[],
  readings: readonly Reading[],
): Gated[] =>
  gates.map((gate) => {
    const [row] = figuresOf(
      readings,
      gate.condition,
      gate.category,
      gate.figure,
    );
    return {
      ...gate,
      value: row?.value ?? null,
      low: row?.low ?? null,
      of: row?.of ?? 0,
      met: meets(gate, row),
    };
  });

export const verdictOn = (rows: readonly Gated[]) =>
  rows.length > 0 && rows.every(({ met }) => met);

export const failsWholly = (rows: readonly Gated[], family: string) => {
  const named = rows.filter(({ gate }) => gate === family);
  return named.length > 0 && named.every(({ met }) => !met);
};
