import { env, say, startChrome } from "./chrome.ts";
import { serveChecks } from "./serve-checks.ts";

const FRAMES = 200;
const { server, address } = await serveChecks();
const chrome = await startChrome(env.CHROME ?? "google-chrome");
const page = await chrome.open(address);
await page.until("globalThis.checks");
for (const throttle of [1, 4]) {
  await page.throttle(throttle);
  const told = await page.evaluate<object>(`checks.timeOfTheGate(${FRAMES})`);
  say(JSON.stringify({ throttle, ...told }));
}
await chrome.close();
await server.close();
