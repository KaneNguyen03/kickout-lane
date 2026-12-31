import { files, sha256 } from "../sequences/system.ts";

export const FROZEN = [
  "core/src/quality.ts",
  "core/src/gate.ts",
  "core/src/limits.ts",
  "core/src/pace.ts",
  "evals/src/harness/light.ts",
  "evals/src/quality/marks.ts",
  "evals/src/quality/behind.ts",
  "evals/src/quality/rule.ts",
  "evals/src/quality/report.ts",
  "evals/src/quality/fit.ts",
  "evals/src/quality/gates.ts",
  "evals/src/quality/open.ts",
  "evals/src/quality/odds.ts",
  "evals/src/quality/frozen.ts",
  "evals/src/quality/main.ts",
  "evals/src/quality/not-met.json",
] as const;

export type Hashes = Readonly<Record<string, string>>;

export const hashesNow = (): Hashes =>
  Object.fromEntries(
    FROZEN.map((path) => [path, sha256(files.readFileSync(path))]),
  );

export const amendmentIn = (plan: string, title: string) => {
  const [, own = ""] = plan.split(`\n**${title}`);
  return own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "";
};

export const notThePlans = (hashes: Hashes, amendment: string) =>
  FROZEN.filter(
    (path) => !amendment.includes(`\`${path}\` \`${hashes[path] ?? ""}\``),
  );
