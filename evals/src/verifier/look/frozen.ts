import { files, sha256 } from "../../sequences/system.ts";

export type Hashes = Readonly<Record<string, string>>;

export const HELD = [
  ".github/workflows/look.yml",
  "data/background.json",
  "data/light-pointer.json",
  "data/manifest.json",
  "data/network-candle.json",
  "data/network-capsules.json",
  "data/network-cashew.json",
  "data/network-pcb1.json",
  "data/pack/pack.json",
  "data/sequences.json",
  "evals/results/verifier/learned.json",
  "evals/results/verifier/runs.json",
  "evals/src/harness/thresholds.json",
  "jobs/backbone/uv.lock",
  "package-lock.json",
  "uv.lock",
] as const;
export const ENTRIES = [
  "evals/src/verifier/look/main.ts",
  "jobs/src/kickout_lane_jobs/verifier/frozen.py",
  "jobs/backbone/src/kickout_lane_backbone/network.py",
] as const;
export const AMENDMENT = "the verifier is frozen";
export const RESULT = "evals/results/verifier/test.json";

const CORE = "core/src/index.ts";
const PACKAGES = {
  kickout_lane_jobs: "jobs/src/kickout_lane_jobs",
  kickout_lane_backbone: "jobs/backbone/src/kickout_lane_backbone",
} as const;

const beside = (path: string, specifier: string) =>
  specifier
    .split("/")
    .reduce<readonly string[]>(
      (folder, step) =>
        step === "."
          ? folder
          : step === ".."
            ? folder.slice(0, -1)
            : [...folder, step],
      path.split("/").slice(0, -1),
    );

const importsOf = (path: string, text: string): readonly string[] => {
  if (path.endsWith(".ts")) {
    return [...text.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)].flatMap(
      ([, name = ""]) =>
        name === "@kickout-lane/core"
          ? [CORE]
          : name.startsWith(".")
            ? [beside(path, name).join("/")]
            : [],
    );
  }
  return [
    ...text.matchAll(/^\s*(?:from|import)\s+(kickout_lane_\w+)((?:\.\w+)*)/gm),
  ].flatMap(([, name = "", rest = ""]) => {
    const folder = PACKAGES[name as keyof typeof PACKAGES];
    return [`${folder}${rest.replaceAll(".", "/")}.py`];
  });
};

export const reachedFrom = (
  entries: readonly string[],
  read: (path: string) => string = (path) => files.readFileSync(path, "utf8"),
): readonly string[] => {
  const reached = new Set<string>();
  const waiting = [...entries];
  for (let path = waiting.pop(); path !== undefined; path = waiting.pop()) {
    if (!reached.has(path)) {
      reached.add(path);
      waiting.push(...importsOf(path, read(path)));
    }
  }
  return [...reached].sort();
};

export const frozenFiles = () => [...HELD, ...reachedFrom(ENTRIES)].sort();

export const hashesNow = (paths: readonly string[] = frozenFiles()): Hashes =>
  Object.fromEntries(
    paths.map((path) => [
      path,
      files.existsSync(path) ? sha256(files.readFileSync(path)) : "missing",
    ]),
  );

export const amendmentIn = (plan: string) => {
  const [, own = ""] = plan.split(`: ${AMENDMENT}**`);
  return own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "";
};

export const notThePlans = (hashes: Hashes, amendment: string) =>
  Object.entries(hashes).flatMap(([path, hash]) =>
    hash !== "missing" && amendment.includes(`\`${path}\` \`${hash}\``)
      ? []
      : [path],
  );

export const refusalOf = (
  set: string,
  hashes: Hashes,
  plan: string,
  wasLookedAt: boolean,
): string | null => {
  if (set === "calibration") {
    return null;
  }
  if (set !== "test") {
    return `there is no set ${set}`;
  }
  if (wasLookedAt) {
    return `test has been looked at: ${RESULT} is there`;
  }
  const changed = notThePlans(hashes, amendmentIn(plan));
  return changed.length > 0
    ? `test stays closed: ${changed.length} files are not the plan's: ${changed.join(", ")}`
    : null;
};
