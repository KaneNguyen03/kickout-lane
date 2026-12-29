# Entry 4: spike S1, browser speed and payload

Plan entry 4 (`docs/plan.md`, section 7), run on 28 December 2026 (UTC). Everything timed ran on GitHub's runners through `.github/workflows/spike.yml`; the build machine, which ten agents share, timed nothing. [docs/spikes/s1.md](../spikes/s1.md) holds the answer; this log holds the commands and the evidence.

## The closing review of #3 (first commit, `f66b33a`)

Logged in [entry-03-design.md](entry-03-design.md), round 3.

## The order of the work

1. `9e008f7` committed the pass bar and the method before any runner had run, so the history shows the bar was not moved after a number was seen.
2. `5bbff61` added the harness. It was first run here in a smoke mode, with no models and on the local headless shell, only to prove the wiring. No figure from that run is used: this machine cannot time anything.
   - The smoke run showed the first finding before any runner did. Chromium refuses CPU throttling on a worker target: "Operation is only supported for pages, not workers".
   - So, as the plan's fallback says, the throttled conditions run the same code on the main thread. A worker run at 1× and 4× stays beside them as the proof that a worker is not throttled.
3. Run 1, workflow run 52400093181, on two runners.
4. Run 2, workflow run 52406329822, on two more runners. It added the plan's exit steps, measured after run 1 had failed the bar, as the plan's exit asks.

## The runs

| Run | Workflow run | Head      | Jobs                                                   | Processors                           |
| --- | ------------ | --------- | ------------------------------------------------------ | ------------------------------------ |
| 1   | 52400093181  | `5bbff61` | `measure (a)` 26 min, `measure (b)` 34 min, both green | AMD EPYC 9V74 (a), AMD EPYC 7763 (b) |
| 2   | 52406329822  | `a8449df` | `measure (a)` 40 min, `measure (b)` 40 min, both green | AMD EPYC 7763 (a and b)              |

- Each runner had four cores and Chrome 158.0.8127.88; `lscpu`, `nproc`, the Chrome version and `uptime` are in `spikes/s1/logs/run*/<runner>-machine.txt`.
- The backbone exported to the same file on all four runners, SHA-256 `9b6e3933595d48559ed196f4b7108e5c3db561308d6be16da5c7d5454d95f8d6`. YOLOX-Nano matched its pin, `c789161ed43c8269fcd4e67c67eeeb4e80c622da2eb296a20bc6007bd18a0b7d`, 3,659,407 bytes (`<runner>-models.sha256`).
- Run 1's first YOLOX download was checked by size only; its SHA-256 was read from that run's log and pinned in `spikes/s1/sources.json` before run 2, which checked it. The workflow now refuses a YOLOX file whose SHA-256 differs.
- Each artifact also carried the logs already committed, because the upload took the whole `spikes/s1/logs/` folder. Run 2's files were taken from each artifact by name, and the workflow now uploads only `<runner>.json` and `<runner>-*`.
- The runs were started by a push that changed `spikes/s1/run-request.json`, because `workflow_dispatch` reaches only a workflow on the default branch. The last commit removes that trigger and the file, so after the merge the workflow runs by hand only.

## The tables are remade from the logs

```
node spikes/s1/tables.mjs spikes/s1/logs/run1/a.json spikes/s1/logs/run1/b.json spikes/s1/logs/run2/a.json spikes/s1/logs/run2/b.json | diff - docs/spikes/s1-tables.md
```

No output, exit 0: the committed tables are the command's output byte for byte. Every figure in `docs/spikes/s1.md` was then checked against them; eight were corrected before the commit (a p50 read as a p95, a runner left out of a range, bounds rounded the wrong way), and one wrong sentence about what the 3 × 3 opening does.

## The planted slownesses, on all four runners

| Planted                                                     | Seen as                                                                                                        | Seen on |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------- |
| The locator sleeps 30 ms (main thread, 1 thread, 1×)        | its p50 rose by 30 ms                                                                                          | 4 of 4  |
| 4× throttle asked, none applied                             | the kernel ran 0.99 to 1.00 times as long, and the run is marked "throttle not applied"                        | 4 of 4  |
| 4 threads asked on a page that is not cross-origin isolated | `crossOriginIsolated` false, the runtime set 1 thread, crops 1.23 to 1.29 times as slow as with 4 real threads | 4 of 4  |

The same stage was timed a second way: the driver's wall clock in Node over each warm batch, against the stages summed inside the page. They agree within 0 to 2 % in every condition on every runner (`docs/spikes/s1-tables.md`, "The second clock").

## The hunt for figures too good

- **A worker at 4×, 40 to 57 ms.** Too good: the kernel in the worker ran 1.00 to 1.02 times as long, and the DevTools protocol answered "Operation is only supported for pages, not workers". Not used for the bar; the throttled bar reads the main thread.
- **Four threads at 4×, 112 to 157 ms.** Kinder than a slow device: the runtime's thread workers are not throttled, so the crops took 45 to 59 ms against 67 to 92 on one thread. Not used for the bar, which asks for one thread.
- **Two threads beating four at 1× (34 to 35 ms against 54).** Checked: the runtime reported 2 threads set, the page was isolated, and the kernel ran 1.00 times as long, so the run was what it said. Four threads slow the JavaScript locator on a four-core runner.
- **Run 1's runner a, the only one to meet the 1× bar at 416 px (43 ms).** Its processor was different (AMD EPYC 9V74, benchmark index 147,797 against 126,055 to 129,149). Reported, not taken as the answer.
- **The locator at 256 px with a p95 above that at 320 px (54 against 51 ms on runner a).** Its p50 falls (29 to 20 ms); the tail is not the locator's pixel count. The bar reads the sum, which is the same at both widths.
- **WebGPU.** An adapter was offered, but two crops took 675 to 921 ms and YOLOX-Nano 3.7 to 4.8 s, the times of a software adapter. Reported as not measured.

## Gates on the final head

Run here on the tree of the last commit, before it was made; nothing timed runs here.

| Command             | Result                                                                                |
| ------------------- | ------------------------------------------------------------------------------------- |
| `npm run lint`      | exit 0: ESLint, the comment pass, Prettier, Ruff, the comment twin and the media gate |
| `npm run typecheck` | exit 0: `tsc -b`, Ruff's `ANN`, mypy strict over 36 files                             |
| `npm test`          | exit 0: Vitest 5 files, 189 tests; pytest 359 passed                                  |
| `npm run evals`     | exit 0: it says that nothing is measured                                              |
| `npm run build`     | exit 0                                                                                |

`npm test` ran three more times on the pushed head; the pull request's "logs" comment holds them.

The spike adds no gate to CI. Its own checks are the three planted slownesses, the second clock and the byte-for-byte remaking of the tables, each shown above.

## Not verified

- The last edits to `.github/workflows/spike.yml` (no push trigger, YOLOX's checksum always checked, only the run's own files uploaded) have not run, because `workflow_dispatch` reaches a workflow only on the default branch.
- The exit steps ran on run 2's two runners only.
- At 1× with four threads, the locator at 256 px was measured with two crops, not one. One crop does less of the same work, so it is taken to pass too, unmeasured.
- The locator's agreement at 320 and 256 px.
- Why four threads slow the JavaScript locator, and why the locator's tail is longer in a worker.
- Anything on a phone, a laptop, a real GPU, Firefox or Safari.
