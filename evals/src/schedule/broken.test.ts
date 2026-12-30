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
    from: "if (age > limits.stale && !last) {",
    to: "if (age > Infinity && !last) {",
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
    from: "if (firstMs === null) {",
    to: "if (firstMs === null && now < 0) {",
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
  {
    fault: "a frame with the number of the last one taken again",
    file: "schedule.ts",
    from: "index <= lastIndex;",
    to: "index < lastIndex;",
    caughtBy: "a frame with an old number",
    says: "3 taken and 1 turned away",
  },
  {
    fault: "hangs counted for the life of the line and not in a row",
    file: "schedule.ts",
    from: "      working = null;\n      hangsInARow = 0;\n",
    to: "      working = null;\n",
    caughtBy: "three hangs end the line only in a row",
    says: "hangs that are far apart end the line",
  },
  {
    fault: "the time a page was hidden counted towards a hang",
    file: "schedule.ts",
    from: "      visible = true;\n      if (working) {",
    to: "      visible = true;\n      if (working && now < 0) {",
    caughtBy: "three hangs end the line only in a row",
    says: "the time a page was hidden counts as a hang",
  },
  {
    fault: "a step up from a window that is not full",
    file: "pace.ts",
    from: "at === 0 || recent.length < WINDOW || slowest",
    to: "at === 0 || slowest",
    caughtBy: "it goes back up after five calm seconds",
    says: "a window that is not full",
  },
  {
    fault: "any result brought back when the source ends",
    file: "schedule.ts",
    from: "const last = ended && newer === 0;",
    to: "const last = ended && !working && !waiting;",
    caughtBy: "a result that was gone",
    says: "a minute-old result is back",
  },
  {
    fault: "a page that is not cleared when it is hidden after the end",
    file: "schedule.ts",
    from: 'return startAnew("hidden");',
    to: 'return ended ? [] : startAnew("hidden");',
    caughtBy: "a source that ends",
    says: "the end outlives a hidden page",
  },
  {
    fault: "a camera pulled out that ends like a film",
    file: "schedule.ts",
    from: "      return startAnew(final);",
    to: "      final = null;\n      ended = true;\n      return [];",
    caughtBy: "a source that is gone",
    says: "it does not say that the source is gone",
  },
  {
    fault: "a failure of the run before told of the new one",
    file: "schedule.ts",
    from: "if (!held.outdated) {",
    to: "if (held.ticket > 0) {",
    caughtBy: "nothing of the run before",
    says: "the new source is said to have failed",
  },
  {
    fault: "a hang of the run before counted against the new one",
    file: "schedule.ts",
    from: "hangsInARow += working.outdated ? 0 : 1;",
    to: "hangsInARow += 1;",
    caughtBy: "nothing of the run before",
    says: "a hang of the run before counts",
  },
  {
    fault: "the count of hangs carried into the next run",
    file: "schedule.ts",
    from: "    hangsInARow = 0;\n    firstMs = null;\n",
    to: "    firstMs = null;\n",
    caughtBy: "nothing of the run before",
    says: "a hang of the run before counts",
  },
  {
    fault: "the first frame of the second run among the others",
    file: "schedule.ts",
    from: "    firstMs = null;\n    traces = [];\n",
    to: "    traces = [];\n",
    caughtBy: "nothing of the run before",
    says: "40 ms is said to be the first",
  },
  {
    fault: "a screen that hides how many frames are newer",
    file: "schedule.ts",
    from: "        newer,\n",
    to: "        newer: 0,\n",
    caughtBy: "what is on the screen says its age",
    says: "it does not say how many frames are newer",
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
