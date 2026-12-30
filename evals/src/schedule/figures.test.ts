import { describe, expect, it } from "vitest";
import { files } from "../sequences/system.ts";
import { tables } from "./figures.ts";

const rowsOf = (page: string) =>
  page
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim())
        .join("|"),
    );

describe("the scheduler's page", () => {
  it("holds every row that its command writes", async () => {
    const page = rowsOf(files.readFileSync("docs/scheduler.md", "utf8"));
    const made = (await tables()).flat().map((row) => row.join("|"));
    expect(made.filter((row) => !page.includes(row))).toEqual([]);
    expect(made.length).toBeGreaterThan(25);
  });
});
