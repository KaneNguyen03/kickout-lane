import { files, sha256 } from "../sequences/system.ts";

export const FROZEN = [
  "core/src/track.ts",
  "core/src/tracking.ts",
  "core/src/crops.ts",
  "core/src/scene.ts",
  "core/src/sequence.ts",
  "core/src/degrade.ts",
  "core/src/random.ts",
  "core/src/schedule.ts",
  "core/src/virtual.ts",
  "core/src/clock.ts",
  "evals/src/harness/choice.ts",
  "evals/src/harness/looks.ts",
  "evals/src/harness/scenes.ts",
  "evals/src/harness/sight.ts",
  "evals/src/harness/score.ts",
  "evals/src/harness/statistics.ts",
  "evals/src/sequences/catalogue.ts",
  "evals/src/sequences/make.ts",
  "evals/src/tracker/boxes.ts",
  "evals/src/tracker/worked.ts",
  "evals/src/tracker/shifts.ts",
  "evals/src/tracker/count.ts",
  "evals/src/tracker/candidates.ts",
  "evals/src/tracker/greatest.ts",
  "evals/src/tracker/choose.ts",
  "evals/src/tracker/drawn.ts",
  "evals/src/tracker/properties.ts",
  "evals/src/tracker/looks.ts",
  "evals/src/tracker/figures.ts",
  "evals/src/tracker/against.ts",
  "evals/src/tracker/frozen.ts",
  "evals/src/tracker/main.ts",
  "evals/results/tracker/choice.json",
  "data/manifest.json",
  "data/pack/pack.json",
  "data/sequences.json",
] as const;

export const AMENDMENT = "the tracker and the choice of crops are frozen";

export type Hashes = Readonly<Record<string, string>>;

export const hashesNow = (): Hashes =>
  Object.fromEntries(
    FROZEN.map((path) => [path, sha256(files.readFileSync(path))]),
  );

export const amendmentIn = (plan: string) => {
  const [, own = ""] = plan.split(`: ${AMENDMENT}**`);
  return own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "";
};

export const notThePlans = (hashes: Hashes, amendment: string) =>
  FROZEN.filter(
    (path) => !amendment.includes(`\`${path}\` \`${hashes[path] ?? ""}\``),
  );
