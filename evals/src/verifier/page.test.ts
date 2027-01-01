import { describe, expect, it } from "vitest";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { CHOSEN_POINTER, pointerTable } from "./tables.ts";
import { walkTable } from "./walk.ts";

const page = files.readFileSync("docs/verifier.md", "utf8");
const rowsOf = (text: string) =>
  text
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim())
        .join("|"),
    );

describe("what is written of the light pointer", () => {
  it("the page holds its table, and the hash of the pointer that was chosen", () => {
    const rows = rowsOf(page);
    expect(
      pointerTable()
        .map((row) => row.join("|"))
        .filter((row) => !rows.includes(row)),
    ).toEqual([]);
    expect(page).toContain(sha256(files.readFileSync(CHOSEN_POINTER)));
  });

  it("the page holds the walk from the strong reading to the weak one", () => {
    const rows = rowsOf(page);
    const walk = walkTable().map((row) => row.join("|"));
    expect(walk.filter((row) => !rows.includes(row))).toEqual([]);
    expect(walk).toHaveLength(22);
  });

  it("the strongest of each category was chosen, the first of two as strong", () => {
    const chosen =
      readJson<Record<string, { name: string; hits: Record<string, number> }>>(
        CHOSEN_POINTER,
      );
    const [, ...rows] = pointerTable();
    ["candle", "capsules", "cashew", "pcb1"].forEach((category, i) => {
      const { name, hits } = chosen[category] ?? { name: "", hits: {} };
      for (const [other, count] of Object.entries(hits)) {
        const row = rows.find(([first]) => first === other);
        expect(row?.[i + 1]?.split(" / ")[0], other).toBe(String(count));
      }
      const most = Math.max(...Object.values(hits));
      expect(Object.keys(hits)).toHaveLength(10);
      expect(
        Object.entries(hits).find(([, count]) => count === most)?.[0],
      ).toBe(name);
    });
  });
});
