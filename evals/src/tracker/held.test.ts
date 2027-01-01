import { TRACKING, trackerOf, type Box } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { files, host, readJson, writeJson } from "../sequences/system.ts";
import { STILL } from "./candidates.ts";
import type { Chosen } from "./choose.ts";
import { reportOn, type Row } from "./figures.ts";
import type { PictureOf, Shifts } from "./shifts.ts";

type Ran = { readonly status: number | null; readonly stderr: string };
type Processes = {
  readonly spawnSync: (
    command: string,
    args: readonly string[],
    options: { readonly encoding: "utf8" },
  ) => Ran;
};
const names = { processes: "node:child_process" };
const { spawnSync }: Processes = await import(names.processes);

describe("three rules of entry 11 that only the hash of a file held", () => {
  it("a track without a box is said to be where its part has gone", () => {
    const tracker = trackerOf(TRACKING);
    const boxAt = (ms: number): Box => [
      200 + 0.5 * ms,
      300 - 0.06 * ms,
      120,
      90,
    ];
    const times = Array.from({ length: 9 }, (_, i) => (i * 1000) / 6);
    for (const at of times.slice(0, 7)) {
      tracker.step(at, [boxAt(at)]);
    }
    for (const at of times.slice(7)) {
      const [track] = tracker.step(at, []).tracks;
      expect(track?.found).toBe(false);
      boxAt(at).forEach((side, i) => {
        expect(track?.box[i]).toBeCloseTo(side, 6);
      });
    }
  });

  it("the intervals are drawn by pairs of photographs: one pair alone has no spread, though its two differ", async () => {
    const [first] = entriesOf("calibration").filter(
      ({ category }) => category === "capsules",
    );
    const pair = entriesOf("calibration").filter(
      (entry) => entry.category === "capsules" && entry.pair === first?.pair,
    );
    expect(pair).toHaveLength(2);
    const { own, taken } = readJson<Chosen>(
      "evals/results/tracker/choice.json",
    );
    const still = own.find(({ form }) => form === STILL) ?? taken;
    const beside = { chosen: taken, still, centre: still };
    const unread = (() => null) as unknown as PictureOf;
    const both = await reportOn(pair, beside, unread);
    const one = await reportOn(pair.slice(0, 1), beside, unread);
    const shareOf = (
      row: Row<unknown, { readonly parts: number }> | undefined,
      figure: string,
    ) =>
      ((row?.counts as Readonly<Record<string, number>> | undefined)?.[
        figure
      ] ?? NaN) / (row?.counts.parts ?? NaN);
    for (const part of ["numbers", "looks"] as const) {
      let unlike = 0;
      both[part].forEach((row, i) => {
        for (const [figure, [low, high]] of Object.entries(row.between)) {
          unlike +=
            shareOf(one[part][i], figure) === shareOf(row, figure) ? 0 : 1;
          expect(low).toBeCloseTo(shareOf(row, figure), 12);
          expect(high).toBeCloseTo(shareOf(row, figure), 12);
        }
      });
      expect(unlike).toBeGreaterThan(20);
    }
  });

  it("the report refuses shifts that are not those of its set", () => {
    const folder = "data/extracted/tracker";
    files.mkdirSync(folder, { recursive: true });
    const foreign = `${folder}/foreign-shifts.json`;
    const kept = "data/tracker-shifts.json";
    const [one] = readJson<Shifts[]>(kept);
    writeJson(foreign, [
      { ...one, sequence: "of another set", id: "another/one" },
    ]);
    const reportWith = (...shifts: readonly string[]) =>
      spawnSync(
        host.execPath,
        [
          "evals/src/tracker/main.ts",
          "report",
          "--commit",
          "0".repeat(40),
          "--out",
          `${folder}/never.json`,
          ...shifts,
        ],
        { encoding: "utf8" },
      );
    for (const [shifts, faults] of [
      [[kept], 1400],
      [[kept, foreign], 1401],
    ] as const) {
      const { status, stderr } = reportWith(...shifts);
      expect(status).not.toBe(0);
      expect(stderr).toContain(`Error: ${faults} faults: `);
    }
    expect(files.existsSync(`${folder}/never.json`)).toBe(false);
  });
});
