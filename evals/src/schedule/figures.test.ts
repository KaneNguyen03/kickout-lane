import { play } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { planFor } from "../sequences/make.ts";
import { files } from "../sequences/system.ts";
import { lookedAt } from "./example.ts";
import { tables } from "./figures.ts";
import { readsItsNumber } from "./stand-ins.ts";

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

const pageText = () => files.readFileSync("docs/scheduler.md", "utf8");

describe("the scheduler's page", () => {
  it.each(["evals/src/schedule/example.ts", "site/line-check/example.ts"])(
    "shows %s as it is",
    (file) => {
      expect(pageText()).toContain(files.readFileSync(file, "utf8"));
    },
  );

  it("shows an example that runs", async () => {
    const [entry] = entriesOf("test");
    if (!entry) {
      throw new Error("no sequence");
    }
    const { counts } = await lookedAt(planFor(entry, { kind: "clean" }));
    expect(counts.finished).toBeGreaterThan(20);
    expect(counts.failed).toBe(0);
  });

  it.each([
    [120, 30, 87],
    [120, 60, 104],
    [220, 30, 187],
  ])(
    "of %s ms at %s pictures a second leaves the stages about %s",
    async (budget, rate, left) => {
      const stepsAt = async (ms: number) => {
        const { log } = await play({
          frames: Array.from({ length: 60 * rate }, (_, i) => ({
            index: i + 1,
            at: (i * 1000) / rate,
            picture: i,
          })),
          freshInspector: () => readsItsNumber,
          cost: (stage) => (stage === "verify" ? ms : 0),
          limits: { budget },
        });
        return log.some(
          (entry) => entry.did === "work" && entry.rung.crops === 1,
        );
      };
      expect(await stepsAt(left)).toBe(false);
      expect(await stepsAt(left + 2)).toBe(true);
    },
  );

  it("holds every row that its command writes", async () => {
    const page = rowsOf(pageText());
    const made = (await tables()).flat().map((row) => row.join("|"));
    expect(made.filter((row) => !page.includes(row))).toEqual([]);
    expect(made.length).toBeGreaterThan(25);
  });
});
