type FileSystem = {
  readFileSync: ((path: string) => Uint8Array) &
    ((path: string, encoding: "utf8") => string);
  writeFileSync: (path: string | number, data: string | Uint8Array) => void;
  appendFileSync: (path: string, data: string | Uint8Array) => void;
  mkdirSync: (path: string, options: { recursive: boolean }) => void;
  existsSync: (path: string) => boolean;
  statSync: (path: string) => { readonly mtime: Date };
};

type Digest = {
  update: (data: string | Uint8Array) => Digest;
  digest: (encoding: "hex") => string;
};

type Crypto = { createHash: (name: "sha256") => Digest };

type Compression = { deflateSync: (data: Uint8Array) => Uint8Array };

type Process = {
  argv: string[];
  execPath: string;
  exitCode: number | undefined;
};

type Child = {
  on: (event: "exit", listener: (code: number | null) => void) => void;
};

type Processes = {
  spawn: (
    command: string,
    args: readonly string[],
    options: { stdio: "inherit" },
  ) => Child;
};

type Timing = { performance: { now: () => number } };

const names = {
  fs: "node:fs",
  crypto: "node:crypto",
  zlib: "node:zlib",
  process: "node:process",
  timing: "node:perf_hooks",
  processes: "node:child_process",
};

export const files: FileSystem = await import(names.fs);
const crypto: Crypto = await import(names.crypto);
export const compression: Compression = await import(names.zlib);
export const host: Process = (await import(names.process)).default;
const timing: Timing = await import(names.timing);

const processes: Processes = await import(names.processes);

export const runNode = (args: readonly string[]) =>
  new Promise<void>((resolve, reject) => {
    processes
      .spawn(host.execPath, args, { stdio: "inherit" })
      .on("exit", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`node ${args.join(" ")} ended with ${code}`));
        }
      });
  });

export const sha256 = (...parts: readonly (string | Uint8Array)[]) => {
  const digest = crypto.createHash("sha256");
  for (const part of parts) {
    digest.update(part);
  }
  return digest.digest("hex");
};

export const hasher = () => crypto.createHash("sha256");

export const now = () => timing.performance.now();

export const readJson = <T>(path: string): T =>
  JSON.parse(files.readFileSync(path, "utf8")) as T;

const WIDEST_ROW = 1000;

export const inRows = (value: unknown, margin = ""): string => {
  const flat = JSON.stringify(value);
  if (
    typeof value !== "object" ||
    value === null ||
    flat.length <= WIDEST_ROW
  ) {
    return flat;
  }
  const inner = `${margin} `;
  const rows = Array.isArray(value)
    ? value.map((item) => inRows(item, inner))
    : Object.entries(value).map(
        ([key, item]) => `${JSON.stringify(key)}: ${inRows(item, inner)}`,
      );
  const [open, close] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  return `${open}\n${rows.map((row) => inner + row).join(",\n")}\n${margin}${close}`;
};

export const writeRows = (path: string, value: unknown) =>
  files.writeFileSync(path, `${inRows(value)}\n`);

export const writeJson = (path: string, value: unknown) =>
  files.writeFileSync(path, `${JSON.stringify(value, null, 1)}\n`);
