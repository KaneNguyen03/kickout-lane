import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../quality/report.ts";
import type { Candidate } from "./candidates.ts";
import {
  chosen,
  type Breaking,
  type Counted,
  type Counting,
} from "./choose.ts";
import type { Counts } from "./count.ts";

const PAIRS = 12;
const PARTS = 40;
const RATES = ["30", "6"];

const counts = (lost: number, shared: number): Counts => ({
  parts: PARTS,
  kept: PARTS - lost - shared,
  shared,
  lost,
  exchanged: 0,
  foundAgain: 0,
  twoUnderOne: 0,
  onNothing: 0,
  tracks: PARTS,
});

type Broken = (
  candidate: Candidate,
  where: Pick<Counted, "category" | "rate"> & { readonly noise: number },
) => readonly [lost: number, shared: number];

const countingBy =
  (broken: Broken): Counting =>
  (candidates) =>
    Promise.resolve(
      CATEGORIES.flatMap((category) =>
        RATES.flatMap((rate) =>
          Array.from({ length: PAIRS }, (_, i) => ({
            condition: "clean",
            rate,
            boxes: "true",
            category,
            pair: `${category}-${i}`,
            by: candidates.map((candidate) =>
              counts(...broken(candidate, { category, rate, noise: i % 3 })),
            ),
          })),
        ),
      ),
    );

const choice = (counting: Counting, breaking: Breaking = () => []) =>
  chosen(counting, breaking);

const order = [
  "centre",
  "still",
  "own",
  "others",
  "first by boxes",
  "always by boxes",
];
const place = ({ form }: Candidate) => {
  const at = order.indexOf(form);
  return at < 0 ? order.length : at;
};

describe("the choice, on counts whose answer is known", () => {
  it("takes the simplest of the forms that are as good as the best", async () => {
    const { taken } = await choice(
      countingBy((candidate, { noise }) => [
        place(candidate) >= 4 ? noise : 10 + noise,
        0,
      ]),
    );
    expect(taken.form).toBe("first by boxes");
    expect(taken.pairing).toBe("best first");
  });

  it("among tied numbers takes the middle IoU and the shortest memory, and the first box", async () => {
    const { taken } = await choice(
      countingBy((candidate, { noise }) => {
        const { least, coast } = candidate.numbers;
        const good = least >= 0.2 && least <= 0.4 && coast >= 500;
        return [place(candidate) === 3 ? (good ? noise : 6) : 20, 0];
      }),
    );
    expect(taken).toMatchObject({
      form: "others",
      numbers: { least: 0.3, coast: 500, begins: 1, speedOver: 133 },
    });
  });

  it("counts a shared number three times a lost one", async () => {
    const { taken } = await choice(
      countingBy((candidate) =>
        place(candidate) === 2
          ? [0, 5]
          : place(candidate) === 3
            ? [14, 0]
            : [30, 0],
      ),
    );
    expect(taken.form).toBe("others");
  });

  const oneBadCell: Broken = (candidate, { category, rate, noise }) =>
    place(candidate) < 2
      ? [20 + noise, 0]
      : place(candidate) === 5
        ? [category === "pcb1" && rate === "30" ? 34 : noise, 0]
        : place(candidate) === 4
          ? [9 + noise, 0]
          : [18 + noise, 0];

  it("drops a form that loses to a simple one in a single category at one rate", async () => {
    const { taken, rounds } = await choice(countingBy(oneBadCell));
    const [form] = rounds.filter(({ step }) => step === "the form");
    expect(Object.keys(form?.dropped ?? {})).toHaveLength(1);
    expect(
      Object.values(form?.dropped ?? {})
        .flat()
        .join(),
    ).toContain("pcb1");
    expect(taken.form).toBe("first by boxes");
  });

  it("but not to one that breaks a property itself", async () => {
    const { taken, rounds } = await choice(
      countingBy(oneBadCell),
      (candidate) => (place(candidate) < 2 ? ["it exchanges numbers"] : []),
    );
    const [form] = rounds.filter(({ step }) => step === "the form");
    expect(Object.keys(form?.dropped ?? {})).toHaveLength(2);
    expect(taken.form).toBe("always by boxes");
  });

  it("drops a form that breaks a property, however cheap it is", async () => {
    const { taken, rounds } = await choice(
      countingBy((candidate, { noise }) => [
        place(candidate) === 3 ? noise : 9 + noise,
        0,
      ]),
      (candidate) => (place(candidate) === 3 ? ["it exchanges numbers"] : []),
    );
    expect(taken.form).toBe("centre");
    const [form] = rounds.filter(({ step }) => step === "the form");
    expect(Object.values(form?.dropped ?? {})).toEqual([
      ["it exchanges numbers"],
    ]);
  });

  it("of two middle values takes the lower, and names the other", async () => {
    const { taken, otherMiddle } = await choice(
      countingBy((candidate, { noise }) => [
        place(candidate) !== 3
          ? 20
          : candidate.numbers.least <= 0.4
            ? noise
            : 9,
        0,
      ]),
    );
    expect(taken.numbers.least).toBe(0.2);
    expect(otherMiddle).toEqual({
      ...taken,
      numbers: { ...taken.numbers, least: 0.3 },
    });
  });

  it("asks last whether a track without a box carries the shift, and a tie is a no", async () => {
    const worth = (carried: number) =>
      choice(
        countingBy((candidate, { noise }) => [
          place(candidate) !== 3
            ? 20
            : candidate.numbers.carries
              ? carried + noise
              : 8 + noise,
          0,
        ]),
      );
    const better = await worth(2);
    expect(better.taken.numbers.carries).toBe(true);
    expect(better.rounds.at(-1)?.step).toContain("carries");
    expect((await worth(8)).taken.numbers.carries).toBe(false);
    expect((await worth(12)).taken.numbers.carries).toBe(false);
  });

  const byOwnSpeed = (
    costs: Readonly<Record<Candidate["numbers"]["ownSpeed"], number>>,
    breaking?: Breaking,
  ) =>
    choice(
      countingBy((candidate, { noise }) => [
        place(candidate) === 3
          ? costs[candidate.numbers.ownSpeed] + noise
          : 20 + noise,
        0,
      ]),
      breaking,
    );
  const asked = "from when on a track goes by its own speed";

  it("asks after the form and before the pairing from when on a track goes by its own speed", async () => {
    const { taken, rounds } = await byOwnSpeed({
      "at once": 9,
      "after half the window": 6,
      "after the longest": 3,
    });
    expect(taken.numbers.ownSpeed).toBe("after the longest");
    expect(rounds.slice(-4).map(({ step }) => step)).toEqual([
      "the form",
      asked,
      "the pairing",
      "the shift that a track without a box carries",
    ]);
    expect(
      rounds
        .at(-1)
        ?.rows.map(({ name }) => name)
        .join(),
    ).toMatch(/^others.*after the longest.*others.*after the longest/);
  });

  it("gives a tie there to the simpler value, and does not take one that breaks a property", async () => {
    const tied = await byOwnSpeed({
      "at once": 9,
      "after half the window": 3,
      "after the longest": 3,
    });
    expect(tied.taken.numbers.ownSpeed).toBe("after half the window");
    const broken = await byOwnSpeed(
      { "at once": 9, "after half the window": 6, "after the longest": 3 },
      ({ numbers }) =>
        numbers.ownSpeed === "after the longest" ? ["it loses a number"] : [],
    );
    expect(broken.taken.numbers.ownSpeed).toBe("after half the window");
    const worse = await byOwnSpeed({
      "at once": 3,
      "after half the window": 6,
      "after the longest": 9,
    });
    expect(worse.taken.numbers.ownSpeed).toBe("at once");
  });

  it("asks it only of a form that knows the others' speeds", async () => {
    const { taken, rounds } = await choice(
      countingBy((candidate, { noise }) => [
        candidate.form === "own" ? noise : 20,
        0,
      ]),
    );
    expect(taken.form).toBe("own");
    expect(rounds.map(({ step }) => step)).not.toContain(asked);
  });

  it("does not take a step that breaks a property", async () => {
    const { taken, rounds } = await choice(
      countingBy((candidate, { noise }) => [
        place(candidate) !== 3 ? 20 : candidate.numbers.carries ? 0 : 8 + noise,
        0,
      ]),
      (candidate) =>
        candidate.numbers.carries ? ["it exchanges numbers"] : [],
    );
    expect(taken.numbers.carries).toBe(false);
    expect(Object.values(rounds.at(-1)?.dropped ?? {})).toEqual([
      ["it exchanges numbers"],
    ]);
  });

  it("says where a simple tracker keeps more than the one that is taken", async () => {
    const { taken, underAnySimple } = await choice(
      countingBy(oneBadCell),
      (candidate) => (place(candidate) < 2 ? ["it exchanges numbers"] : []),
    );
    expect(taken.form).toBe("always by boxes");
    expect(underAnySimple.join()).toContain("pcb1");
  });

  it("says it of the tracker at the end, not of its form before the last steps", async () => {
    const { taken, underAnySimple } = await choice(
      countingBy((candidate, { category, rate, noise }) => {
        if (place(candidate) !== 3) {
          return [place(candidate) < 2 ? 8 + noise : 20, 0];
        }
        const worse = category === "cashew" && rate === "30";
        return [
          candidate.numbers.carries ? (worse ? 14 : 0) + noise : 7 + noise,
          0,
        ];
      }),
      (candidate) => (place(candidate) < 2 ? ["it exchanges numbers"] : []),
    );
    expect(taken.numbers.carries).toBe(true);
    expect(underAnySimple).toHaveLength(2);
    expect(underAnySimple.join()).toContain("30 a second, true boxes, cashew");
  });

  it("takes the greatest sum only when it is better", async () => {
    const better = await choice(
      countingBy(({ pairing }, { noise }) => [
        pairing === "greatest sum" ? noise : 8 + noise,
        0,
      ]),
    );
    expect(better.rounds.map(({ step }) => step)).not.toContain("the pairing");
    const own = await choice(
      countingBy((candidate, { noise }) => [
        candidate.form !== "own"
          ? 20
          : candidate.pairing === "greatest sum"
            ? noise
            : 8 + noise,
        0,
      ]),
    );
    expect(own.taken).toMatchObject({ form: "own", pairing: "greatest sum" });
  });
});
