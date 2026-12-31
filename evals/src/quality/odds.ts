import { streamOf } from "@kickout-lane/core";
import { meets, type Gate } from "../harness/gates.ts";
import { nearestRank } from "../harness/statistics.ts";
import { lineOf, nameOf, type Excused } from "./open.ts";
import { grouped, type Item } from "./report.ts";

export const DRAWS = 4000;

export const oddsOf = (
  items: readonly Item[],
  gates: readonly Gate[],
  open: readonly Excused[],
) => {
  const asked = gates
    .filter(({ figure }) => figure === "coverage")
    .map((gate) => ({
      gate,
      of: items.filter(({ seen }) => seen.condition === gate.condition).length,
      missed: 0,
      drawn: [] as number[],
    }));
  const categories = [
    ...grouped(items, ({ seen }) => seen.category).values(),
  ].map((own) =>
    [...grouped(own, ({ seen }) => seen.pair).values()].map((pair) =>
      asked.map(
        ({ gate }) =>
          pair.filter(
            ({ seen, judged }) =>
              seen.condition === gate.condition && judged.covered,
          ).length,
      ),
    ),
  );
  const random = streamOf("kickout-lane-odds-1");
  let red = 0;
  for (let draw = 0; draw < DRAWS; draw += 1) {
    const pairs = categories.flatMap((own) =>
      own.map(() => own[random.integer(own.length)] ?? []),
    );
    const lines = asked.map((item, k) => {
      const { gate, of } = item;
      const value = pairs.reduce((sum, pair) => sum + (pair[k] ?? 0), 0) / of;
      const row = { ...gate, value, of, low: null, high: null };
      const met = meets(gate, { ...row, coverage: value });
      item.drawn.push(value);
      item.missed += met ? 0 : 1;
      return lineOf({ ...row, met }, open);
    });
    red += lines.some((line) => line.red) ? 1 : 0;
  }
  return {
    draws: DRAWS,
    pairs: categories.map((own) => own.length),
    redAtLeastOnce: red / DRAWS,
    gates: asked.map(({ gate, missed, drawn }) => ({
      name: nameOf(gate),
      missed: missed / DRAWS,
      interval: [0.025, 0.975].map((share) => nearestRank(drawn, share)),
    })),
  };
};
