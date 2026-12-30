type Child = {
  readonly kill: () => void;
  readonly on: (event: "error" | "exit", listener: () => void) => void;
};
type Processes = {
  readonly spawn: (
    command: string,
    args: readonly string[],
    options: { readonly stdio: "ignore" },
  ) => Child;
};
type Files = {
  readonly mkdtemp: (prefix: string) => Promise<string>;
  readonly readFile: (path: string, encoding: "utf8") => Promise<string>;
  readonly rm: (
    path: string,
    options: {
      readonly recursive: true;
      readonly force: true;
      readonly maxRetries: number;
    },
  ) => Promise<void>;
};
type Socket = {
  onopen: (() => void) | null;
  onerror: (() => void) | null;
  onmessage: ((event: { readonly data: string }) => void) | null;
  readonly send: (text: string) => void;
  readonly close: () => void;
};
type Runtime = {
  readonly process: {
    readonly env: Readonly<Record<string, string | undefined>>;
    readonly stdout: { readonly write: (text: string) => unknown };
  };
  readonly setTimeout: (run: () => void, ms: number) => unknown;
  readonly WebSocket: new (url: string) => Socket;
};
type Reply = {
  readonly id?: number;
  readonly error?: { readonly message: string };
  readonly result?: Readonly<Record<string, unknown>>;
};

const names = {
  processes: "node:child_process",
  files: "node:fs/promises",
  system: "node:os",
};
const { spawn }: Processes = await import(names.processes);
const { mkdtemp, readFile, rm }: Files = await import(names.files);
const { tmpdir }: { readonly tmpdir: () => string } = await import(
  names.system
);
const runtime = globalThis as unknown as Runtime;

export const { env } = runtime.process;
export const say = (text: string) => {
  runtime.process.stdout.write(`${text}\n`);
};
const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    runtime.setTimeout(resolve, ms);
  });

const FLAGS = [
  "--headless",
  "--no-sandbox",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--remote-debugging-port=0",
  "--autoplay-policy=no-user-gesture-required",
  "--use-fake-device-for-media-stream",
  "--use-fake-ui-for-media-stream",
];

export type Page = {
  readonly evaluate: <T>(expression: string) => Promise<T>;
  readonly until: (expression: string) => Promise<void>;
  readonly throttle: (rate: number) => Promise<void>;
};
export type Chrome = {
  readonly open: (url: string) => Promise<Page>;
  readonly close: () => Promise<void>;
};

const addressIn = async (profile: string): Promise<string> => {
  for (let attempt = 0; attempt < 300; attempt += 1) {
    try {
      const [port, path] = (
        await readFile(`${profile}/DevToolsActivePort`, "utf8")
      ).split("\n");
      if (port && path) {
        return `ws://127.0.0.1:${port}${path}`;
      }
    } catch {
      await sleep(200);
    }
  }
  throw new Error("Chrome opened no debugging port in a minute");
};

export const startChrome = async (command: string): Promise<Chrome> => {
  const profile = await mkdtemp(`${tmpdir()}/line-check-`);
  const child = spawn(
    command,
    [...FLAGS, `--user-data-dir=${profile}`, "about:blank"],
    { stdio: "ignore" },
  );
  const gone = new Promise<void>((resolve) => {
    child.on("exit", resolve);
    child.on("error", resolve);
  });
  const socket = new runtime.WebSocket(await addressIn(profile));
  await new Promise<void>((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => {
      reject(new Error("Chrome's debugging port refused"));
    };
  });
  const waiting = new Map<number, (reply: Reply) => void>();
  let last = 0;
  socket.onmessage = ({ data }) => {
    const reply = JSON.parse(data) as Reply;
    if (reply.id !== undefined) {
      waiting.get(reply.id)?.(reply);
      waiting.delete(reply.id);
    }
  };
  const send = (method: string, params: object, sessionId?: string) =>
    new Promise<Readonly<Record<string, unknown>>>((resolve, reject) => {
      last += 1;
      waiting.set(last, ({ error, result }) => {
        if (error) {
          reject(new Error(`${method}: ${error.message}`));
        } else {
          resolve(result ?? {});
        }
      });
      socket.send(JSON.stringify({ id: last, method, params, sessionId }));
    });

  return {
    open: async (url) => {
      const { targetId } = await send("Target.createTarget", { url });
      const { sessionId } = await send("Target.attachToTarget", {
        targetId,
        flatten: true,
      });
      const session = String(sessionId);
      const evaluate = async <T>(expression: string): Promise<T> => {
        const { result, exceptionDetails } = await send(
          "Runtime.evaluate",
          { expression, awaitPromise: true, returnByValue: true },
          session,
        );
        if (exceptionDetails) {
          throw new Error(JSON.stringify(exceptionDetails));
        }
        return (result as { readonly value: T }).value;
      };
      return {
        evaluate,
        until: async (expression) => {
          for (let attempt = 0; attempt < 600; attempt += 1) {
            const holds = await evaluate<boolean>(
              `Boolean(${expression})`,
            ).catch(() => false);
            if (holds) {
              return;
            }
            await sleep(100);
          }
          throw new Error(`in a minute the page never held ${expression}`);
        },
        throttle: async (rate) => {
          await send("Emulation.setCPUThrottlingRate", { rate }, session);
        },
      };
    },
    close: async () => {
      socket.close();
      child.kill();
      await gone;
      await rm(profile, { recursive: true, force: true, maxRetries: 5 });
    },
  };
};
