import * as pipeline from "/pipeline.mjs";

const waiting = new Map();
let next = 0;
let worker = null;
let where = "worker";

const answer = ({ data }) => {
  const { resolve, reject } = waiting.get(data.id);
  waiting.delete(data.id);
  if (data.error) {
    reject(new Error(data.error));
  } else {
    resolve(data.result);
  }
};

const ask = (message) =>
  new Promise((resolve, reject) => {
    next += 1;
    waiting.set(next, { resolve, reject });
    worker.postMessage({ ...message, id: next });
  });

const start = (settings) => {
  where = settings.where ?? "worker";
  if (where === "main") {
    return pipeline.load(settings);
  }
  worker = new Worker("/worker.mjs", { type: "module" });
  worker.onmessage = answer;
  return ask({ kind: "load", settings });
};

const mainKernel = () => {
  const start = performance.now();
  let total = 0;
  for (let i = 1; i < 4_000_000; i += 1) {
    total += Math.sqrt(i) % 7;
  }
  return { ms: performance.now() - start, total };
};

window.spike = {
  load: start,
  warm: (count) =>
    where === "main" ? pipeline.warm(count) : ask({ kind: "warm", count }),
  kernel: () =>
    where === "main" ? pipeline.kernel() : ask({ kind: "kernel" }),
  locateAll: (urls) =>
    where === "main" ? pipeline.locateAll(urls) : ask({ kind: "locate", urls }),
  mainKernel,
};
