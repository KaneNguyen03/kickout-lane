import { files, sha256 } from "../sequences/system.ts";

export const FROZEN = [
  "core/src/track.ts",
  "core/src/tracking.ts",
  "core/src/crops.ts",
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
  "evals/src/tracker/frozen.ts",
  "evals/src/tracker/main.ts",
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
