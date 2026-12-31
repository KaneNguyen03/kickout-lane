import type { Gated } from "../harness/gates.ts";

export type Named = Pick<Gated, "gate" | "figure" | "condition" | "category">;
export type Excused = { readonly name: string; readonly worst: number | null };
export type Open = {
  readonly amendment: string;
  readonly nightly: readonly Excused[];
  readonly pullRequest: readonly Excused[];
};

export const nameOf = ({ gate, figure, condition, category }: Named) =>
  `${gate}${figure.startsWith("time ") ? figure.slice("time".length) : ""}: ${condition}${category === "all" ? "" : `, ${category}`}`;

const heldBy = ({ value, low, lowEndAbove }: Gated) =>
  lowEndAbove === undefined ? value : low;

const noWorseThan = (row: Gated, worst: number | null) => {
  const held = heldBy(row);
  if (held === null || row.of < row.over) {
    return false;
  }
  return (
    worst === null || (row.atMost === undefined ? held >= worst : held <= worst)
  );
};

const boundOf = ({ atLeast, atMost, lowEndAbove }: Gated) =>
  [
    atLeast === undefined ? [] : [`at least ${atLeast}`],
    atMost === undefined ? [] : [`at most ${atMost}`],
    lowEndAbove === undefined ? [] : [`low end above ${lowEndAbove}`],
  ]
    .flat()
    .join(", ");

export const lineOf = (row: Gated, open: readonly Excused[]) => {
  const name = nameOf(row);
  const low =
    row.lowEndAbove === undefined
      ? ""
      : `, low end ${row.low?.toFixed(3) ?? "unknown"}`;
  const value = `${row.value?.toFixed(3) ?? "no figure"} of ${row.of}${low}; asked: ${boundOf(row)} of ${row.over}`;
  if (row.met) {
    return { name, red: false, says: `met: ${name}, ${value}` };
  }
  const excused = open.find((item) => item.name === name);
  if (!excused) {
    return { name, red: true, says: `RED: ${name}, ${value}` };
  }
  const { worst } = excused;
  const upTo = worst === null ? "whatever it is" : `as far as ${worst}`;
  return noWorseThan(row, worst)
    ? {
        name,
        red: false,
        says: `NOT MET, as the plan says: ${name}, ${value}; excused ${upTo}`,
      }
    : {
        name,
        red: true,
        says: `RED: ${name}, ${value}; excused only ${upTo}`,
      };
};
