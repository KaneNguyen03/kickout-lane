import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { env, startChrome, type Chrome, type Page } from "./chrome.ts";

type Counts = Readonly<Record<string, number>>;
type Told = {
  readonly numbers: readonly number[];
  readonly looks: readonly number[];
  readonly wrong: number;
  readonly backwards: number;
  readonly oldest: number;
  readonly released: number;
  readonly stops: readonly string[];
  readonly empty: readonly string[];
  readonly counts: Counts;
  readonly screen: boolean;
  readonly timing: {
    readonly refused?: readonly string[];
    readonly stages?: Readonly<Record<string, { readonly p50: number }>>;
  };
};
type Switched = Told & {
  readonly before: number;
  readonly hidden: { readonly there: boolean; readonly why?: string };
  readonly back: { readonly there: boolean };
};

const chromeAt = env.CHROME ?? (env.CI ? "google-chrome" : undefined);

const sorted = (numbers: readonly number[]) =>
  [...numbers].sort((a, b) => a - b);
const accounted = ({ counts }: Told) =>
  counts.captured ===
  ["replaced", "discarded", "waiting", "working", "finished", "failed", "lost"]
    .map((name) => counts[name] ?? 0)
    .reduce((total, value) => total + value, 0);

describe.skipIf(chromeAt === undefined)("the line in Chrome", () => {
  let server: ViteDevServer;
  let chrome: Chrome;
  let page: Page;
  const run = <T>(check: string, where: string, ms: number) =>
    page.evaluate<T>(`checks.${check}(${JSON.stringify(where)}, ${ms})`);
  const honest = (told: Told) => {
    expect(told).toMatchObject({ wrong: 0, backwards: 0 });
    expect(told.oldest).toBeLessThanOrEqual(1000);
    expect(accounted(told)).toBe(true);
  };

  beforeAll(async () => {
    server = await createServer({
      root: "site/line-check",
      configFile: false,
      logLevel: "silent",
      cacheDir: "../../node_modules/.vite-line-check",
      optimizeDeps: { noDiscovery: true },
      server: {
        host: "127.0.0.1",
        port: 0,
        hmr: false,
        headers: {
          "Cross-Origin-Opener-Policy": "same-origin",
          "Cross-Origin-Embedder-Policy": "require-corp",
        },
      },
    });
    await server.listen();
    const [address = ""] = server.resolvedUrls?.local ?? [];
    chrome = await startChrome(chromeAt ?? "");
    page = await chrome.open(address);
    await page.until("globalThis.checks");
  });
  afterAll(async () => {
    await chrome.close();
    await server.close();
  });

  it.each([
    ["worker", "replaced"],
    ["page", "missing"],
  ])(
    "a <video> to its end, worked in the %s: every number belongs to its picture, what comes too late is %s, and the last stays",
    async (where, tooLate) => {
      const told = await run<Told>("videoToTheEnd", where, 60);
      honest(told);
      expect(told.numbers.length).toBeGreaterThan(5);
      expect(told.numbers).toEqual(sorted(told.numbers));
      expect(told).toMatchObject({ screen: true });
      expect(told.counts[tooLate]).toBeGreaterThan(0);
      expect(told.counts.turnedAway).toBe(0);
      expect(told.released).toBe((told.counts.captured ?? 0) - 1);
    },
  );

  it("a visitor changes from the video to the camera, hides the page and comes back", async () => {
    const told = await run<Switched>("videoThenCamera", "worker", 40);
    honest(told);
    const video = told.numbers.filter((number) => number < 8000);
    const camera = told.numbers.slice(told.numbers.findIndex((n) => n >= 8000));
    expect(video.length).toBeGreaterThan(0);
    expect(camera.length).toBeGreaterThan(5);
    expect(camera.filter((number) => number < 8000)).toEqual([]);
    expect(camera).toEqual(sorted(camera));
    expect(told.hidden).toEqual({ there: false, why: "hidden" });
    expect(told.back.there).toBe(false);
    expect(
      told.looks.filter((looks, i) => looks < (told.looks[i - 1] ?? 0)).length,
    ).toBe(2);
  });

  it("a camera as the browser gives it", async () => {
    const told = await run<Told>("realCamera", "worker", 20);
    honest(told);
    expect(told.numbers.length).toBeGreaterThan(5);
  });

  it("a throttle reaches the line on the page's own thread", async () => {
    const usual = await run<Told>("steadily", "page", 5);
    await page.throttle(4);
    const throttled = await run<Told>("steadily", "page", 5);
    await page.throttle(1);
    [usual, throttled].forEach(honest);
    const verify = ({ timing }: Told) => timing.stages?.verify?.p50 ?? NaN;
    expect(verify(throttled)).toBeGreaterThan(2 * verify(usual));
  });

  it("a worker that never answers is ended, and a new one goes on", async () => {
    const told = await run<Told>("hangs", "worker", 5);
    honest(told);
    expect(told.counts.lost).toBe(1);
    expect(told.stops).toEqual([]);
    expect(told.numbers.at(-1)).toBeGreaterThan(5050);
    expect(told.numbers).toEqual(sorted(told.numbers));
  });
});
