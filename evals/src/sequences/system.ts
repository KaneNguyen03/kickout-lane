type FileSystem = {
  readFileSync: ((path: string) => Uint8Array) &
    ((path: string, encoding: "utf8") => string);
  writeFileSync: (path: string, data: string | Uint8Array) => void;
  mkdirSync: (path: string, options: { recursive: boolean }) => void;
  existsSync: (path: string) => boolean;
};

type Digest = {
  update: (data: string | Uint8Array) => Digest;
  digest: (encoding: "hex") => string;
};

type Crypto = { createHash: (name: "sha256") => Digest };

type Compression = { deflateSync: (data: Uint8Array) => Uint8Array };

type Process = { argv: string[]; exitCode: number | undefined };

type Timing = { performance: { now: () => number } };

const names = {
  fs: "node:fs",
  crypto: "node:crypto",
  zlib: "node:zlib",
  process: "node:process",
  timing: "node:perf_hooks",
};

export const files: FileSystem = await import(names.fs);
const crypto: Crypto = await import(names.crypto);
export const compression: Compression = await import(names.zlib);
export const host: Process = (await import(names.process)).default;
const timing: Timing = await import(names.timing);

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

export const writeJson = (path: string, value: unknown) =>
  files.writeFileSync(path, `${JSON.stringify(value, null, 1)}\n`);
