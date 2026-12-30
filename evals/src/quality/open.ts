import type { Gated } from "../harness/gates.ts";

export type Named = Pick<Gated, "gate" | "condition" | "category">;
export type Open = {
  readonly amendment: string;
  readonly nightly: readonly string[];
  readonly pullRequest: readonly string[];
};

export const nameOf = ({ gate, condition, category }: Named) =>
  `${gate}: ${condition}${category === "all" ? "" : `, ${category}`}`;

export const lineOf = (row: Gated, open: readonly string[]) => {
  const name = nameOf(row);
  const value = `${row.value?.toFixed(3) ?? "no figure"} of ${row.of}`;
  if (row.met) {
    return { name, red: false, says: `met: ${name}, ${value}` };
  }
  return open.includes(name)
    ? { name, red: false, says: `NOT MET, as the plan says: ${name}, ${value}` }
    : { name, red: true, says: `RED: ${name}, ${value}` };
};
