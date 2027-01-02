import { describe, expect, it } from "vitest";
import { entriesOf } from "../../harness/choice.ts";
import { files } from "../../sequences/system.ts";
import { madeUp } from "./madeup.ts";

const CASES = "jobs/tests/second_cases.jsonl";
const ASKED = [
  ["capsules/anomaly/046", [0, 3, 4, 11]],
  ["capsules/normal/502", [0, 1, 7]],
  ["candle/anomaly/001", [0, 1]],
  ["cashew/anomaly/001", [0]],
  ["pcb1/anomaly/004", [0]],
] as const;

describe("the made-up looks that hold both counts together", () => {
  it("are read by entry 7's scorer as the second count's test has them", async () => {
    const entries = new Map(
      entriesOf("calibration").map((entry) => [entry.id, entry]),
    );
    const made: string[] = [];
    for (const [id, parts] of ASKED) {
      const entry = entries.get(id);
      if (!entry) {
        throw new Error(`no picture ${id}`);
      }
      for (const part of parts) {
        const own = await madeUp(entry, part, { kind: "clean" });
        made.push(JSON.stringify(own));
      }
    }
    const kept = files.readFileSync(CASES, "utf8").trimEnd().split("\n");
    expect(made.map((line) => JSON.parse(line) as unknown)).toEqual(
      kept.map((line) => JSON.parse(line) as unknown),
    );
  });
});
