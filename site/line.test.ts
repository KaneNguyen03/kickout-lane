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
type PulledOut = Told & Readonly<Record<"gone" | "later", unknown>>;
type Switched = Told & {
  readonly before: number;
  readonly hidden: { readonly there: boolean; readonly why?: string };
  readonly back: { readonly there: boolean };
};

const chromeAt = env.CHROME ?? (env.CI ? "google-chrome" : undefined);

const sorted = (numbers: readonly number[]) =>
  [...numbers].sort((a, b) => a - b);
const runsOf = ({ numbers, looks }: Told) => {
  const starts = looks.flatMap((count, i) =>
    count <= (looks[i - 1] ?? Infinity) ? [i] : [],
  );
  return starts.map((start, i) => numbers.slice(start, starts[i + 1]));
};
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

  it("a visitor drags the film back, and then on while it stands still: each time the inspector starts anew", async () => {
    const told = await run<Told & { readonly before: number }>(
      "jumpsBack",
      "worker",
      20,
    );
    honest(told);
    const [first = [], back = [], on = [], same = [], ...more] = runsOf(told);
    expect(more).toEqual([]);
    [first, back, on].forEach((numbers) => {
      expect(numbers).toEqual(sorted(numbers));
    });
    expect(first.length).toBeGreaterThanOrEqual(told.before);
    expect(back[0]).toBeLessThan(first.at(-1) ?? 0);
    expect(back.length).toBeGreaterThan(1);
    expect(on).toHaveLength(1);
    expect(on[0]).toBeGreaterThan(back.at(-1) ?? Infinity);
    expect(same).toHaveLength(1);
  });

  it("a film that loops: the inspector starts anew with every round", async () => {
    const told = await run<Told & { readonly jumps: number }>(
      "loops",
      "worker",
      20,
    );
    honest(told);
    const rounds = runsOf(told);
    expect(rounds.length).toBeGreaterThan(2);
    expect(rounds.length).toBeLessThanOrEqual(told.jumps + 1);
    rounds.forEach((numbers) => {
      expect(numbers).toEqual(sorted(numbers));
    });
  });

  it("a camera that is pulled out leaves nothing on the screen, and the word for it", async () => {
    const told = await run<PulledOut>("cameraPulledOut", "worker", 20);
    honest(told);
    expect(told.numbers.length).toBeGreaterThan(5);
    const gone = { there: false, why: "the source is gone" };
    expect(told).toMatchObject({ gone, later: gone });
  });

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
    const steadily = () => run<Told>("steadily", "page", 5);
    const usual = await steadily();
    await page.throttle(20);
    const throttled = await steadily();
    await page.throttle(1);
    [usual, throttled].forEach(honest);
    const kernel = ({ timing }: Told) => timing.stages?.kernel?.p50 ?? NaN;
    expect(kernel(throttled)).toBeGreaterThan(2 * kernel(usual));
  });

  it("a worker that never answers is ended, and a new one goes on", async () => {
    const told = await run<Told>("hangs", "worker", 5);
    honest(told);
    expect(told.counts.lost).toBeGreaterThan(0);
    expect(told.stops).toEqual([]);
    expect(told.numbers.at(-1)).toBeGreaterThan(5050);
    expect(told.numbers).toEqual(sorted(told.numbers));
  });
});
