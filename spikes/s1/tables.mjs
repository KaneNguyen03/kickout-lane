import { readFileSync } from "node:fs";

const logs = process.argv.slice(2).map((path) => ({
  name: path.split("/").slice(-2).join("/").replace(".json", ""),
  ...JSON.parse(readFileSync(path, "utf8")),
}));

const quantile = (values, share) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))];
};
const median = (values) => quantile(values, 0.5);
const ms = (value) =>
  value === undefined ? "—" : value < 10 ? value.toFixed(1) : value.toFixed(0);
const mb = (bytes) => (bytes / 1e6).toFixed(2);
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) =>
  [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const key = ({ where, threads, throttle, webgpu }) =>
  `${webgpu ? "webgpu" : where} · ${threads} thread${threads > 1 ? "s" : ""} · ${throttle}×`;

const groups = (log) => {
  const found = new Map();
  for (const run of log.runs) {
    const name = key(run.settings);
    found.set(name, [...(found.get(name) ?? []), run]);
  }
  return found;
};

const warmRows = (runs) => runs.flatMap((run) => run.warm.rows);
const stage = (runs, name, share) =>
  quantile(
    warmRows(runs).map((r) => r[name]),
    share,
  );
const baseline = (log, where, threads) =>
  log.runs.filter(
    (run) =>
      run.settings.where === where &&
      run.settings.threads === threads &&
      run.settings.throttle === 1 &&
      !run.settings.webgpu,
  );

const out = [
  "# Spike S1: the tables\n",
  `Made from the raw logs by \`node spikes/s1/tables.mjs ${process.argv.slice(2).join(" ")}\`. Times are in milliseconds unless a column says otherwise. The answer and what the tables cannot say are in [s1.md](s1.md).\n`,
];

out.push("### Machines\n");
out.push(
  table(
    [
      "Runner",
      "Processor",
      "Cores",
      "Browser",
      "Load before, after",
      "Benchmark index, median",
    ],
    logs.map((log) => [
      log.name,
      log.machine.cpu,
      log.machine.cores,
      log.machine.browser,
      `${log.machine.loadavgBefore[0].toFixed(2)}, ${log.machine.loadavgAfter[0].toFixed(2)}`,
      median(
        log.runs
          .filter((run) => run.settings.throttle === 1)
          .map((run) => run.load.benchmarkIndex),
      ),
    ]),
  ),
);

const sizes = logs[0].sizes;
const sum = (group, field) =>
  sizes
    .filter((entry) => entry.group === group || entry.group === "model")
    .reduce((total, entry) => total + entry[field], 0);
out.push("\n### Sizes a visitor fetches\n");
out.push(
  table(
    ["File", "Group", "Raw MB", "gzip MB", "Brotli MB"],
    sizes.map((entry) => [
      entry.file,
      entry.group,
      mb(entry.raw),
      mb(entry.gzip),
      mb(entry.brotli),
    ]),
  ),
);
out.push(
  `\nTier B (wasm runtime and both models): ${mb(sum("runtime, wasm", "raw"))} MB raw, ${mb(sum("runtime, wasm", "brotli"))} MB Brotli. ` +
    `Tier A (JSPI runtime and both models): ${mb(sum("runtime, WebGPU (JSPI)", "raw"))} MB raw, ${mb(sum("runtime, WebGPU (JSPI)", "brotli"))} MB Brotli. ` +
    `Largest single file: ${mb(Math.max(...sizes.map((entry) => entry.raw)))} MB raw, against 26.21 MB (25 MiB).`,
);

for (const log of logs) {
  out.push(`\n### Times on runner ${log.name}, ms\n`);
  const lines = [];
  for (const [name, runs] of groups(log)) {
    const first = runs[0].load;
    const repeatP95 = runs.map((run) =>
      quantile(
        run.warm.rows.map((r) => r.pipeline),
        0.95,
      ),
    );
    lines.push([
      name,
      `${ms(first.runtimeMs + first.sessionsMs)} / ${ms(first.first.pipeline)}`,
      `${ms(stage(runs, "locator", 0.5))} / ${ms(stage(runs, "locator", 0.95))}`,
      `${ms(stage(runs, "verifier", 0.5))} / ${ms(stage(runs, "verifier", 0.95))}`,
      `${ms(stage(runs, "pipeline", 0.5))} / ${ms(stage(runs, "pipeline", 0.95))}`,
      `${ms(Math.min(...repeatP95))}–${ms(Math.max(...repeatP95))}`,
      `${ms(stage(runs, "yolox", 0.5))} / ${ms(stage(runs, "yolox", 0.95))}`,
      median(runs.map((run) => run.load.benchmarkIndex)),
    ]);
  }
  out.push(
    table(
      [
        "Where · threads · throttle",
        "Load, first frame",
        "Locator p50 / p95",
        "2 crops p50 / p95",
        "Locator + 2 crops p50 / p95",
        "Its p95 over 5 repeats",
        "YOLOX-Nano p50 / p95",
        "Index",
      ],
      lines,
    ),
  );
}

for (const log of logs.filter((entry) => entry.exits?.length)) {
  out.push(`\n### The plan's exit steps on runner ${log.name}, ms\n`);
  const found = new Map();
  for (const run of log.exits) {
    const { threads, throttle, locatorWidth, crops } = run.settings;
    const name = `${threads} thread${threads > 1 ? "s" : ""} · ${throttle}× · locator ${locatorWidth ?? 416} px · ${crops ?? 2} crop${(crops ?? 2) > 1 ? "s" : ""}`;
    found.set(name, [...(found.get(name) ?? []), run]);
  }
  out.push(
    table(
      [
        "Condition",
        "Locator p50 / p95",
        "Crops p50 / p95",
        "Locator + crops p50 / p95",
      ],
      [...found].map(([name, runs]) => [
        name,
        `${ms(stage(runs, "locator", 0.5))} / ${ms(stage(runs, "locator", 0.95))}`,
        `${ms(stage(runs, "verifier", 0.5))} / ${ms(stage(runs, "verifier", 0.95))}`,
        `${ms(stage(runs, "pipeline", 0.5))} / ${ms(stage(runs, "pipeline", 0.95))}`,
      ]),
    ),
  );
}

out.push("\n### Does the throttle reach the code?\n");
const proof = [];
for (const log of logs) {
  for (const where of ["worker", "main"]) {
    const base = baseline(log, where, 1);
    if (base.length === 0) {
      continue;
    }
    const baseKernel = median(base.map((run) => run.warm.kernel));
    const baseMain = median(base.map((run) => run.mainKernel));
    for (const throttle of [4, 6]) {
      const runs = log.runs.filter(
        (run) =>
          run.settings.where === where &&
          run.settings.threads === 1 &&
          run.settings.throttle === throttle,
      );
      if (runs.length === 0) {
        continue;
      }
      proof.push([
        log.name,
        where,
        `${throttle}×`,
        (median(runs.map((run) => run.warm.kernel)) / baseKernel).toFixed(2),
        (median(runs.map((run) => run.mainKernel)) / baseMain).toFixed(2),
        runs[0].worker?.applied ?? "no worker",
      ]);
    }
  }
}
out.push(
  table(
    [
      "Runner",
      "Code ran in",
      "Throttle",
      "Kernel where the code ran, slower by",
      "Main thread's kernel, slower by",
      "Throttle on the worker",
    ],
    proof,
  ),
);

out.push("\n### The second clock\n");
out.push(
  table(
    [
      "Runner",
      "Condition",
      "Stages summed inside the page, ms a frame",
      "Driver's wall clock, ms a frame",
      "Ratio",
    ],
    logs.flatMap((log) =>
      [...groups(log)].map(([name, runs]) => {
        const inside = median(
          runs.map(
            (run) =>
              run.warm.rows.reduce(
                (total, r) => total + r.locator + r.verifier + r.yolox,
                0,
              ) / run.warm.rows.length,
          ),
        );
        const outside = median(
          runs.map((run) => run.nodeWallMs / run.warm.rows.length),
        );
        return [
          log.name,
          name,
          ms(inside),
          ms(outside),
          (outside / inside).toFixed(2),
        ];
      }),
    ),
  ),
);

out.push("\n### Planted faults\n");
const planted = [];
for (const log of logs) {
  const base = baseline(log, "main", 1);
  const baseLocator = stage(base, "locator", 0.5);
  const baseKernel = median(base.map((run) => run.warm.kernel));
  const four = log.runs.filter(
    (run) =>
      run.settings.where === "main" &&
      run.settings.threads === 4 &&
      run.settings.throttle === 1,
  );
  for (const fault of log.planted) {
    const rows = fault.warm.rows;
    let seen;
    if (fault.settings.plantSleepMs) {
      const delta = median(rows.map((r) => r.locator)) - baseLocator;
      seen = `locator p50 rose by ${ms(delta)} ms`;
    } else if (fault.settings.applyThrottle === false) {
      const ratio = fault.warm.kernel / baseKernel;
      seen = `kernel slower by ${ratio.toFixed(2)}, so the run is marked "throttle not applied"`;
    } else {
      const effective = fault.load.isolated ? fault.settings.threads : 1;
      const ratio =
        median(rows.map((r) => r.verifier)) / stage(four, "verifier", 0.5);
      seen = `isolated ${fault.load.isolated}; runtime told ${fault.load.threadsSet} threads, effective ${effective}; crops ${ratio.toFixed(2)}× as slow as with 4 real threads`;
    }
    planted.push([log.name, fault.fault, seen]);
  }
}
out.push(table(["Runner", "Fault", "What the measurement shows"], planted));

out.push("\n### Every runner, locator + 2 crops p95, ms\n");
if (logs.length > 1) {
  const all = logs.map(groups);
  out.push(
    table(
      ["Condition", ...logs.map((log) => log.name), "Slowest over fastest"],
      [...all[0].keys()]
        .filter((name) => all.every((found) => found.has(name)))
        .map((name) => {
          const p95 = all.map((found) =>
            stage(found.get(name), "pipeline", 0.95),
          );
          return [
            name,
            ...p95.map(ms),
            (Math.max(...p95) / Math.min(...p95)).toFixed(2),
          ];
        }),
    ),
  );
}

const iou = (p, q) => {
  const x = Math.max(p[0], q[0]);
  const y = Math.max(p[1], q[1]);
  const w = Math.min(p[0] + p[2], q[0] + q[2]) - x;
  const h = Math.min(p[1] + p[3], q[1] + q[3]) - y;
  const inter = w > 0 && h > 0 ? w * h : 0;
  return inter / (p[2] * p[3] + q[2] * q[3] - inter);
};
out.push(
  "\n### The classical locator against the manifest's boxes: agreement, not accuracy\n",
);
out.push(
  table(
    [
      "Category",
      "Pictures",
      "Manifest boxes met by a found box (IoU ≥ 0.5)",
      "Found boxes that meet a manifest box",
    ],
    Object.entries(logs[0].agreement).map(([category, items]) => {
      let met = 0;
      let expected = 0;
      let matched = 0;
      let found = 0;
      for (const item of items) {
        expected += item.expected.length;
        found += item.found.length;
        met += item.expected.filter((box) =>
          item.found.some((other) => iou(box, other) >= 0.5),
        ).length;
        matched += item.found.filter((box) =>
          item.expected.some((other) => iou(box, other) >= 0.5),
        ).length;
      }
      return [
        category,
        items.length,
        `${met} of ${expected}`,
        `${matched} of ${found}`,
      ];
    }),
  ),
);

console.log(out.join("\n"));
