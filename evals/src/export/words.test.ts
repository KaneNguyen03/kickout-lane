import { STRANGE } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { LINES } from "../evidence/judge.ts";
import type { Seen } from "../evidence/seen.ts";
import { entriesOf, type Job } from "../harness/choice.ts";
import { opaqueName } from "../harness/scenes.ts";
import { files, readJson } from "../sequences/system.ts";
import type { Shifts } from "../tracker/shifts.ts";
import { BOUNDS, NOTHING, isGreen, together, type Tally } from "./compare.ts";
import { FAULTS, bent } from "./faults.ts";
import { LIGHT } from "./files.ts";
import { NAMES, reportFrom, type Part } from "./report.ts";
import { wordsBeside, type Asked } from "./words.ts";

const [entry] = entriesOf("calibration").filter(
  ({ category, label, touching }) =>
    category === "capsules" && label === "anomaly" && !touching.some(Boolean),
);
const seenOf = ({ entry: own, condition }: Job): Pick<Seen, "at"> => {
  const sequence = opaqueName(own, condition);
  const shifts = readJson<Shifts[]>("data/tracker-shifts.json").find(
    (one) => one.sequence === sequence,
  )?.shifts["173 ms"];
  const marks = readJson<
    readonly {
      readonly sequence: string;
      readonly marks: string;
      readonly movementKnown: string;
    }[]
  >("data/evidence-seen.json").find((one) => one.sequence === sequence);
  if (!shifts || !marks) {
    throw new Error(`${own.id} was not seen`);
  }
  return { at: { "173 ms": { shifts, ...marks } } };
};

const good = { ratio: -1.2, defectInPart: null };
const beside = async (asked: Asked) => {
  if (!entry) {
    throw new Error("calibration has no such picture");
  }
  const job: Job = { entry, condition: { kind: "clean" } };
  const [words] = await wordsBeside(job, "true", seenOf(job), asked, [
    LINES.phone,
  ]);
  return words;
};
const answer = (look: typeof good | typeof STRANGE) => ({
  look,
  ratio: 0,
  point: [0, 0] as const,
});

describe("the machine's words beside each other", () => {
  it("are the same when every look is", async () => {
    const words = await beside(() => ({
      python: { said: good },
      typescript: answer(good),
    }));
    expect(words?.changed).toEqual([]);
    expect(words?.numbers).toBeGreaterThan(5);
    expect(words?.looks).toBeGreaterThan(5);
  });

  it("name every number that one look turns, with both last words", async () => {
    let turnedIn = -1;
    const words = await beside((frame) => {
      turnedIn = turnedIn < 0 ? frame : turnedIn;
      return {
        python: { said: good },
        typescript: answer(frame === turnedIn ? STRANGE : good),
      };
    });
    expect(words?.changed.length).toBeGreaterThan(0);
    for (const one of words?.changed ?? []) {
      expect(one).toMatchObject({
        picture: entry?.id,
        condition: "clean",
        line: "173 ms, one crop",
      });
    }
    expect(
      words?.changed.some(
        ({ part }) => part === "good" || part === "defective",
      ),
    ).toBe(true);
  });

  it("stop when TypeScript gave no look at all", async () => {
    await expect(
      beside(() => ({ python: { said: good }, typescript: null })),
    ).rejects.toThrow("gave no look");
  });
});

const whole: Tally = { ...NOTHING, crops: 3000 };
const partsWith = (bend: (part: Part) => Part): readonly Part[] =>
  NAMES.flatMap((name) =>
    LIGHT.map((category) =>
      bend({
        row: name.startsWith("small")
          ? "small"
          : name.startsWith("at the edge")
            ? "edge"
            : "looks",
        category,
        condition: name.endsWith("conditions") ? "dim-mild" : "clean",
        boxes: name.startsWith("bent") ? "bent" : "true",
        processor: "drawn",
        tally: whole,
        words: { numbers: 1, looks: 4, changed: [] },
      }),
    ),
  );
const redOf = (parts: readonly Part[]) => reportFrom(parts, "c", "1").red;

describe("the report", () => {
  it("is green when nothing differs, and has every row of every category", () => {
    const { rows, red } = reportFrom(
      partsWith((part) => part),
      "c",
      "1",
    );
    expect(red).toEqual([]);
    expect(rows).toHaveLength(NAMES.length * LIGHT.length);
  });

  it("is red for a row that is missing or too small, and for one changed word", () => {
    const isIt = ({ row, category }: Part) =>
      row === "edge" && category === "pcb1";
    expect(
      redOf(partsWith((part) => part).filter((part) => !isIt(part))),
    ).toEqual(["at the edge, and tiny, pcb1: missing"]);
    expect(
      redOf(
        partsWith((part) =>
          isIt(part) ? { ...part, tally: { ...whole, crops: 2999 } } : part,
        ),
      ),
    ).toEqual(["at the edge, and tiny, pcb1: only 2999 crops"]);
    const changed = {
      picture: "a",
      condition: "clean",
      boxes: "true",
      line: "173 ms, one crop",
      number: 1,
      part: "good",
      python: "PASS",
      typescript: "HOLD",
    } as const;
    expect(
      redOf(
        partsWith((part) =>
          part.boxes === "bent" && part.category === "candle"
            ? { ...part, words: { numbers: 1, looks: 4, changed: [changed] } }
            : part,
        ),
      ),
    ).toEqual(["bent boxes, clean, candle: 1 words"]);
  });

  it("is red for each thing that is held, and not for other bits within the bounds", () => {
    expect(isGreen({ ...whole, otherBits: 7, strange: 3, turned: 2 })).toBe(
      true,
    );
    for (const name of [
      "otherCrop",
      "otherTurn",
      "otherPoint",
      "otherStrange",
      "noLook",
    ] as const) {
      expect(isGreen({ ...whole, [name]: 1 }), name).toBe(false);
    }
    for (const name of Object.keys(BOUNDS)) {
      const over = { ...whole.over, [name]: 1 };
      expect(isGreen({ ...whole, over }), name).toBe(false);
      expect(isGreen(together([whole, { ...whole, over }])), name).toBe(false);
    }
  });
});

describe("the faults that are planted in a copy", () => {
  it("each finds its place once in the code as it is", () => {
    for (const fault of Object.values(FAULTS)) {
      const text = files.readFileSync(fault.file, "utf8");
      expect(bent(text, fault)).not.toBe(text);
    }
    expect(() => bent("a b a", { file: "drawn", bends: [["a", "c"]] })).toThrow(
      "does not hold once",
    );
  });
});
