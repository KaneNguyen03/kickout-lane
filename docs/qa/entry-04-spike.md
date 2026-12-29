# Entry 4: spike S1, browser speed and payload

Plan entry 4 (`docs/plan.md`, section 7), run on 28 and 29 December 2026 (UTC). Everything timed ran on GitHub's runners through `.github/workflows/spike.yml`; the build machine, which ten agents share, timed nothing. [docs/spikes/s1.md](../spikes/s1.md) holds the answer; this log holds the commands and the evidence.

## The closing review of #3 (first commit, `f66b33a`)

Logged in [entry-03-design.md](entry-03-design.md), round 3.

## Round 1: the first measurement, with a detector in the loop

1. `9e008f7` committed the pass bar and the method before any runner had run, so the history shows the bar was not moved after a number was seen.
2. `5bbff61` added the harness. It was first run here in a smoke mode, with no models and on the local headless shell, only to prove the wiring. No figure from that run is used: this machine cannot time anything.
   - The smoke run showed the first finding before any runner did. Chromium refuses CPU throttling on a worker target: "Operation is only supported for pages, not workers".
   - So, as the plan's fallback says, the throttled conditions run the same code on the main thread.
3. Run 1, workflow run 52400093181 at `5bbff61`, on two runners: `measure (a)` 26 min, `measure (b)` 34 min, both green. Processors AMD EPYC 9V74 and 7763.
4. Run 2, workflow run 52406329822 at `a8449df`, on two more runners: 40 min each, both green, two AMD EPYC 7763s. It added the plan's exit steps, after run 1 had failed the bar.
5. `dd44bba` wrote the first answer, 256 px with one crop a frame.

What round 1 got wrong, as the review of `dd44bba` found:

- It called the runners four-core. Their `lscpu` reads 2 cores with 2 threads each.
- YOLOX-Nano ran inside every timed iteration.
- In two of the four timed frames the locator found the whole photograph.
- It said that `workflow_dispatch` reaches only a workflow on the default branch, and so started its runs by a push. Round 2 started its run by `workflow_dispatch` on this branch.

The logs stay in `spikes/s1/logs/first/`, and their tables in `docs/spikes/s1-tables-first.md`, remade with the nearest-rank p95. In round 1 all four runners exported the backbone to SHA-256 `9b6e3933595d48559ed196f4b7108e5c3db561308d6be16da5c7d5454d95f8d6` with `onnxscript` 0.7.2 installed. YOLOX-Nano matched its pin, `c789161ed43c8269fcd4e67c67eeeb4e80c622da2eb296a20bc6007bd18a0b7d`.

## Round 2: the review of `dd44bba`

The review ([#4](https://github.com/KaneNguyen03/kickout-lane/pull/4#pullrequestreview-6538510164)) passed with five conditions, S8 to S12, and six notes, N16 to N21.

| Point                                                                                   | What was done                                                                                                                                      | Commit                                     |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| S8, YOLOX in every timed iteration                                                      | No YOLOX session in the bar's conditions; YOLOX alone in three runs of its own                                                                     | `e46ef74`                                  |
| S11, the photograph found, not its parts                                                | Frames on the photograph's own cloth; the locator reads the cloth from the photograph; a frame counts only if its parts were found                 | `e46ef74`                                  |
| S10, the run that settles it                                                            | The rule written and committed, then eight runners                                                                                                 | `e46ef74`, run 52425019969                 |
| S9, two cores with two threads each                                                     | Said everywhere; 0 threads, the runtime's own count, measured; spinning off tried once                                                             | `e46ef74`, and the docs in the last commit |
| S12, the plan at the entries' places                                                    | Entries 9, 14, 15, 18 and 21 point to the spike's limits; tier C, the budget's phone column and back-pressure say what was measured                | the last commit                            |
| The agreement at 320 and 256 px                                                         | Over the whole pack, bare and framed                                                                                                               | `e46ef74`, run 52425019969                 |
| N16, the p95 one rank high, nothing remakes the tables                                  | Nearest-rank p95; `spikes/s1/tables.test.mjs` remakes both pages in `npm test`                                                                     | the last commit                            |
| N17, first frame and load from repeat 1 only                                            | Median and maximum over all five repeats; a limit for entry 9                                                                                      | the last commit                            |
| N18, `onnxscript`                                                                       | Out of the lock; the export ran without it on eight runners                                                                                        | `e46ef74`                                  |
| N19, no clock step, no visibility, the unapplied throttle guarded only in its own table | Both recorded per run; a run is refused for a step above 0.1 ms, a kernel off its throttle, a hidden or not isolated page, or threads not as asked | `e46ef74`, the tables in the last commit   |
| N20, the SVG door's front step                                                          | A limit for entry 21 in `docs/design/README.md`, and named in rule 6 as left to the reader                                                         | the last commit                            |
| N21, the phone's noise table hides a column                                             | A limit for entries 20 and 22 in `docs/design/README.md`                                                                                           | the last commit                            |

### Before the run, without a clock

- `node spikes/s1/measure.mjs --agreement --chrome <headless shell>` ran the agreement over all 400 pictures here in 246 s. It needs no clock.
  - The bare figure at 416 px was 1,792 of 1,855 capsules, the same as round 1's runners.
  - Every part of the four timed pictures was found at 416, 320 and 256 px, so the first measurement's four pictures stayed.
- A smoke run with no models, 8 warm frames and one repeat proved the wiring and was not used:
  - the planted first-measurement frames found 4 of 8;
  - the coarsened clock showed a 1 ms step;
  - the page was visible.
- `jobs/backbone/pyproject.toml` lost `onnxscript==0.7.2`, and `uv lock --project jobs/backbone` removed `onnxscript` 0.7.2 and `onnx-ir` 1.2.0, which only `onnxscript` needed. Nothing was installed.
- `e46ef74` committed the rule in `docs/spikes/s1.md`, with the harness. It was pushed before the run was started.

### The settling run

`gh workflow run spike.yml --ref KaneNguyen03/kl-04-spike` started workflow run 52425019969 at `e46ef74`. All eight jobs were green, in 6 to 9 minutes each.

- **The runners.** Eight runners, each with 2 cores and 2 threads each and Chrome 158.0.8127.88: three AMD EPYC 7763s, one AMD EPYC 9V45, three Intel Xeon 6975P-Cs and one Intel Xeon Platinum 8573C.
- **The export without `onnxscript`.** It succeeded on all eight. The four AMD runners exported `9b6e3933…`, the same file as round 1's AMD runners with `onnxscript`. The four Intel runners exported `662a261489a97d784d9a69f4aeb661a02a4086c14ecb60fddb61269dde35f465`.
- **YOLOX-Nano** matched its pin on all eight.
- **The logs.** Each artifact was downloaded into its own scratch folder, and its four files were copied by name into `spikes/s1/logs/settling/`.
- **The verdicts.**
  - At 4× on one thread, one crop a frame passes on 8 of 8 at 416, 320 and 256 px; the default with two crops fails, passing on 5 of 8.
  - At 1×, 1 thread, 2 threads and the runtime's own count (2) pass on 8 of 8. Four threads fail by the rule, because all five of runner g's runs were refused.

### The planted slownesses, on all eight runners

| Planted                                                                                          | Seen as                                                                     | Seen on |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ------- |
| The locator sleeps 30 ms (worker, 1 thread, 1×)                                                  | its p50 rose by 30 ms                                                       | 8 of 8  |
| 4× throttle asked, none applied                                                                  | refused: the kernel ran 0.99 to 1.03 times its 1× time                      | 8 of 8  |
| 4 threads asked on a page that is not cross-origin isolated                                      | refused: not isolated, and 1 thread set of 4 asked                          | 8 of 8  |
| Frames built as in the first measurement, the cloth read from the frame's border (the new fault) | 20 of 40 frames found their parts; the 20 of capsules and PCB1 do not count | 8 of 8  |
| A clock coarsened to 1 ms                                                                        | refused: clock step 1.000 ms                                                | 8 of 8  |

The second clock: the stages summed inside the page are 0.985 to 0.999 of the driver's wall clock in Node. That is after taking off the 20 ms clock check and the fixed kernel, which run inside the driver's window after the frames. With nothing taken off it reads 0.89 to 0.99; the shorter frames without YOLOX make that overhead visible.

### The tables are remade from the logs, and a test holds them

`node spikes/s1/tables.mjs <the eight logs>` writes `docs/spikes/s1-tables.md`, and the same script on round 1's four logs writes `docs/spikes/s1-tables-first.md`. `spikes/s1/tables.test.mjs` reads the command from each page's second line, runs it, and compares byte for byte.

| Planted in the test's way                                                   | Result                                                                  |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| One figure in `s1-tables.md` changed, 55 to 54                              | 1 failed, 1 passed                                                      |
| The first measurement's quantile index, ⌊q · n⌋, put back into `tables.mjs` | 2 failed                                                                |
| The review's bend T1, ⌊q · (n − 1)⌋                                         | 2 passed: for 200 and 40 frames it is the same rank as the nearest rank |
| Both restored                                                               | 2 passed                                                                |

Every figure in `docs/spikes/s1.md` and in the plan's new note was then checked against the tables. Seven were corrected before the commit: a worker's kernel range taken from the wrong measurement, a change in the tails credited to YOLOX alone, the crops' "as before", the first frame's upper bound, the visitor's wait mixing two thread settings, the locator's p50 at 416 px, and the refused kernel range.

### The hunt for figures too good

- **The locator got two to three times faster** (p50 at 4× from 38–51 to 13–24 ms). It was not hunted down to one cause, because three things changed at once: no detector before it, a mask of parts instead of two whole photographs, and the cloth's two figures computed once a frame instead of once a pixel. The crops, which changed in none of these ways, stayed where they were (39 to 40 ms p50 for one crop on the 7763s, against 41). `s1.md` says so.
- **Four threads at 1×, 23 to 38 ms on seven runners.** Not used: on runner g all five runs were refused, because the worker's kernel ran 1.32 to 1.35 times the main thread's. The rule was kept as written, so the row fails.
- **YOLOX-Nano alone on runner b, four runs refused** (kernel 5.14 to 5.27 times at 4×, and 1.28 at 1×). These rows are outside the rule, and their figures use only the accepted runs.
- **One crop on the Xeon 8573C, 54 ms p50, against 67 for two.** Checked: it is one crop in every frame of every run (1 thread set, 200 frames found). Reported as it is.
- **WebGPU** was not run in round 2.

## Gates on the final head

Run here on the tree of the last commit, before it was made; nothing timed runs here.

| Command             | Result                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run lint`      | exit 0: ESLint, the comment pass, Prettier, Ruff, the comment twin and the media gate          |
| `npm run typecheck` | exit 0: `tsc -b`, Ruff's `ANN`, mypy strict over 36 files                                      |
| `npm test`          | exit 0: Vitest 6 files, 191 tests, the two remakes of the tables among them; pytest 359 passed |
| `npm run evals`     | exit 0: it says that nothing is measured                                                       |
| `npm run build`     | exit 0                                                                                         |

`npm test` ran three more times on the pushed head; the pull request's "logs" comment holds them.

## Not verified

- How different the Intel export is from the AMD export. The models are not uploaded, so the two files were never compared.
- Why four threads crowd the worker's kernel on the Xeon 8573C and on no other runner.
- Whether one crop a frame keeps the bar when entry 9 adds the head, the quality gate, the tracker and the frame's capture and transfer.
- Anything on a phone, a laptop, a real GPU, Firefox or Safari.
- That spinning can be turned off from a page at all: the try changed nothing, as ONNX Runtime's source predicts, so a device with four real cores remains unmeasured.
