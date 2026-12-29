import { readFileSync } from "node:fs";

const paths = process.argv.slice(2);
const machineText = (path) => {
  try {
    return readFileSync(path.replace(/\.json$/, "-machine.txt"), "utf8");
  } catch {
    return "";
  }
};
const lscpu = (text, field) =>
  text.match(new RegExp(`^${field}:\\s+(.+)$`, "m"))?.[1].trim();
const logs = paths.map((path) => ({
  name: path.split("/").slice(-2).join("/").replace(".json", ""),
  lscpu: machineText(path),
  ...JSON.parse(readFileSync(path, "utf8")),
}));

const quantile = (values, share) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)];
};
const median = (values) => quantile(values, 0.5);
const ms = (value) =>
  value === undefined || Number.isNaN(value)
    ? "—"
    : value < 10
      ? value.toFixed(1)
      : value.toFixed(0);
const mb = (bytes) => (bytes / 1e6).toFixed(2);
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) =>
  [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const range = (values) =>
  `${ms(Math.min(...values))}–${ms(Math.max(...values))}`;
const pair = (runs, name) =>
  `${ms(stage(runs, name, 0.5))} / ${ms(stage(runs, name, 0.95))}`;
const warmRows = (runs) => runs.flatMap((run) => run.warm.rows);
const stage = (runs, name, share) =>
  quantile(
    warmRows(runs).map((r) => r[name]),
    share,
  );
const cores = (log) => {
  const sockets = Number(lscpu(log.lscpu, "Socket\\(s\\)") ?? 1);
  const perSocket = lscpu(log.lscpu, "Core\\(s\\) per socket");
  const threads = lscpu(log.lscpu, "Thread\\(s\\) per core");
  return perSocket && threads
    ? `${Number(perSocket) * sockets} cores, ${threads} threads each`
    : `${log.machine.cores} logical`;
};
const groupBy = (runs, key) => {
  const found = new Map();
  for (const run of runs) {
    const name = key(run.settings);
    found.set(name, [...(found.get(name) ?? []), run]);
  }
  return found;
};
const iou = (p, q) => {
  const x = Math.max(p[0], q[0]);
  const y = Math.max(p[1], q[1]);
  const w = Math.min(p[0] + p[2], q[0] + q[2]) - x;
  const h = Math.min(p[1] + p[3], q[1] + q[3]) - y;
  const inter = w > 0 && h > 0 ? w * h : 0;
  return inter / (p[2] * p[3] + q[2] * q[3] - inter);
};
const whole = (found, expected) => {
  if (found.length !== expected.length) {
    return false;
  }
  const free = new Set(found.keys());
  return expected.every((box) => {
    const match = [...free].find((index) => iou(box, found[index]) >= 0.5);
    if (match === undefined) {
      return false;
    }
    free.delete(match);
    return true;
  });
};
const agreementCells = (items) => {
  let met = 0;
  let expected = 0;
  let matched = 0;
  let found = 0;
  let pictures = 0;
  for (const item of items) {
    expected += item.expected.length;
    found += item.found.length;
    met += item.expected.filter((box) =>
      item.found.some((other) => iou(box, other) >= 0.5),
    ).length;
    matched += item.found.filter((box) =>
      item.expected.some((other) => iou(box, other) >= 0.5),
    ).length;
    pictures += whole(item.found, item.expected) ? 1 : 0;
  }
  return [
    `${met} of ${expected}`,
    `${matched} of ${found}`,
    `${pictures} of ${items.length}`,
  ];
};
const sizesSection = (sizes, tiers) => {
  const sum = (groups, field) =>
    sizes
      .filter((entry) => groups.includes(entry.group))
      .reduce((total, entry) => total + entry[field], 0);
  return [
    "\n### Sizes a visitor fetches\n",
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
    `\n${tiers
      .map(
        ([name, groups, files]) =>
          `${name}: ${mb(
            sum(groups, "raw") +
              sizes
                .filter((entry) => files.includes(entry.file))
                .reduce((total, entry) => total + entry.raw, 0),
          )} MB raw, ${mb(
            sum(groups, "brotli") +
              sizes
                .filter((entry) => files.includes(entry.file))
                .reduce((total, entry) => total + entry.brotli, 0),
          )} MB Brotli.`,
      )
      .join(
        " ",
      )} Largest single file: ${mb(Math.max(...sizes.map((entry) => entry.raw)))} MB raw, against 26.21 MB (25 MiB).`,
  ];
};
const header = (title, note) => [
  `# ${title}\n`,
  `Made from the raw logs by \`node spikes/s1/tables.mjs ${paths.join(" ")}\`. Times are in milliseconds unless a column says otherwise; a p95 is the nearest rank, the 190th of 200 sorted frames. ${note} The answer and what the tables cannot say are in [s1.md](s1.md).\n`,
];
const machines = (indexOf) => [
  "### Machines\n",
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
      cores(log),
      log.machine.browser,
      `${log.machine.loadavgBefore[0].toFixed(2)}, ${log.machine.loadavgAfter[0].toFixed(2)}`,
      median(indexOf(log)),
    ]),
  ),
];
const loadCells = (runs, name = "pipeline") => {
  const loads = runs.map((run) => run.load.runtimeMs + run.load.sessionsMs);
  const firsts = runs.map((run) => run.load.first[name]);
  return `${ms(median(loads))} (${ms(Math.max(...loads))}) / ${ms(median(firsts))} (${ms(Math.max(...firsts))})`;
};

const firstMeasurement = () => {
  const key = ({ where, threads, throttle, webgpu }) =>
    `${webgpu ? "webgpu" : where} · ${threads} thread${threads > 1 ? "s" : ""} · ${throttle}×`;
  const groups = (log) => groupBy(log.runs, key);
  const baseline = (log, where, threads) =>
    log.runs.filter(
      (run) =>
        run.settings.where === where &&
        run.settings.threads === threads &&
        run.settings.throttle === 1 &&
        !run.settings.webgpu,
    );
  const out = [
    ...header(
      "Spike S1: the first measurement's tables, with a detector in the loop",
      "In this measurement YOLOX-Nano ran inside every timed iteration, just before each timed frame, and in two of the four timed frames the locator found the photograph, not its parts.",
    ),
    ...machines((log) =>
      log.runs
        .filter((run) => run.settings.throttle === 1)
        .map((run) => run.load.benchmarkIndex),
    ),
    ...sizesSection(logs[0].sizes, [
      ["Tier B (wasm runtime and both models)", ["runtime, wasm", "model"], []],
      [
        "Tier A (JSPI runtime and both models)",
        ["runtime, WebGPU (JSPI)", "model"],
        [],
      ],
    ]),
  ];
  for (const log of logs) {
    out.push(`\n### Times on runner ${log.name}, ms\n`);
    const lines = [];
    for (const [name, runs] of groups(log)) {
      const repeatP95 = runs.map((run) =>
        quantile(
          run.warm.rows.map((r) => r.pipeline),
          0.95,
        ),
      );
      lines.push([
        name,
        loadCells(runs),
        pair(runs, "locator"),
        pair(runs, "verifier"),
        pair(runs, "pipeline"),
        range(repeatP95),
        pair(runs, "yolox"),
        median(runs.map((run) => run.load.benchmarkIndex)),
      ]);
    }
    out.push(
      table(
        [
          "Where · threads · throttle",
          "Load, first frame: median (max) of 5",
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
    const found = groupBy(
      log.exits,
      ({ threads, throttle, locatorWidth, crops }) => {
        const count = crops ?? 2;
        return `${threads} thread${threads > 1 ? "s" : ""} · ${throttle}× · locator ${locatorWidth ?? 416} px · ${count} crop${count > 1 ? "s" : ""}`;
      },
    );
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
          pair(runs, "locator"),
          pair(runs, "verifier"),
          pair(runs, "pipeline"),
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
  out.push(
    "\n### The classical locator against the manifest's boxes, on bare photographs: agreement, not accuracy\n",
  );
  out.push(
    table(
      [
        "Category",
        "Pictures",
        "Manifest boxes met by a found box (IoU ≥ 0.5)",
        "Found boxes that meet a manifest box",
        "Pictures with every part found",
      ],
      Object.entries(logs[0].agreement).map(([category, items]) => [
        category,
        items.length,
        ...agreementCells(items),
      ]),
    ),
  );
  return out;
};

const settlingRun = () => {
  const BAR = { 4: 120, 1: 50 };
  const threadsName = (threads) =>
    threads === 0
      ? "the runtime's count"
      : `${threads} thread${threads > 1 ? "s" : ""}`;
  const key = (settings) => {
    const crops = settings.crops ?? 2;
    const what = settings.yolox
      ? "YOLOX-Nano alone"
      : `locator ${settings.locatorWidth ?? 416} px · ${crops} crop${crops > 1 ? "s" : ""}`;
    return `${settings.throttle}× · ${threadsName(settings.threads)} · ${what}${settings.noSpinning ? " · spinning off" : ""} · ${settings.where === "main" ? "main thread" : "worker"}`;
  };
  const baseKernel = (log) =>
    median(
      log.runs
        .filter((run) => run.settings.throttle === 1)
        .map((run) => run.mainKernel),
    );
  const refusals = (log, run) => {
    const reasons = [];
    const step = Math.max(run.load.clockStep, run.warm.clockStep);
    if (step > 0.1) {
      reasons.push(`clock step ${step.toFixed(3)} ms`);
    }
    const throttle = run.settings.throttle;
    const ratio = run.warm.kernel / baseKernel(log);
    if (ratio < 0.75 * throttle || ratio > 1.25 * throttle) {
      reasons.push(`kernel ${ratio.toFixed(2)}× at ${throttle}×`);
    }
    if (run.warm.page.some((seen) => seen.visibility !== "visible")) {
      reasons.push("page not visible");
    }
    if (!run.load.isolated) {
      reasons.push("not cross-origin isolated");
    }
    if (
      run.settings.threads > 0 &&
      run.load.threadsSet !== run.settings.threads
    ) {
      reasons.push(
        `${run.load.threadsSet} thread${run.load.threadsSet > 1 ? "s" : ""} set of ${run.settings.threads} asked`,
      );
    }
    return reasons;
  };
  const accepted = (log, runs) =>
    runs.filter((run) => refusals(log, run).length === 0);
  const counted = (runs) =>
    runs.map((run) => ({
      ...run,
      warm: { ...run.warm, rows: run.warm.rows.filter((r) => r.found) },
    }));
  const bar = (log) =>
    groupBy(
      log.runs.filter((run) => run.settings.group === "bar"),
      key,
    );
  const also = (log) =>
    groupBy(
      log.runs.filter((run) => run.settings.group === "also"),
      key,
    );
  const verdict = (log, runs) => {
    const kept = accepted(log, runs);
    const frames = counted(kept);
    const found = warmRows(frames).length;
    const p95 = stage(frames, "pipeline", 0.95);
    const repeats = frames.map((run) =>
      quantile(
        run.warm.rows.map((r) => r.pipeline),
        0.95,
      ),
    );
    const limit = BAR[runs[0].settings.throttle];
    return {
      p95,
      worstRepeat: Math.max(...repeats),
      found,
      kept: kept.length,
      pass:
        kept.length === 5 &&
        found === 200 &&
        p95 <= limit &&
        repeats.every((value) => value <= limit),
    };
  };
  const out = [
    ...header(
      "Spike S1: the settling run's tables",
      "Only accepted runs and frames whose parts were found count, by the rule in s1.md.",
    ),
    ...machines((log) =>
      log.runs
        .filter((run) => run.settings.throttle === 1)
        .map((run) => run.load.benchmarkIndex),
    ),
    ...sizesSection(logs[0].sizes, [
      [
        "Tier B (wasm runtime and the backbone)",
        ["runtime, wasm"],
        ["backbone.onnx"],
      ],
      [
        "Tier A (JSPI runtime and the backbone)",
        ["runtime, WebGPU (JSPI)"],
        ["backbone.onnx"],
      ],
      ["Tier B with YOLOX-Nano as well", ["runtime, wasm", "model"], []],
    ]),
  ];
  const conditions = [...bar(logs[0]).keys()];
  out.push(
    "\n### The rule, row by row: p95 of 200 frames on each runner, ms\n",
  );
  out.push(
    table(
      [
        "Condition",
        ...logs.map((log) => log.name),
        "Worst repeat's p95",
        "Fewest frames found",
        "Runs refused",
        "Bar",
        "Verdict",
      ],
      conditions.map((name) => {
        const verdicts = logs.map((log) => verdict(log, bar(log).get(name)));
        const limit = BAR[bar(logs[0]).get(name)[0].settings.throttle];
        return [
          name,
          ...verdicts.map((entry) => ms(entry.p95)),
          ms(Math.max(...verdicts.map((entry) => entry.worstRepeat))),
          `${Math.min(...verdicts.map((entry) => entry.found))} of 200`,
          verdicts.reduce((total, entry) => total + 5 - entry.kept, 0),
          `≤ ${limit}`,
          verdicts.every((entry) => entry.pass)
            ? "passes on 8 of 8"
            : `fails: passes on ${verdicts.filter((entry) => entry.pass).length} of ${verdicts.length}`,
        ];
      }),
    ),
  );
  out.push("\n### Runs refused\n");
  const refused = logs.flatMap((log) =>
    log.runs
      .map((run) => [run, refusals(log, run)])
      .filter(([, reasons]) => reasons.length)
      .map(([run, reasons]) => [
        log.name,
        key(run.settings),
        run.repeat,
        reasons.join("; "),
      ]),
  );
  out.push(
    refused.length
      ? table(["Runner", "Condition", "Repeat", "Why"], refused)
      : "None: every run had a clock step of 0.1 ms or less, a kernel within 0.75 to 1.25 times its throttle, a visible and cross-origin isolated page, and the threads it asked for.",
  );
  for (const log of logs) {
    out.push(`\n### Times on runner ${log.name}, ms\n`);
    const lines = [];
    for (const [name, runs] of [...bar(log), ...also(log)]) {
      const yolox = runs[0].settings.yolox;
      const kept = yolox ? accepted(log, runs) : counted(accepted(log, runs));
      const repeatP95 = kept.map((run) =>
        quantile(
          run.warm.rows.map((r) => (run.settings.yolox ? r.yolox : r.pipeline)),
          0.95,
        ),
      );
      lines.push([
        name,
        `${new Set(runs.map((run) => run.load.threadsSet)).size === 1 ? runs[0].load.threadsSet : runs.map((run) => run.load.threadsSet).join(",")}`,
        loadCells(runs, yolox ? "yolox" : "pipeline"),
        yolox ? "—" : pair(kept, "locator"),
        yolox ? "—" : pair(kept, "verifier"),
        yolox ? pair(kept, "yolox") : pair(kept, "pipeline"),
        repeatP95.length ? range(repeatP95) : "—",
        yolox ? "—" : `${warmRows(kept).length} of ${warmRows(runs).length}`,
        median(runs.map((run) => run.load.benchmarkIndex)),
      ]);
    }
    out.push(
      table(
        [
          "Condition",
          "Threads set",
          "Load, first frame: median (max) of 5",
          "Locator p50 / p95",
          "Crops p50 / p95",
          "Locator + crops, or YOLOX-Nano, p50 / p95",
          "Its p95 over the repeats",
          "Frames found",
          "Index",
        ],
        lines,
      ),
    );
  }
  out.push("\n### Does the throttle reach the code?\n");
  out.push(
    table(
      [
        "Runner",
        "Main thread's kernel at 1×, median ms",
        "Kernel where the code ran at 4×, slower by",
        "Kernel in the worker at 1×, slower by",
        "Throttle on the worker",
      ],
      logs.map((log) => {
        const base = baseKernel(log);
        const ratios = (throttle, where) =>
          log.runs
            .filter(
              (run) =>
                run.settings.throttle === throttle &&
                run.settings.where === where,
            )
            .map((run) => run.warm.kernel / base);
        const worker = log.runs.find((run) => run.worker)?.worker.applied;
        return [
          log.name,
          ms(base),
          `${Math.min(...ratios(4, "main")).toFixed(2)}–${Math.max(...ratios(4, "main")).toFixed(2)}`,
          `${Math.min(...ratios(1, "worker")).toFixed(2)}–${Math.max(...ratios(1, "worker")).toFixed(2)}`,
          worker ?? "no worker",
        ];
      }),
    ),
  );
  out.push("\n### The second clock\n");
  out.push(
    "The driver times each batch of 40 warm frames from Node. Its window also holds the 20 ms check of the clock's step and the fixed kernel, which the page runs after the frames, so both are taken off before the two clocks are compared.\n",
  );
  out.push(
    table(
      [
        "Runner",
        "Stages summed inside the page over the driver's clock less the clock check and the kernel, every run: lowest–highest",
        "The same with nothing taken off",
        "Clock's smallest step, largest of all runs, ms",
      ],
      logs.map((log) => {
        const inside = (run) =>
          run.warm.rows.reduce(
            (total, r) => total + r.locator + r.verifier + r.yolox,
            0,
          );
        const net = log.runs.map(
          (run) => inside(run) / (run.nodeWallMs - 20 - run.warm.kernel),
        );
        const raw = log.runs.map((run) => inside(run) / run.nodeWallMs);
        return [
          log.name,
          `${Math.min(...net).toFixed(3)}–${Math.max(...net).toFixed(3)}`,
          `${Math.min(...raw).toFixed(2)}–${Math.max(...raw).toFixed(2)}`,
          Math.max(
            ...log.runs.map((run) =>
              Math.max(run.load.clockStep, run.warm.clockStep),
            ),
          ).toFixed(3),
        ];
      }),
    ),
  );
  out.push("\n### Planted faults\n");
  const planted = [];
  for (const log of logs) {
    const base = accepted(
      log,
      bar(log).get(
        key({
          throttle: 1,
          threads: 1,
          locatorWidth: 416,
          crops: 2,
          where: "worker",
        }),
      ),
    );
    for (const fault of log.planted) {
      const reasons = refusals(log, fault);
      const rows = fault.warm.rows;
      const found = rows.filter((r) => r.found).length;
      let seen;
      if (fault.settings.plantSleepMs) {
        seen = `locator p50 rose by ${ms(median(rows.map((r) => r.locator)) - stage(base, "locator", 0.5))} ms`;
      } else if (fault.settings.firstMeasurement) {
        seen = `${found} of ${rows.length} frames found their parts; the other ${rows.length - found} do not count`;
      } else {
        seen = reasons.length ? `refused: ${reasons.join("; ")}` : "not seen";
      }
      planted.push([log.name, fault.fault, seen]);
    }
  }
  out.push(table(["Runner", "Fault", "What the measurement shows"], planted));
  out.push("\n### Spinning off, tried once\n");
  out.push(
    table(
      [
        "Runner",
        "4 threads, locator + 2 crops p50 / p95",
        "4 threads, spinning off, p50 / p95",
        "Locator p50, spinning on / off",
      ],
      logs.map((log) => {
        const on = counted(
          accepted(
            log,
            bar(log).get(
              key({
                throttle: 1,
                threads: 4,
                locatorWidth: 416,
                crops: 2,
                where: "worker",
              }),
            ),
          ),
        );
        const off = counted(
          accepted(
            log,
            also(log).get(
              key({
                throttle: 1,
                threads: 4,
                locatorWidth: 416,
                crops: 2,
                where: "worker",
                noSpinning: true,
              }),
            ),
          ),
        );
        return [
          log.name,
          pair(on, "pipeline"),
          pair(off, "pipeline"),
          `${ms(stage(on, "locator", 0.5))} / ${ms(stage(off, "locator", 0.5))}`,
        ];
      }),
    ),
  );
  out.push("\n### The bar's conditions on every runner, p95 ms\n");
  out.push(
    table(
      ["Condition", ...logs.map((log) => log.name), "Slowest over fastest"],
      conditions.map((name) => {
        const p95 = logs.map((log) =>
          stage(counted(accepted(log, bar(log).get(name))), "pipeline", 0.95),
        );
        const present = p95.filter((value) => value !== undefined);
        const ratio = (Math.max(...present) / Math.min(...present)).toFixed(2);
        return [
          name,
          ...p95.map(ms),
          present.length === p95.length
            ? ratio
            : `${ratio}, over the ${present.length} runners with frames that count`,
        ];
      }),
    ),
  );
  out.push(
    "\n### The classical locator against the manifest's boxes: agreement, not accuracy\n",
  );
  out.push(
    "Bare: the photograph alone, the cloth read from its border. Framed: the photograph set in a 1280 × 720 frame as the timed frames are, the cloth read from the photograph; the width is the frame's.\n",
  );
  out.push(
    table(
      [
        "Category",
        "Locator width",
        "Picture",
        "Manifest boxes met by a found box (IoU ≥ 0.5)",
        "Found boxes that meet a manifest box",
        "Pictures with every part found",
      ],
      logs[0].agreement.map((entry) => [
        entry.category,
        `${entry.width} px`,
        entry.framed ? "framed" : "bare",
        ...agreementCells(entry.items),
      ]),
    ),
  );
  const same = logs.every(
    (log) =>
      JSON.stringify(log.agreement) === JSON.stringify(logs[0].agreement),
  );
  out.push(
    `\nThe agreement is ${same ? "the same" : "not the same"} in every log.`,
  );
  return out;
};

console.log(
  (logs.every((log) => log.version === 2)
    ? settlingRun()
    : firstMeasurement()
  ).join("\n"),
);
