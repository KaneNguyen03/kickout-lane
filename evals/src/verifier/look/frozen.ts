import { files, sha256 } from "../../sequences/system.ts";

export type Hashes = Readonly<Record<string, string>>;

export const HELD = [
  ".github/workflows/look.yml",
  ".python-version",
  "core/package.json",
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
  "jobs/src/kickout_lane_jobs/verifier/second.py",
  "jobs/backbone/src/kickout_lane_backbone/network.py",
] as const;
export const AMENDMENT = "the verifier is frozen";
export const AGAIN = "the scores of the look are counted again";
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

const LOADS_NODES_OWN = "evals/src/sequences/system.ts";

const importsOfScript = (path: string, text: string) => {
  const calls = [...text.matchAll(/\bimport\s*\(\s*(.)/g)];
  if (path !== LOADS_NODES_OWN && calls.some(([, first]) => first !== '"')) {
    throw new Error(`${path} loads a file by a name that is not written out`);
  }
  return [...text.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)].flatMap(
    ([, name = ""]) =>
      name === "@kickout-lane/core"
        ? [CORE]
        : name.startsWith(".")
          ? [beside(path, name).join("/")]
          : [],
  );
};

const importsOfPython = (path: string, text: string) => {
  const lines = text
    .split("\n")
    .filter((line) => /^\s*(?:from|import)\s/.test(line));
  const ours = /\bkickout_lane_\w+/;
  const isStrange = (line: string) =>
    /^\s*from\s+\./.test(line) ||
    (/^\s*import\s/.test(line) && line.includes(",") && ours.test(line));
  const strange =
    lines.find(isStrange) ??
    /\b(?:importlib|__import__|runpy)\b/.exec(text)?.[0];
  if (strange !== undefined) {
    throw new Error(
      `${path} imports in a way that is not followed: ${strange}`,
    );
  }
  return lines.flatMap((line) => {
    const [, name = "", rest = ""] =
      /^\s*(?:from|import)\s+(kickout_lane_\w+)((?:\.\w+)*)/.exec(line) ?? [];
    const folder = PACKAGES[name as keyof typeof PACKAGES];
    return name === "" ? [] : [`${folder}${rest.replaceAll(".", "/")}.py`];
  });
};

const packagesRound = (path: string, isThere: (path: string) => boolean) => {
  const steps = path.split("/").slice(0, -1);
  return path.endsWith(".py")
    ? steps
        .map((_, i) => `${steps.slice(0, i + 1).join("/")}/__init__.py`)
        .filter(isThere)
    : [];
};

const importsOf = (path: string, text: string): readonly string[] =>
  path.endsWith(".ts")
    ? importsOfScript(path, text)
    : importsOfPython(path, text);

export const reachedFrom = (
  entries: readonly string[],
  read: (path: string) => string = (path) => files.readFileSync(path, "utf8"),
  isThere: (path: string) => boolean = (path) => files.existsSync(path),
): readonly string[] => {
  const reached = new Set<string>();
  const waiting = [...entries];
  for (let path = waiting.pop(); path !== undefined; path = waiting.pop()) {
    if (!reached.has(path)) {
      reached.add(path);
      waiting.push(
        ...importsOf(path, read(path)),
        ...packagesRound(path, isThere),
      );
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

const ENTRY_13S = [
  "evals/src/verifier/",
  "jobs/src/kickout_lane_jobs/verifier/",
  "jobs/backbone/src/kickout_lane_backbone/network.py",
  "jobs/backbone/src/kickout_lane_backbone/verifier.py",
  "data/light-pointer.json",
  "data/network-",
  "evals/results/verifier/",
  "core/src/crop.ts",
  "core/src/turn.ts",
  ".github/workflows/look.yml",
] as const;
export const heldForGood = () =>
  frozenFiles().filter((path) =>
    ENTRY_13S.some((start) => path.startsWith(start)),
  );

export const amendmentIn = (plan: string, title: string = AMENDMENT) => {
  const [, own = ""] = plan.split(`: ${title}**`);
  return own.split(/\n(?:## |\*\*Amendment of )/)[0] ?? "";
};

export const notThePlans = (hashes: Hashes, amendment: string) =>
  Object.entries(hashes).flatMap(([path, hash]) =>
    hash !== "missing" && amendment.includes(`\`${path}\` \`${hash}\``)
      ? []
      : [path],
  );

export type Asks = "to read" | "to count";

export const refusalOf = (
  set: string,
  hashes: Hashes,
  plan: string,
  wasLookedAt: boolean,
  asks: Asks,
): string | null => {
  if (set === "calibration") {
    return null;
  }
  if (set !== "test") {
    return `there is no set ${set}`;
  }
  const again = asks === "to count" ? amendmentIn(plan, AGAIN) : "";
  if (wasLookedAt && again === "") {
    return asks === "to count"
      ? `${RESULT} is there, and the plan has no amendment "${AGAIN}"`
      : `test has been looked at: ${RESULT} is there`;
  }
  const changed = notThePlans(hashes, `${amendmentIn(plan)}\n${again}`);
  return changed.length > 0
    ? `test stays closed: ${changed.length} files are not the plan's: ${changed.join(", ")}`
    : null;
};
