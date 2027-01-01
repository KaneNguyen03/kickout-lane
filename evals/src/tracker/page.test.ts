import { TRACKING, trackerOf } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf } from "../harness/choice.ts";
import { HOLD_REASONS } from "../harness/types.ts";
import { files, readJson, sha256 } from "../sequences/system.ts";
import { rowOf } from "./against.ts";
import { beltOf } from "./boxes.ts";
import { FORMS, STILL, trackerFor } from "./candidates.ts";
import { countsOf, followed, type Counts } from "./count.ts";
import type { Beside, LooksOf, NumbersOf, Report } from "./figures.ts";
import { FROZEN, amendmentIn, hashesNow, notThePlans } from "./frozen.ts";
import { looksIn, type Looks } from "./looks.ts";
import { jobsHere, pictureFrom, type Shifts } from "./shifts.ts";
import { CALIBRATION, TIME, tablesOf, type Timed } from "./tables.ts";
import { PLAYED, RATES } from "./worked.ts";

const report = readJson<
  Report & {
    readonly beside: Beside;
    readonly commit: string;
    readonly frozen: Readonly<Record<string, string>>;
  }
>(CALIBRATION);
const amendment = amendmentIn(files.readFileSync("docs/plan.md", "utf8"));
const hashes = hashesNow();

describe("what is frozen and what is written of the tracker", () => {
  it("the plan's amendment names the hash of every frozen file", () => {
    expect(notThePlans(hashes, amendment)).toEqual([]);
  });

  it.each(FROZEN)("one changed character of %s is seen", (path) => {
    const changed = {
      ...hashes,
      [path]: sha256(`${files.readFileSync(path, "utf8")} `),
    };
    expect(notThePlans(changed, amendment)).toEqual([path]);
  });

  it("the report was made with the files that are frozen and the numbers that were chosen", () => {
    const { taken } = readJson<{ taken: Beside["chosen"] }>(
      "evals/results/tracker/choice.json",
    );
    expect(taken.numbers).toMatchObject(
      Object.fromEntries(
        Object.entries(TRACKING).filter(([name]) => name !== "form"),
      ),
    );
    expect(FORMS[taken.form]).toEqual(TRACKING.form);
    expect(taken.pairing).toBe("best first");
    expect(report.beside.chosen).toEqual(taken);
    expect(report.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(report.frozen).toEqual(hashes);
  });

  it("the time was taken with the tracker that is frozen", () => {
    const time = readJson<Timed>(TIME);
    expect(time.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(time.runners).toHaveLength(8);
    expect(Object.keys(time.files).sort()).toEqual([
      "core/src/crops.ts",
      "core/src/track.ts",
      "core/src/tracking.ts",
    ]);
    expect(hashes).toMatchObject(time.files);
  });

  it("the page holds every row that the figures give, and the example that is type-checked", () => {
    const text = files.readFileSync("docs/tracker.md", "utf8");
    const page = text
      .split("\n")
      .filter((line) => line.startsWith("|"))
      .map((line) =>
        line
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())
          .join("|"),
      );
    const rows = tablesOf().flatMap((table) =>
      table.map((row) => row.join("|")),
    );
    expect(rows.filter((row) => !page.includes(row))).toEqual([]);
    expect(rows.length).toBeGreaterThan(150);
    expect(text).toContain(
      files.readFileSync("evals/src/tracker/example.ts", "utf8").trim(),
    );
  });

  it("every word but one with which a track ends is a reason to hold that the harness knows", () => {
    const source = files.readFileSync("core/src/crops.ts", "utf8");
    const words = [...source.matchAll(/^ {2}\| "([a-z ]+)"/gm)].map(
      ([, word]) => word ?? "",
    );
    expect(words).toHaveLength(4);
    expect(
      words.filter((word) => !HOLD_REASONS.some((known) => known === word)),
    ).toEqual(["enough looks"]);
  });
});

describe("two rows counted again: capsules under severe shake at 6 frames a second, and their looks at the phone's sum", () => {
  const read = readJson<Shifts[]>("data/tracker-shifts.json");
  const pictureOf = pictureFrom(read);
  const capsulesUnder = (kind: "shake" | "clean") =>
    jobsHere(entriesOf("calibration")).filter(
      ({ entry, condition }) =>
        entry.category === "capsules" && condition.kind === kind,
    );
  const jobs = capsulesUnder("shake");
  const [, , rate] = RATES;
  const published = (where: Partial<NumbersOf>) =>
    report.numbers.find((row) =>
      Object.entries({
        category: "capsules",
        condition: "shake-severe",
        rate: "6",
        ...where,
      }).every(([name, value]) => row.where[name as keyof NumbersOf] === value),
    )?.counts;
  const counted = async (
    boxes: "true" | "bent",
    fresh: () => ReturnType<typeof trackerOf>,
  ) => {
    const sums: Record<string, number> = {};
    for (const job of jobs) {
      const belt = beltOf(job, boxes);
      const frames = (await rate?.worked(belt.plan)) ?? [];
      const counts = countsOf(
        belt,
        followed(belt, frames, fresh(), pictureOf(job, "6")),
      );
      for (const [name, value] of Object.entries(counts)) {
        sums[name] = (sums[name] ?? 0) + value;
      }
    }
    return sums as unknown as Counts;
  };

  it.each(["true", "bent"] as const)(
    "on %s boxes the frozen tracker gives the published counts",
    async (boxes) => {
      expect(jobs).toHaveLength(100);
      expect(read).toHaveLength(200);
      expect(await counted(boxes, () => trackerOf(TRACKING))).toEqual(
        published({ boxes, tracker: "chosen" }),
      );
    },
  );

  it("at the phone's own sum too, which has a row for every category, condition and tracker", async () => {
    const at = (sum: string) =>
      report.numbers.filter(({ where }) => where.rate === sum);
    for (const { name } of [PLAYED.phone, PLAYED.phoneWithTwo]) {
      expect(at(name)).toHaveLength(4 * 4 * 2 * 3);
    }
    const phone = PLAYED.phone;
    const sums: Record<string, number> = {};
    for (const job of capsulesUnder("clean")) {
      const belt = beltOf(job, "bent");
      const counts = countsOf(
        belt,
        followed(
          belt,
          await phone.worked(belt.plan),
          trackerOf(TRACKING),
          pictureOf(job, phone.name),
        ),
      );
      for (const [name, value] of Object.entries(counts)) {
        sums[name] = (sums[name] ?? 0) + value;
      }
    }
    expect(sums).toEqual(
      published({
        condition: "clean",
        rate: phone.name,
        boxes: "bent",
        tracker: "chosen",
      }),
    );
  });

  it("and so does IoU without prediction", async () => {
    const still = report.beside[STILL];
    expect(await counted("bent", () => trackerFor(still))).toEqual(
      published({ boxes: "bent", tracker: "still" }),
    );
  });

  it("and the frozen choice of crops gives the published looks", async () => {
    const own: Partial<LooksOf> = {
      category: "capsules",
      condition: "clean",
      boxes: "true",
      at: PLAYED.phone.name,
      crops: 1,
      numbers: "the tracker's",
      who: "by the rule",
    };
    const sums: Record<string, number> = {};
    for (const job of capsulesUnder("clean")) {
      const belt = beltOf(job, "true");
      const looks: Looks = looksIn(
        belt,
        await PLAYED.phone.worked(belt.plan),
        trackerOf(TRACKING),
        pictureOf(job, PLAYED.phone.name),
        { who: "by the rule", crops: 1 },
      );
      for (const [name, value] of Object.entries(looks)) {
        sums[name] = (sums[name] ?? 0) + value;
      }
    }
    expect(sums).toEqual(rowOf(report.looks, own)?.counts);
  });
});
