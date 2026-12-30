import { describe, expect, it } from "vitest";
import { coreWith, type Bend } from "./bent.ts";
import { properties } from "./properties.ts";

const propertyNamed = (start: string) => {
  const found = properties.find(({ name }) => name.startsWith(start));
  if (!found) {
    throw new Error(`no property ${start}`);
  }
  return found;
};

const broken: readonly (Bend & {
  readonly fault: string;
  readonly caughtBy: string;
  readonly says: string;
})[] = [
  {
    fault: "a mailbox that keeps every frame and works them in turn",
    file: "schedule.ts",
    from: "      if (waiting) {\n        orders.push(release(waiting.picture));\n        count.replaced += 1;\n      }\n      waiting = {",
    to: "      if (waiting) {\n        count.turnedAway += 1;\n        return [release(picture)];\n      }\n      waiting = {",
    caughtBy: "the newest frame waits",
    says: "not counted so",
  },
  {
    fault: "a second frame given to a busy worker",
    file: "schedule.ts",
    from: "if (!waiting || working) {",
    to: "if (!waiting) {",
    caughtBy: "in any order of events",
    says: "a second frame is given out at once",
  },
  {
    fault: "a replaced frame that nobody counts",
    file: "schedule.ts",
    from: "        count.replaced += 1;\n",
    to: "",
    caughtBy: "in any order of events",
    says: "a frame is not accounted for",
  },
  {
    fault: "frames that never arrived counted as replaced",
    file: "schedule.ts",
    from: "count.missing += lastIndex",
    to: "count.replaced += lastIndex",
    caughtBy: "a frame that never arrived",
    says: "2 never arrived, 0 are said to",
  },
  {
    fault: "any answer drawn, whoever waits for it",
    file: "schedule.ts",
    from: "      if (held?.ticket !== answer.ticket) {",
    to: "      if (!held) {",
    caughtBy: "an answer that nobody waits for",
    says: "",
  },
  {
    fault: "the old source's answer drawn on the new one",
    file: "schedule.ts",
    from: "working = { ...working, outdated: true };",
    to: "working = { ...working };",
    caughtBy: "a change of the source",
    says: "the old source's answer is drawn",
  },
  {
    fault: "an inspector that is not told to forget",
    file: "schedule.ts",
    from: "    run += 1;\n",
    to: "",
    caughtBy: "a page hidden for a minute",
    says: "the inspector is not told to forget",
  },
  {
    fault: "a result that stays on the screen until the next one",
    file: "schedule.ts",
    from: "if (age > limits.stale && !done) {",
    to: "if (age > Infinity && !done) {",
    caughtBy: "what is on the screen says its age",
    says: "an old result stays",
  },
  {
    fault: "the age counted from the answer and not from the frame",
    file: "schedule.ts",
    from: "const age = now - at;",
    to: "const age = now - at - (traces.at(-1)?.took ?? firstMs ?? 0);",
    caughtBy: "what is on the screen says its age",
    says: "the age is not the frame's",
  },
  {
    fault: "a hung stage waited for without end",
    file: "schedule.ts",
    from: "if (now - working.since <= limits.hang) {",
    to: "if (now - working.since <= Infinity) {",
    caughtBy: "a stage that hangs",
    says: "0 restarts, not 3",
  },
  {
    fault: "the first frame among the others",
    file: "schedule.ts",
    from: "if (!warm) {",
    to: "if (!warm && now < 0) {",
    caughtBy: "the first frame of the inspector",
    says: "the first frame is said to take",
  },
  {
    fault: "the smaller locator before the single crop",
    file: "pace.ts",
    from: "  { width: 416, crops: 1 },\n  { width: 320, crops: 1 },",
    to: "  { width: 320, crops: 1 },\n  { width: 416, crops: 1 },",
    caughtBy: "over budget it steps down",
    says: "the order is",
  },
  {
    fault: "a step down at the first two slow frames",
    file: "pace.ts",
    from: "if (overFor >= WINDOW) {",
    to: "if (overFor >= 1 && recent.length >= WINDOW) {",
    caughtBy: "two hiccups move no step",
    says: "two slow frames in forty moved a step",
  },
  {
    fault: "a step up that forgets that it failed",
    file: "pace.ts",
    from: "patience[at] = (patience[at] ?? PATIENCE) * 2;",
    to: "patience[at] = PATIENCE;",
    caughtBy: "it does not swing",
    says: "times up and down in ten minutes",
  },
  {
    fault: "a time that ran backwards counted",
    file: "schedule.ts",
    from: "if (took < 0 || waited < 0 || now < held.since) {",
    to: "if (took < -Infinity) {",
    caughtBy: "a clock that steps back",
    says: "",
  },
  {
    fault: "a picture let go while it is on the screen",
    file: "schedule.ts",
    from: "return lostTickets.delete(answer.ticket) && answer.picture !== null",
    to: "return answer.picture !== null",
    caughtBy: "in any order of events",
    says: "",
  },
];

describe("broken schedulers, each caught by a named property", () => {
  it("the scheduler as it stands holds every property when it is loaded this way", async () => {
    const { schedulerOf } = await coreWith("schedule.ts", null);
    properties.forEach((property) => {
      property.holds({ schedulerOf });
    });
  });

  it.each(broken)("$fault", async ({ caughtBy, says, ...bend }) => {
    const { schedulerOf } = await coreWith("schedule.ts", bend);
    expect(() => {
      propertyNamed(caughtBy).holds({ schedulerOf });
    }).toThrow(says);
  });
});
