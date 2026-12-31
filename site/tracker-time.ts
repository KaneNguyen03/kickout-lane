import { env, say, startChrome } from "./chrome.ts";
import { serveChecks } from "./serve-checks.ts";

const STEPS = 200;
const PARTS = [1, 4, 18, 40, 80, 160, 320];
const { server, address } = await serveChecks();
const chrome = await startChrome(env.CHROME ?? "google-chrome");
const page = await chrome.open(address);
await page.until("globalThis.checks");
for (const throttle of [1, 4]) {
  await page.throttle(throttle);
  for (const parts of PARTS) {
    const told = await page.evaluate<object>(
      `checks.timeOfTheTracker(${parts}, ${STEPS})`,
    );
    say(JSON.stringify({ throttle, ...told }));
  }
}
await chrome.close();
await server.close();
