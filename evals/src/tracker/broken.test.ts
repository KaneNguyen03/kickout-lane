import { describe, expect, it } from "vitest";
import * as core from "@kickout-lane/core";
import { coreWith, type Bend } from "../schedule/bent.ts";
import { askedOfTheWinner, properties, type Line } from "./properties.ts";

const asked = [...properties, askedOfTheWinner];

const lineOf = (from: typeof core): Line => ({
  ...from,
  coast: core.TRACKING.coast,
  trackerOf: () => from.trackerOf(core.TRACKING),
});

const propertyNamed = (start: string) => {
  const found = asked.find(({ name }) => name.startsWith(start));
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
    fault: "one box given to two tracks",
    file: "track.ts",
    from: "if (tracks.has(track) || boxes.has(box)) {",
    to: "if (tracks.has(track)) {",
    caughtBy: "a box belongs to one track",
    says: "a box has two tracks",
  },
  {
    fault: "the number of a track that has ended given again",
    file: "track.ts",
    from: "          numbers += 1;\n",
    to: "          numbers = known.filter((one) => one.number !== null).length + 1;\n",
    caughtBy: "a number is never given twice",
    says: "is given again",
  },
  {
    fault: "the boxes taken in the order in which they come",
    file: "track.ts",
    from: "const boxes = [...given].sort(byPlace);",
    to: "const boxes = [...given];",
    caughtBy: "the order in which the boxes come in",
    says: "has another number",
  },
  {
    fault: "a speed read from the left side of a box alone",
    file: "track.ts",
    from: "  if (low === null || high === null) {",
    to: "  if (low !== null || high === null) {",
    caughtBy: "the belt the other way",
    says: "",
  },
  {
    fault: "a lot that is drawn from the height on the belt",
    file: "track.ts",
    from: 'fromTheMiddle(box, 1), box[2], box[3]]\n      .map((value) => value.toFixed(1))\n      .join("/"),\n  )[0]',
    to: 'fromTheMiddle(box, 1), box[2], box[3]].join("/"),\n  )[0] * 0 + box[1]',
    caughtBy: "among parts equally near",
    says: "the lot serves one side of the belt",
  },
  {
    fault: "ties that go to the lower number",
    file: "crops.ts",
    from: "a.lot - b.lot,",
    to: "a.number - b.number,",
    caughtBy: "with other numbers on the tracks",
    says: "another part gets the crop",
  },
  {
    fault: "a speed for each worked frame and not for the time that has passed",
    file: "track.ts",
    from: "    const passed = at - last.at;\n    const moved =",
    to: "    const passed = 0 * (at - last.at) + FRAME_MS;\n    const moved =",
    caughtBy: "a part that runs evenly keeps its number",
    says: "has had",
  },
  {
    fault: "a side that the frame cuts taken to stay at the border",
    file: "track.ts",
    from: "    lowTo = Math.max(0, moved);",
    to: "    lowTo = 0;",
    caughtBy: "a part that runs evenly keeps its number",
    says: "has had",
  },
  {
    fault: "a vote for a part that has left the frame",
    file: "track.ts",
    from: ">= SURELY_SEEN,\n    );",
    to: ">= 0,\n    );",
    caughtBy: "in a row of parts that are all alike",
    says: "has had",
  },
  {
    fault: "a track that never forgets",
    file: "track.ts",
    from: "at - lately > coast + ROUNDING",
    to: "at - lately > Infinity",
    caughtBy: "after a gap longer than the coasting time",
    says: "",
  },
  {
    fault: "a box round two parts given to one of them",
    file: "track.ts",
    from: "if (box && place && holdsTwo(i, place, box)) {",
    to: "if (box && place && false) {",
    caughtBy: "two parts that lie close or touch",
    says: "could get a crop",
  },
  {
    fault: "a track that waits outside the frame",
    file: "track.ts",
    from: "return !place || inViewAt(place) < GONE;",
    to: "return !place;",
    caughtBy: "a new part that comes in",
    says: "",
  },
  {
    fault: "a run that ends and says nothing of the tracks it still had",
    file: "track.ts",
    from: "    end: () => without(new Set(known)),",
    to: "    end: () => [],",
    caughtBy: "every track ends once",
    says: "began and",
  },
  {
    fault: "a track that ends and goes on",
    file: "track.ts",
    from: "    known = known.filter((track) => !gone.has(track));\n",
    to: "",
    caughtBy: "every track ends once",
    says: "goes on after its end",
  },
  {
    fault: "the picture's shift believed without a vote",
    file: "track.ts",
    from: "    return best.shift;\n",
    to: "    return picture?.dx != null && picture.dy !== null ? [picture.dx, picture.dy] : best.shift;\n",
    caughtBy: "a shift of the picture that is not sure",
    says: "an unsure shift",
  },
  {
    fault: "an axis that tells no speed taken for standing still",
    file: "track.ts",
    from: "? ([track.speed[axis], track.readOver[axis]] as const)",
    to: "? ([track.speed[axis] ?? 0, passed] as const)",
    caughtBy: "on a belt that is shaken anew in every frame",
    says: "shaken: part",
  },
  {
    fault: "those who ask for a shift taken from the top of the picture",
    file: "track.ts",
    from: "byTheMiddle(a.from, b.from)",
    to: "byPlace(a.from, b.from)",
    caughtBy: "the belt the other way",
    says: "upside down",
  },
  {
    fault: "a box that holds two as soon as something lies inside it",
    file: "track.ts",
    from: "overlapOf(roundBoth(couldBe(place, box), theirs), box) * EXACT >\n              agreement(place, box)",
    to: "theirs !== box",
    caughtBy: "a box on nothing inside a part",
    says: "the part has no number",
  },
  {
    fault: "a young track that goes by its own speed",
    file: "track.ts",
    from: '"after the longest": longest,',
    to: '"after the longest": 0,',
    caughtBy: "at a phone's rates hardly any belt",
    says: "belts lose a number",
  },
  {
    fault: "a track without a box that costs a point in the election",
    file: "track.ts",
    from: "        explained[closest] = 1;\n      }",
    to: "        explained[closest] = 1;\n      } else {\n        points -= 1;\n      }",
    caughtBy: "a part that runs evenly keeps its number",
    says: "has had",
  },
  {
    fault: "a crop for whoever is nearest, though it leaves too soon",
    file: "crops.ts",
    from: "canReach: left >= track.needs",
    to: "canReach: left >= 1",
    caughtBy: "a crop goes to a part that can still use it",
    says: "can no longer reach a verdict",
  },
  {
    fault: "the parts that nobody has looked at yet first",
    file: "crops.ts",
    from: "a.needs - b.needs ||",
    to: "b.needs - a.needs ||",
    caughtBy: "a crop goes to a part that can still use it",
    says: "further from its verdict",
  },
  {
    fault: "one crop whatever the step allows",
    file: "crops.ts",
    from: ".slice(0, crops)",
    to: ".slice(0, 1)",
    caughtBy: "a crop goes to a part that can still use it",
    says: "left over",
  },
  {
    fault: "a crop of a part that was not found in this frame",
    file: "crops.ts",
    from: "        found && needs > 0",
    to: "        (found || true) && needs > 0",
    caughtBy: "a crop goes to a part that can still use it",
    says: "cannot be looked at",
  },
  {
    fault: "the one that stays longest first",
    file: "crops.ts",
    from: "(a.left === b.left ? 0 : a.left - b.left)",
    to: "(a.left === b.left ? 0 : b.left - a.left)",
    caughtBy: "among parts equally near",
    says: "stays longer goes first",
  },
  {
    fault: "numbers that go on from the run before",
    file: "track.ts",
    from: "          numbers += 1;\n",
    to: "          const ever = globalThis as { given?: number };\n          ever.given = numbers = (ever.given ?? 0) + 1;\n",
    caughtBy: "nothing is carried from one run",
    says: "of the second run",
  },
];

describe("the properties of a tracker", () => {
  it.each(asked.map(({ name, holds }) => [name, holds] as const))(
    "%s",
    (_, holds) => {
      holds(lineOf(core));
    },
  );
});

describe("a broken tracker is caught by the property named for its fault", () => {
  it.each(broken.map((one) => [one.fault, one] as const))(
    "%s",
    async (_, { caughtBy, says, ...bend }) => {
      const bent = await coreWith("index.ts", bend);
      const property = propertyNamed(caughtBy);
      expect(() => {
        property.holds(lineOf(bent));
      }).toThrow(says);
    },
  );
});
