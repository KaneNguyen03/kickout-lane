import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { cpus, loadavg, tmpdir } from "node:os";
import { extname, join } from "node:path";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

const here = new URL(".", import.meta.url).pathname;
const repository = join(here, "..", "..");
const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at === -1 ? fallback : process.argv[at + 1];
};
const chrome = option("chrome", "google-chrome");
const models = option("models", join(here, "models"));
const out = option("out", join(here, "logs", "run.json"));
const repeats = Number(option("repeats", "5"));
const warmCount = Number(option("warm", "40"));
const smoke = process.argv.includes("--smoke");
const agreementOnly = process.argv.includes("--agreement");

const types = {
  ".html": "text/html",
  ".mjs": "text/javascript",
  ".js": "text/javascript",
  ".wasm": "application/wasm",
  ".onnx": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".json": "application/json",
};
const roots = [
  ["/ort/", join(here, "node_modules", "onnxruntime-web", "dist")],
  ["/models/", models],
  ["/pack/", join(repository, "data", "pack")],
  ["/", join(here, "web")],
];

const serve = (isolated) =>
  new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      const path = new URL(request.url, "http://localhost").pathname;
      const [prefix, root] = roots.find(([start]) => path.startsWith(start));
      const file = join(
        root,
        path === "/" ? "index.html" : path.slice(prefix.length),
      );
      try {
        const body = await readFile(file);
        const headers = {
          "content-type": types[extname(file)] ?? "application/octet-stream",
        };
        if (isolated) {
          headers["cross-origin-opener-policy"] = "same-origin";
          headers["cross-origin-embedder-policy"] = "require-corp";
          headers["cross-origin-resource-policy"] = "same-origin";
        }
        response.writeHead(200, headers).end(body);
      } catch {
        response.writeHead(404).end();
      }
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

const launch = async () => {
  const profile = await mkdtemp(join(tmpdir(), "s1-"));
  const port = 9300 + Math.floor(Math.random() * 500);
  const child = spawn(chrome, [
    "--headless",
    "--no-sandbox",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ]);
  for (let attempt = 0; attempt < 300; attempt += 1) {
    try {
      const version = await (
        await fetch(`http://127.0.0.1:${port}/json/version`)
      ).json();
      return { child, version };
    } catch {
      await new Promise((done) => setTimeout(done, 200));
    }
  }
  throw new Error("Chrome did not open its debugging port");
};

const connect = (url) =>
  new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    const pending = new Map();
    const listeners = [];
    let id = 0;
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.id && pending.has(message.id)) {
        const { done, fail } = pending.get(message.id);
        pending.delete(message.id);
        return message.error
          ? fail(new Error(message.error.message))
          : done(message.result);
      }
      listeners.forEach((listener) => listener(message));
    };
    socket.onerror = reject;
    socket.onopen = () =>
      resolve({
        send: (method, params = {}, sessionId) =>
          new Promise((done, fail) => {
            id += 1;
            pending.set(id, { done, fail });
            socket.send(JSON.stringify({ id, method, params, sessionId }));
          }),
        on: (listener) => listeners.push(listener),
        close: () => socket.close(),
      });
  });

const evaluate = async (cdp, session, expression) => {
  const reply = await cdp.send(
    "Runtime.evaluate",
    { expression, awaitPromise: true, returnByValue: true },
    session,
  );
  if (reply.exceptionDetails) {
    throw new Error(
      reply.exceptionDetails.exception?.description ?? "evaluation failed",
    );
  }
  return reply.result.value;
};

const openPage = async (cdp, origin, throttle, applyThrottle) => {
  const { targetId } = await cdp.send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await cdp.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const worker = new Promise((resolve) =>
    cdp.on(async (message) => {
      if (
        message.method !== "Target.attachedToTarget" ||
        message.sessionId !== sessionId
      ) {
        return;
      }
      const child = message.params.sessionId;
      let applied = null;
      if (applyThrottle) {
        applied = await cdp
          .send("Emulation.setCPUThrottlingRate", { rate: throttle }, child)
          .then(() => "set")
          .catch((error) => `refused: ${error.message}`);
      }
      await cdp
        .send("Runtime.runIfWaitingForDebugger", {}, child)
        .catch(() => null);
      resolve({ type: message.params.targetInfo.type, applied });
    }),
  );
  await cdp.send(
    "Target.setAutoAttach",
    { autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
    sessionId,
  );
  await cdp.send("Runtime.enable", {}, sessionId);
  await cdp.send("Page.enable", {}, sessionId);
  if (applyThrottle) {
    await cdp.send(
      "Emulation.setCPUThrottlingRate",
      { rate: throttle },
      sessionId,
    );
  }
  await cdp.send("Page.navigate", { url: `${origin}/` }, sessionId);
  await evaluate(
    cdp,
    sessionId,
    "new Promise((done) => { const wait = () => window.spike ? done(true) : setTimeout(wait, 20); wait(); })",
  );
  return { targetId, sessionId, worker };
};

const SHARE = { candle: 0.02, capsules: 0.003, cashew: 0.05, pcb1: 0.05 };
const TIMED = [
  "candle/anomaly-097.jpg",
  "capsules/anomaly-059.jpg",
  "cashew/anomaly-032.jpg",
  "pcb1/anomaly-013.jpg",
];
const pack = JSON.parse(
  await readFile(join(repository, "data", "pack", "pack.json"), "utf8"),
);
const packItem = (item) => ({
  url: `/pack/${item.file}`,
  boxes: item.parts.map((part) => part.box),
  share: SHARE[item.category],
});
const frames = TIMED.map((file) =>
  packItem(pack.find((item) => item.file === file)),
);

const run = async (cdp, origins, settings) => {
  const origin = settings.isolated === false ? origins.open : origins.isolated;
  const page = await openPage(
    cdp,
    origin,
    settings.throttle,
    settings.applyThrottle !== false,
  );
  const load = await evaluate(
    cdp,
    page.sessionId,
    `spike.load(${JSON.stringify({
      where: settings.where,
      runtime: "/ort/ort.wasm.min.mjs",
      threads: settings.threads,
      locatorWidth: settings.locatorWidth ?? 416,
      crops: settings.crops ?? 2,
      locator: settings.locator !== false,
      verifier: settings.verifier !== false && !smoke,
      yolox: Boolean(settings.yolox) && !smoke,
      noSpinning: Boolean(settings.noSpinning),
      plantSleepMs: settings.plantSleepMs ?? 0,
      coarseClockMs: settings.coarseClockMs ?? 0,
      firstMeasurement: Boolean(settings.firstMeasurement),
      frames,
    })})`,
  );
  const started = Date.now();
  const warm = await evaluate(cdp, page.sessionId, `spike.warm(${warmCount})`);
  const nodeWallMs = Date.now() - started;
  const mainKernel = await evaluate(
    cdp,
    page.sessionId,
    "spike.mainKernel().ms",
  );
  const worker = await Promise.race([
    page.worker,
    new Promise((done) => setTimeout(() => done(null), 1000)),
  ]);
  await cdp.send("Target.closeTarget", { targetId: page.targetId });
  return {
    settings,
    worker,
    load,
    warm,
    nodeWallMs,
    mainKernel,
    loadavg: loadavg(),
  };
};

const agreement = async (cdp, origins) => {
  const result = [];
  for (const category of Object.keys(SHARE)) {
    const items = pack
      .filter((item) => item.category === category)
      .slice(0, smoke ? 3 : undefined);
    const page = await openPage(cdp, origins.isolated, 1, false);
    await evaluate(
      cdp,
      page.sessionId,
      `spike.load(${JSON.stringify({ where: "main", runtime: "/ort/ort.wasm.min.mjs", threads: 1, locatorWidth: 416, crops: 1, locator: true, verifier: false, yolox: false, frames: frames.slice(0, 1) })})`,
    );
    for (const width of [416, 320, 256]) {
      for (const framed of [false, true]) {
        const found = await evaluate(
          cdp,
          page.sessionId,
          `spike.locateAll(${JSON.stringify(items.map(packItem))}, ${width}, ${framed})`,
        );
        result.push({
          category,
          width,
          framed,
          items: items.map((item, index) => ({
            id: item.id,
            expected: item.parts.map((part) => part.box),
            found: found[index],
          })),
        });
      }
    }
    await cdp.send("Target.closeTarget", { targetId: page.targetId });
  }
  return result;
};

const sizes = async () => {
  const files = [
    [
      "runtime, wasm",
      join(here, "node_modules/onnxruntime-web/dist/ort.wasm.min.mjs"),
    ],
    [
      "runtime, wasm",
      join(
        here,
        "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
      ),
    ],
    [
      "runtime, wasm",
      join(
        here,
        "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
      ),
    ],
    [
      "runtime, WebGPU (JSPI)",
      join(here, "node_modules/onnxruntime-web/dist/ort.jspi.min.mjs"),
    ],
    [
      "runtime, WebGPU (JSPI)",
      join(
        here,
        "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jspi.mjs",
      ),
    ],
    [
      "runtime, WebGPU (JSPI)",
      join(
        here,
        "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jspi.wasm",
      ),
    ],
    ["model", join(models, "backbone.onnx")],
    ["model", join(models, "yolox_nano.onnx")],
  ];
  const present = [];
  for (const entry of files) {
    try {
      await readFile(entry[1]);
      present.push(entry);
    } catch {
      continue;
    }
  }
  return Promise.all(
    present.map(async ([group, file]) => {
      const body = await readFile(file);
      return {
        group,
        file: file.split("/").pop(),
        raw: body.length,
        gzip: gzipSync(body, { level: 9 }).length,
        brotli: brotliCompressSync(body, {
          params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
        }).length,
      };
    }),
  );
};

const BAR = [
  ...[416, 320, 256].map((locatorWidth) => ({
    where: "main",
    threads: 1,
    throttle: 4,
    locatorWidth,
    crops: 1,
  })),
  { where: "main", threads: 1, throttle: 4, locatorWidth: 416, crops: 2 },
  ...[1, 2, 4, 0].map((threads) => ({
    where: "worker",
    threads,
    throttle: 1,
    locatorWidth: 416,
    crops: 2,
  })),
];
const ALSO = [
  {
    where: "worker",
    threads: 4,
    throttle: 1,
    locatorWidth: 416,
    crops: 2,
    noSpinning: true,
  },
  ...[
    ["main", 1, 4],
    ["worker", 1, 1],
    ["worker", 0, 1],
  ].map(([where, threads, throttle]) => ({
    where,
    threads,
    throttle,
    locator: false,
    verifier: false,
    yolox: true,
  })),
];
const PLANTED = [
  {
    fault: "a stage that sleeps 30 ms",
    where: "worker",
    threads: 1,
    throttle: 1,
    plantSleepMs: 30,
  },
  {
    fault: "4x throttle asked, none applied",
    where: "main",
    threads: 1,
    throttle: 4,
    crops: 1,
    applyThrottle: false,
  },
  {
    fault: "4 threads asked, page not cross-origin isolated",
    where: "worker",
    threads: 4,
    throttle: 1,
    isolated: false,
  },
  {
    fault:
      "frames built as in the first measurement, the cloth read from the frame's border",
    where: "worker",
    threads: 1,
    throttle: 1,
    firstMeasurement: true,
  },
  {
    fault: "a clock coarsened to 1 ms",
    where: "worker",
    threads: 1,
    throttle: 1,
    coarseClockMs: 1,
  },
];

const main = async () => {
  const isolated = await serve(true);
  const open = await serve(false);
  const origins = {
    isolated: `http://127.0.0.1:${isolated.address().port}`,
    open: `http://127.0.0.1:${open.address().port}`,
  };
  const { child, version } = await launch();
  const cdp = await connect(version.webSocketDebuggerUrl);
  const log = {
    version: 2,
    machine: {
      cpu: cpus()[0].model,
      cores: cpus().length,
      loadavgBefore: loadavg(),
      node: process.version,
      browser: version.Browser,
    },
    plan: { repeats, warm: warmCount, frames: TIMED },
    sizes: agreementOnly ? [] : await sizes(),
    runs: [],
    planted: [],
  };
  const conditions = [
    ...BAR.map((settings) => ({ group: "bar", ...settings })),
    ...ALSO.map((settings) => ({ group: "also", ...settings })),
  ];
  for (
    let repeat = 1;
    repeat <= (agreementOnly ? 0 : smoke ? 1 : repeats);
    repeat += 1
  ) {
    for (const settings of conditions) {
      log.runs.push({ repeat, ...(await run(cdp, origins, settings)) });
    }
  }
  for (const { fault, ...settings } of agreementOnly ? [] : PLANTED) {
    log.planted.push({ fault, ...(await run(cdp, origins, settings)) });
  }
  log.agreement = await agreement(cdp, origins);
  log.machine.loadavgAfter = loadavg();
  cdp.close();
  child.kill();
  isolated.close();
  open.close();
  await writeFile(out, `${JSON.stringify(log)}\n`);
  console.log(`wrote ${out}`);
};

await main();
