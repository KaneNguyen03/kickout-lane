import { CONDITIONS } from "@kickout-lane/core";
import { describe, expect, it } from "vitest";
import { entriesOf, jobName, jobsOf, pullRequestJobs } from "./choice.ts";
import type { Look } from "./light.ts";
import { conditionsIn, madeAsHashed } from "./looks.ts";
import { opaqueName } from "./scenes.ts";
import { readJson } from "../sequences/system.ts";

const entries = entriesOf("test");
const jobs = pullRequestJobs(entries);
const spoiled = jobs.filter(({ condition }) => condition.kind !== "clean");

type Kept = {
  sets: { test: { id: string; sequences: Record<string, [number, string]> }[] };
};

const looks = () => {
  const kept = new Map(
    readJson<Kept>("data/sequences.json").sets.test.map((item) => [
      item.id,
      item.sequences,
    ]),
  );
  return jobs.map(({ entry, condition }): Look => {
    const name = jobName({ entry, condition }).split("/").pop() ?? "";
    return {
      sequence: opaqueName(entry, condition),
      id: entry.id,
      condition: name,
      sha256: kept.get(entry.id)?.[name]?.[1] ?? "",
      ms: 0,
      border: [],
      fileBytes: 0,
      parts: [],
      quality: "",
    };
  });
};

describe("what a pull request makes", () => {
  it("every condition, every anomalous picture clean, and no sequence twice", () => {
    expect(conditionsIn(jobs).size).toBe(CONDITIONS.length);
    expect(new Set(jobs.map(jobName)).size).toBe(jobs.length);
    const clean = jobs.filter(({ condition }) => condition.kind === "clean");
    expect(clean.filter(({ entry }) => entry.label === "anomaly").length).toBe(
      200,
    );
    expect(clean.filter(({ entry }) => entry.label === "normal").length).toBe(
      40,
    );
  });

  it("each spoiled sequence from a photograph of its own, one of each label a condition", () => {
    expect(spoiled.length).toBe(48);
    expect(new Set(spoiled.map(({ entry }) => entry.id)).size).toBe(48);
    for (const condition of conditionsIn(spoiled)) {
      const labels = spoiled
        .filter((job) => jobName(job).endsWith(`/${condition}`))
        .map(({ entry }) => entry.label);
      expect(labels.sort()).toEqual(["anomaly", "normal"]);
    }
  });

  it("is refused when a sequence is missing, wrong, made twice or not asked for", () => {
    const made = looks();
    expect(madeAsHashed(jobs, made)).toEqual([]);
    const [first, ...others] = made;
    if (!first) {
      throw new Error("nothing was made");
    }
    const faults = (list: readonly Look[]) =>
      madeAsHashed(jobs, list).join("\n");
    expect(faults(others)).toContain("asked for and never made");
    expect(faults([{ ...first, sha256: "0" }, ...others])).toContain(
      "not those of its hash",
    );
    expect(faults([first, ...made])).toContain("made twice");
    expect(faults([{ ...first, sequence: "0" }, ...made])).toContain(
      "nobody asked for it",
    );
  });

  it("the nightly run makes all of them, and calibration's clean ones", () => {
    expect(jobsOf("nightly").length).toBe(10_000);
    expect(jobsOf("calibration").length).toBe(400);
  });
});

describe("the name a sequence is given out under", () => {
  it("tells neither the label nor the condition, and is its own", () => {
    const names = jobsOf("nightly").map(({ entry, condition }) =>
      opaqueName(entry, condition),
    );
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((name) => /^[0-9a-f]{16}$/.test(name))).toBe(true);
  });
});
