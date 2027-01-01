import { env, say, startChrome } from "./chrome.ts";
import { serveChecks } from "./serve-checks.ts";

const names = { crypto: "node:crypto", fs: "node:fs" };
const {
  createHash,
}: {
  createHash: (by: "sha256") => {
    update: (data: Uint8Array) => { digest: (as: "hex") => string };
  };
} = await import(names.crypto);
const { readFileSync }: { readFileSync: (path: string) => Uint8Array } =
  await import(names.fs);

const STEPS = 200;
const PARTS = [1, 4, 18, 40, 80, 160];
const SHAKEN = [0, 25];
const FILES = ["track", "tracking", "crops", "evidence", "verdict"].map(
  (name) => `core/src/${name}.ts`,
);
const { server, address } = await serveChecks();
const chrome = await startChrome(env.CHROME ?? "google-chrome");
const page = await chrome.open(address);
await page.until("globalThis.checks");
say(
  JSON.stringify({
    commit: env.GITHUB_SHA,
    files: Object.fromEntries(
      FILES.map((path) => [
        path,
        createHash("sha256").update(readFileSync(path)).digest("hex"),
      ]),
    ),
  }),
);
for (const throttle of [1, 4]) {
  await page.throttle(throttle);
  for (const by of SHAKEN) {
    for (const parts of PARTS) {
      const told = await page.evaluate<object>(
        `checks.timeOfTheTracker(${parts}, ${STEPS}, ${by})`,
      );
      say(JSON.stringify({ throttle, ...told }));
    }
  }
}
await chrome.close();
await server.close();
