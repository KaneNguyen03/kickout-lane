import { describe, expect, it } from "vitest";
import { files } from "../sequences/system.ts";
import { cases } from "./cases.ts";
import { casesFromAnotherHand, misses, type Scorer } from "./expectations.ts";

type Module = { stripTypeScriptTypes: (source: string) => string };
type Urls = { pathToFileURL: (path: string) => { href: string } };

const names = { module: "node:module", url: "node:url" };
const { stripTypeScriptTypes }: Module = await import(names.module);
const { pathToFileURL }: Urls = await import(names.url);

const source = files.readFileSync("evals/src/harness/score.ts", "utf8");

const scorerFrom = async (text: string): Promise<Scorer> => {
  const linked = stripTypeScriptTypes(text)
    .replaceAll(
      '"@kickout-lane/core"',
      `"${pathToFileURL("core/src/index.ts").href}"`,
    )
    .replaceAll(
      '"./statistics.ts"',
      `"${pathToFileURL("evals/src/harness/statistics.ts").href}"`,
    );
  return (await import(
    `data:text/javascript,${encodeURIComponent(linked)}`
  )) as Scorer;
};

const known = [...cases, ...casesFromAnotherHand()];
const caseNamed = (start: string) => {
  const found = known.find(({ name }) => name.startsWith(start));
  if (!found) {
    throw new Error(`no case ${start}`);
  }
  return found;
};

const bends: readonly {
  readonly fault: string;
  readonly from: string;
  readonly to: string;
  readonly caughtBy: string;
}[] = [
  {
    fault: "the interval of another figure",
    from: "wilson(value * counted.length, counted.length)",
    to: "wilson((1 - value) * counted.length, counted.length)",
    caughtBy: "28",
  },
  {
    fault: "frames counted instead of pictures",
    from: "wilson(value * counted.length, counted.length)",
    to: "wilson(value * counted.length * 90, counted.length * 90)",
    caughtBy: "28",
  },
  {
    fault: "a HOLD taken out of the denominator without a word",
    from: 'const anomalous = chosen.filter(({ label }) => label === "anomaly");',
    to: 'const anomalous = chosen.filter(({ label, verdict }) => label === "anomaly" && verdict !== "HOLD");',
    caughtBy: "28",
  },
  {
    fault: "chance over the picture instead of the parts",
    from: "unionArea([...targets, ...covered])",
    to: "(scene.photo.width * scene.photo.height + 0 * covered.length)",
    caughtBy: "01 ",
  },
  {
    fault: "sequences of one photograph treated as independent",
    from: "const pictures = byPicture(counted);",
    to: "const pictures = counted.map((reading) => [reading]);",
    caughtBy: "30",
  },
  {
    fault: "the first word counted instead of the last",
    from: 'const word = said[said.length - 1] ?? "HOLD";',
    to: 'const word = said.find((verdict) => verdict !== null) ?? "HOLD";',
    caughtBy: "09",
  },
  {
    fault: "a missing score left out instead of lost",
    from: "better.map((b) =>\n        a === null || b === null || a < b ? 0 : a > b ? 1 : 0.5,\n      )",
    to: "better.flatMap((b) => a === null || b === null ? [] : [a < b ? 0 : a > b ? 1 : 0.5])",
    caughtBy: "17",
  },
  {
    fault: "boxes of touching capsules left in the comparison",
    from: "parts.filter(({ touching }) => !touching)",
    to: "parts.slice()",
    caughtBy: "18",
  },
  {
    fault: "the picture's last point judged instead of its highest",
    from: "(best === null || peak[2] > best.value)",
    to: "true",
    caughtBy: "21",
  },
  {
    fault: "defects that overlap counted twice",
    from: "unionArea(targets) /",
    to: "targets.reduce((total, target) => total + areaOf(target), 0) /",
    caughtBy: "23",
  },
  {
    fault: "a verdict before the views it needs counted",
    from: "viewsBy(entry) < views[verdict]",
    to: "viewsBy(entry) < 0 * views[verdict]",
    caughtBy: "06 a PASS",
  },
  {
    fault: "the time to verdict counted in frames that arrived",
    from: "since - (wholeIn[part]?.[0] ?? 0) + 1",
    to: "(wholeIn[part] ?? []).filter((frame) => frame <= since).length",
    caughtBy: "26",
  },
  {
    fault: "a point that hits although its track says PASS",
    from: 'by?.word === "FAIL" &&',
    to: "true &&",
    caughtBy: "04-pass-after-fail",
  },
  {
    fault: "coverage earned by a FAIL on nothing",
    from: 'verdict !== "HOLD" && onAPart;',
    to: 'verdict !== "HOLD" || (onAPart && false);',
    caughtBy: "01-ghost",
  },
  {
    fault: "a defect grown by the largest part",
    from: "scene.parts.map(({ box }) => Math.max(box[2], box[3])),\n      0.5,",
    to: "scene.parts.map(({ box }) => Math.max(box[2], box[3])),\n      1,",
    caughtBy: "42",
  },
  {
    fault: "a touching box measured by the smallest single part",
    from: ".map(({ box }) => areaOf(box)),\n      0.5,",
    to: ".map(({ box }) => areaOf(box)),\n      0.01,",
    caughtBy: "43",
  },
  {
    fault: "a picture early only from two early tracks",
    from: "({ early }) => early > 0",
    to: "({ early }) => early > 1",
    caughtBy: "44",
  },
];

describe("broken scorers, each caught by a named case", () => {
  it("the scorer as it stands meets every case when it is loaded this way", async () => {
    const scorer = await scorerFrom(source);
    expect(
      known
        .filter((item) => !("refused" in item && item.refused))
        .flatMap((item) => misses(scorer, item)),
    ).toEqual([]);
  });

  it.each(bends)("$fault", async ({ from, to, caughtBy }) => {
    expect(source.split(from).length - 1).toBe(1);
    const scorer = await scorerFrom(source.replace(from, () => to));
    expect(misses(scorer, caseNamed(caughtBy))).not.toEqual([]);
  });
});
