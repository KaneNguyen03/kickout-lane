# Entry 2: the dataset builder

Plan entry 2 (`docs/plan.md`, section 7): the fetch of the VisA archive by a pinned hash, what is in it, part and defect boxes, the split, near duplicates, the overlay check, the test pack, `npm run dataset`, and four limits of entry 1. Run on 28 December 2026 (UTC) with Node 26.13.1, npm 11.20.0, uv 0.13.13 and CPython 3.12.16 on Linux (aarch64), each command under `nice -n 10` and `timeout`, on a shared machine whose load stood between 3 and 57 during the run. Heavy work ran on GitHub's x86 runners through `.github/workflows/dataset.yml`. [docs/data.md](../data.md) describes the dataset; this log holds the evidence. The CI run and the package list are in the pull request's "logs" comment.

## Dependencies

Kane allowed, on 28 December 2026, NumPy, OpenCV (`opencv-python-headless`), ONNX Runtime and PyTorch for the CPU with timm and ONNX, and what they pull in. This entry takes:

| Where                                 | Package                 | Version    | Licence                                                                                             |
| ------------------------------------- | ----------------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| `jobs/pyproject.toml`, installed here | numpy                   | 2.5.5      | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0                                                  |
| `jobs/pyproject.toml`, installed here | opencv-python-headless  | 5.1.0.95   | Apache-2.0                                                                                          |
| `jobs/backbone/`, GitHub runners only | torch (CPU wheel)       | 2.14.1+cpu | Apache-2.0 AND Apache-2.0 WITH LLVM-exception AND BSD-2-Clause AND BSD-3-Clause AND BSL-1.0 AND MIT |
| `jobs/backbone/`, GitHub runners only | torchvision (CPU wheel) | 0.29.1+cpu | BSD                                                                                                 |
| `jobs/backbone/`, GitHub runners only | timm                    | 1.0.32     | Apache-2.0                                                                                          |
| `jobs/backbone/`, GitHub runners only | safetensors             | 0.8.0      | Apache-2.0                                                                                          |

`opencv-python-headless` pulls in only NumPy. The backbone lock `jobs/backbone/uv.lock` was made on an x86 runner (dataset workflow, task `lock`) and holds 31 packages besides the project; through timm and torch it also pulls in, all listed in the "logs" comment with their licences: anyio, click, colorama, filelock, fsspec, h11, hf-xet, httpcore2, httpx2, httpx2-jsfetch, huggingface-hub, idna, jinja2, markupsafe, mpmath, networkx, packaging, pillow, pyyaml, setuptools, sympy, tqdm, truststore and typing-extensions. torch 2.14.1 rather than the newest 2.16.0, because torchvision 0.29.1 is the newest torchvision with a CPU wheel on PyTorch's index, and it asks for torch 2.14. ONNX Runtime and ONNX are not needed before entry 14 and are not added. No npm package is added. PyTorch is never installed on this machine: the root uv workspace excludes `jobs/backbone/`.

The backbone's weights are fetched on the runner by address, revision `76b303e` of `timm/mobilenetv3_small_100.lamb_in1k`, and checked against SHA-256 `46d2c063…f697` before use; the model card says apache-2.0.

## The gates, green

| Command                          | Exit    | Result                                                                                                               |
| -------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                   | 0       | both ESLint passes, Prettier, Ruff check and format, the twin and the media gate pass; `36 files already formatted`  |
| `npm run typecheck`              | 0       | `tsc -b`; `ruff check --select ANN`; mypy `Success: no issues found in 26 source files`                              |
| `npm test`, three times in a row | 0, 0, 0 | 105 s, 97 s and 84 s; each ends `Tests 189 passed (189)` (Vitest) and `292 passed` (pytest)                          |
| `npm run evals`                  | 0       | the same four lines, no digit                                                                                        |
| `npm run build`                  | 0       | `dist/index.html 0.32 kB`, `dist/assets/index-….js 218.63 kB`                                                        |
| `npm run dataset`                | 0       | 3,221 s here at a load of 14 to 57, about seven minutes of processor time; `data/manifest.json sha256 e721b9fd…b962` |

## The fetch

- The pin: 1,929,840,640 bytes, the size the plan's HEAD request recorded, and SHA-256 `2eb8690c803ab37de0324772964100169ec8ba1fa3f7e94291c9ca673f40f362`, recorded by `npm run dataset -- fetch --record-pin` on the first complete download (251 s, 3,910 files, 0.75 GB kept). VisA states no checksum to compare with.
- A second download, on a GitHub runner (dataset workflow run 52252672196), unpacked against the pin and passed; the runner's cache then served the later runs, so the archive's host saw three requests in all: two here and one from the runner.
- **A cut archive, for real.** The first download here was cut at about 0.74 GB when the agent's process was restarted. It left `data/extracted/visa.partial/` and no `data/extracted/visa/`; nothing read it. The next run deleted the staging folder, fetched again from the start and promoted only after the size and hash matched.
- Peak disk for this entry: 0.75 GB of pictures, 27 MB of review sheets, 49 MB of pack, all under ignored folders except the pack.

## Attacks

Each has a test, and each test was shown red against a copy of the code with that one defence taken out (a mutant), then green again; the source files were restored by `git checkout` after each.

| Attack                                                           | Test                                                                                                              | Mutant                             | Red       |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------- |
| One picture under two names                                      | `test_joins_one_picture_under_two_names`, `test_keeps_one_picture_under_two_names_in_one_split`                   | same bytes never joined            | 1 failed  |
| Two pictures of one candle from the same moment, in fit and test | `test_flags_two_shots_of_one_moment_and_keeps_them_together_once_confirmed`, and the reviewer's four "same" pairs | a reviewer's "same" ignored        | 2 failed  |
| A mask that is empty                                             | `test_flags_a_mask_that_does_not_fit_its_picture[empty]`                                                          | flag removed                       | 1 failed  |
| A mask that touches no part                                      | `…[off part]`                                                                                                     | flag removed                       | 1 failed  |
| A defect between two parts                                       | `…[between]`                                                                                                      | flag removed                       | 1 failed  |
| A part that touches its neighbour                                | `test_flags_parts_that_touch_their_neighbour`                                                                     | flag never set                     | 1 failed  |
| An anomalous picture in the fit                                  | `test_never_puts_an_anomalous_picture_in_the_fit`                                                                 | anomalous groups may go to the fit | 1 failed  |
| An archive cut half way, then fetched again                      | `test_refuses_an_archive_cut_half_way_and_keeps_the_last_good_copy`, `test_fetches_again_after_a_cut`             | size not compared                  | 1 failed  |
| Another version of the archive                                   | `test_refuses_another_version_of_the_archive`                                                                     | hash not compared                  | 1 failed  |
| A staging folder left after a refusal                            | the refusal tests                                                                                                 | staging not deleted                | 11 failed |
| A link or a device in the archive                                | `test_refuses_a_member_that_escapes_or_links[symlink, hard link, fifo]`                                           | link check removed                 | 1 failed  |
| A path outside the archive                                       | `…[dot-dot, absolute, dot-dot inside]`                                                                            | path check removed                 | 3 failed  |
| A size that lies                                                 | `test_refuses_a_member_whose_size_lies`, `test_refuses_a_member_larger_than_any_picture`                          | size cap removed                   | 1 failed  |
| Specks of one defect counted as many                             | `test_merges_specks_of_one_defect_and_keeps_distant_ones_apart`                                                   | no merge                           | 1 failed  |

Limits, named instead of tested:

- **An anomalous picture without a visible defect.** No mask is empty and every mask's classes match its labels, but whether a mark is visible cannot be tested from the files; 48 overlays set a mask against its picture, and in each the mark was visible at 1,000 pixels, some only just (010).
- **The manifest made on ARM and on x86.** Not a test: the same command ran on both and the two files were compared byte for byte (below). A CI test would need the 1.93 GB archive in CI, which the plan keeps for the nightly job.
- **Two pictures of one candle that the review did not see.** Candle and PCB1 dHash flags were sampled, 20 of about 2,950 each (`docs/data.md`).

## The manifest on two platforms

| Where                       | Run                                                                 | `data/manifest.json` SHA-256                                       |
| --------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| this machine, Linux aarch64 | `npm run dataset`, 28 December 2026                                 | `e721b9fd1ba8c9672dc8a6971475578914bb0fcc38285c3a1ec4c78b472cb962` |
| GitHub runner, Linux x86-64 | dataset workflow run 52262827975, task `manifest`, commit `b21d703` | the same                                                           |
| GitHub runner, Linux x86-64 | dataset workflow run 52271723060, task `manifest`, commit `dfbb9ba` | the same                                                           |

`cmp` of the ARM file against the first x86 file reported no difference. The same three inputs went in: the extracted archive (checked against the pin), `data/duplicates.json` and `1cls.csv`. Pictures are decoded with EXIF orientation ignored; the steps are integer (exact 2 × 2 means, integer grey, OpenCV's morphology and labelling on 8-bit masks) except Otsu's threshold, which NumPy works out in 64-bit floating point and returns as an integer level. The run of the morning, before the verdicts, gave `6b1ad60a…11c5` on ARM; the verdicts changed the four groups and therefore the hash.

## Near duplicates and the review

- The plan's measures as written flag 604,450 of 604,450 candle pairs by dHash and 280,675 by the raw cosine (median 0.968); `docs/data.md` gives every category. Centred on the category's mean, the cosine flags 3 pairs at 0.97 or more and 1 just outside; centred dHash flags 5,909 pairs, 2,954 of them candles and 2,949 PCB1.
- The reviewer was a fresh AI agent with no part in building this, given 50 sheets of two pictures each and none of the numbers, and told to read nothing else and change nothing. It looked at all 50 one at a time and wrote one line each: 4 "same", 46 "different", 0 unsure. Its lines are in `data/duplicates.json`.
- Moved: the 4 "same" pairs, each into one split (two in calibration, two in the fit). No pair spans splits now. Nothing else moved.
- Two backbone runs on two runners gave candle counts at the raw 0.97 limit of 281,328 and 280,675; the second, which the committed file holds, is the one the manifest reads.

## The test pack

- 400 pictures and 200 masks, 49,508,643 bytes, 49.9 MB with `pack.json` and `NOTICE.md`; 50 normal and 50 anomalous per category, the whole test split.
- Made twice: here (ARM) and in dataset workflow run 52271723060 (x86). `pack.json` (`f1e13a17…6343`) and `tools/allowed_media.json` (`ad5870f2…85f1`) are byte for byte the same on both, so every picture's hash is.
- Single-capsule boxes in the pack: median 92 pixels on the short side, 9 of 1,718 under 64.
- The media gate passes with the pack in the tree and refuses it the moment one hash in the allow list changes (above).

## Entry 1's limits

| Limit (entry 1 log)                                       | Closed by                                                                                                                                                                                       | Shown red                                                                                                                                                                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A test that every step of `npm run lint` and of CI stands | `tools/test_pipeline.py`: the lint chain step by step, the other gate scripts, the four jobs and each of their steps, the triggers and rights, no `if:`, no `continue-on-error`, no `\|\| true` | lint without the media gate: `test_lint_runs_every_step_in_order` failed; `types` without `uv sync`: `test_each_job_keeps_every_step[types]` failed; `continue-on-error` on the evals step: `test_no_step_may_fail_quietly` failed                        |
| A gate for media by content with the allow list           | `tools/privacy_gate.py`, from fair-copy's at `56832ca` (below), in `npm run lint`                                                                                                               | a VisA picture copied to `docs/capsule.jpg`: `docs/capsule.jpg: an image that is neither signed off … nor listed …`, exit 1; an MP4 header in `docs/clip.bin`: `a video …`, exit 1; one hash in the allow list changed: that pack picture refused, exit 1 |
| Source files under another letter case                    | `eslint-rules/no-comments.test.ts`, `finds no source file under another letter case of its suffix`                                                                                              | `site/src/probe.JS`: `expected [ 'site/src/probe.JS' ] to deeply equal []`                                                                                                                                                                                |
| A file name that is not UTF-8 is named, not a traceback   | `tools/no_comments.py` and `tools/privacy_gate.py` read git's listing as bytes and name such a file; tests in both                                                                              | `jobs/odd-\xff.py`: the twin prints `jobs/odd-\udcff.py:1:1: This file name is not UTF-8, …` and then reads the file; the gate prints `jobs/odd-\udcff.py: a file name that is not UTF-8, …`; both exit 1 without a traceback                             |

**The media gate against fair-copy's.** Taken from fair-copy `main` at `56832ca`, its newest. Changed: the sources it allows by licence are `VisA` with `CC-BY-4.0` (fair-copy: FATURA and generated); videos are refused, by suffix (`.y4m` and `.mjpeg` included, the files a fake Chrome camera reads) and by first bytes (MP4 and QuickTime with a plausible box size, WebM and Matroska, AVI, YUV4MPEG2), and embedded as base64; camera raw suffixes count as images; a file name that is not UTF-8 is named. Dropped: fair-copy's checks for OCR text and spreadsheets, which guard CORD receipts there and have nothing to guard here. Its tests came with it, with the same changes, plus cases for each video form, two texts that name a video format in prose, and the file name.

## Departures from the plan and the brief

1. **The fetch unpacks into a staging folder while it reads, then compares.** The brief asks both to compare before unpacking and never to keep the whole archive beside the pictures; one read of 1.93 GB cannot do both. Nothing reads the staging folder until the size and hash match, and a refusal deletes it. Holding the order to the letter costs a second full download per fetch.
2. **Near duplicates are measured on values centred per category.** The plan's two measures on whole pictures flag every candle pair (dHash) and half of them (cosine), which would leave no split. Centring keeps the plan's limits and measures and makes the cosine usable (3 flags); dHash still flags thousands of candle and PCB1 pairs.
3. **Not every flagged pair was looked at.** Every cosine flag and every capsule and cashew flag were; of about 2,950 dHash flags each in candles and PCB1, a seeded 20 each. Only pairs a reviewer called "same", and pictures with the same bytes, move; an unreviewed flag stays where the seed put it.
4. **The reviewer was an AI agent**, as was the overlay check's looker; neither was a person. The overlay check was done by the agent that built the boxes.
5. **PCB1 part boxes leave the pins out in about half the pictures** (12 of 25 overlays). A growth step that would bring them in was tried and not kept, because it fixed some boards and not others and would have voided the overlay check. The limit is named in `docs/data.md` for entries 6, 13 and 15.
6. **The test pack is the whole test split**, 400 pictures at up to 1,024 pixels, 49.5 MB, under the brief's 60 MB, not a smaller "compact" pack: it gives the pull-request evaluation every test picture without the archive.
7. **torch 2.14.1, not the newest 2.16.0**, to pair with the newest CPU wheel of torchvision (0.29.1) on PyTorch's index.
8. **The dataset workflow had a `push` trigger** limited to this branch and to a request file while the branch was open, because `workflow_dispatch` runs only workflows on the default branch. The last commit removes the trigger and the file, as fair-copy did; the workflow stays on `workflow_dispatch` only and is not part of CI.
9. **Reading every picture ran here too**, once for the manifest (the brief asked for the manifest made on both platforms) and twice before it while the method settled; the backbone ran only on GitHub.

## Not verified

- Whether a pair of pictures of one physical item hides among the unsampled dHash flags of candles and PCB1.
- Whether the backbone's centred cosine finds repeats as well on other categories; it was tuned on nothing, but read only these four.
- The paper's original pixel size and the scaling VisA applied before release.
- Whether each defect is visible to a camera at the pack's size; the overlays were looked at 1,000 pixels wide.
- Windows and macOS. The manifest and pack were compared on Linux aarch64 and Linux x86-64 only, with one OpenCV and one NumPy build each.
- That the archive at its address stays the same: the pin catches a change, it does not prevent one.

## Round 2: the review of 28 December 2026

The independent review (https://github.com/KaneNguyen03/kickout-lane/pull/2#pullrequestreview-6530123631) failed this entry on three blockers and four points to fix, with notes. Each point was reproduced before it was fixed, and each point with code was shown red, then green. Round 2 supersedes round 1's split, near duplicates, pack and manifest hash above; those lines stay as they were run. Round 1 said "No pair spans splits now". That was wrong: PCB1 normal 0042 and 0043 sat in calibration and in the fit.

### The gates, green

On commit `40e6352`, each command under `nice -n 10`, one after the other; the next commit changes only this log.

| Command                          | Exit    | Result                                                                                        |
| -------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `npm run lint`                   | 0       | 55 s; both ESLint passes, Prettier, Ruff check and format, the twin and the media gate pass   |
| `npm run typecheck`              | 0       | 22 s; `tsc -b`; `ruff check --select ANN`; mypy `Success: no issues found in 30 source files` |
| `npm test`, three times in a row | 0, 0, 0 | 66 s, 48 s and 61 s; each ends `Tests 189 passed (189)` (Vitest) and `319 passed` (pytest)    |
| `npm run evals`                  | 0       | the same four lines, no digit                                                                 |
| `npm run build`                  | 0       | `dist/index.html 0.32 kB`, `dist/assets/index-….js 218.63 kB`                                 |

### Reproduced first

- **B1, the background.** The probe on the seed's old draw gives, on the held-out pictures (100 normal and 100 anomalous per category), AUROC 0.90 for candles, 0.71 for capsules, 0.96 for cashew and 0.94 for PCB1. The board's turn, read on all 1,104 PCB1 pictures: 790 normal boards pins up and 214 pins down, all 214 numbered 610 to 832; 96 anomalous boards pins down and 4 up (082, 083, 084, 086). Both agree with the review.
- **B2, the pack.** The new repository test on the cropped pack: `pcb1/anomaly/065: region [428, 527, 75, 10] keeps 158 of 421 pixels`, `1 failed, 5 passed`.
- **B3, the repeats.** The fine-detail measure (dataset workflow run 52300526367) puts PCB1 normal 0042 and 0043 at 0.987, candle normal 0171 and 0172 at 0.968, capsules normal 459 and 460 at 0.95 and candle normal 0928 and 0929 at 0.908. On the old manifest the new split test says `pcb1/normal/0042 in calibration, pcb1/normal/0043 in fit`.
- **S2.** A member named twice raised `FileExistsError`, and a promotion whose rename failed left no good copy: `2 failed, 18 passed` on the new tests before the fix.
- **S3.** The review's six bends of `.github/workflows/ci.yml`, one at a time, each `12 passed` on the old pipeline test.

### Red, then green

The mutants were made one at a time on the committed code and undone with `git checkout` after each run (`git status` clean after).

| Point      | Test                                                                                          | Red                                                                                   | Green                                                             |
| ---------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| S2, note 1 | `test_refuses_a_member_named_twice`, `test_a_promotion_that_breaks_leaves_the_old_copy_whole` | before the fix: `2 failed, 18 passed`                                                 | `21 passed`                                                       |
| S2         | `test_verified_refuses_a_record_that_differs_from_the_pin`                                    | `verified()` ignoring the hash: `2 failed`; comparing 8 characters: `2 failed`        | `21 passed`                                                       |
| S2         | `jobs/tests/test_inventory.py`, the comparison with the manifest                              | before the code: an import error; the mask not compared: `1 failed, 2 passed`         | `3 passed`                                                        |
| S3         | `tools/test_pipeline.py`, whole blocks                                                        | each of the six bends: `1 failed, 10 passed`                                          | `11 passed`                                                       |
| Note 3     | the `manifest` task's last step, `git diff --exit-code`                                       | run 52302913272, before the new manifest was committed: the step failed               | run 52306647737, with the new manifest committed: the step passed |
| Note 8     | `test_otsu_picks_the_level_that_best_parts_two_classes`                                       | Otsu's level plus 10: `1 failed`                                                      | passed                                                            |
| Note 8     | `test_keeps_the_shrunk_mask_to_0_and_255`                                                     | masks shrunk with `INTER_LINEAR`: `1 failed, 7 passed`                                | `8 passed`                                                        |
| B2         | `test_every_defect_region_of_every_pack_picture_is_whole`                                     | the cropped pack: `1 failed` (above)                                                  | `8 passed`                                                        |
| B2         | `test_the_pack_folder_holds_only_what_pack_json_lists`, `test_packing_again_removes_…`        | 180 pictures of the old draw left on disk: `1 failed`; the removal undone: `1 failed` | `8 passed`                                                        |
| B1         | `test_the_probe_finds_a_planted_difference_in_the_cloth`, `…_finds_nothing_…`                 | the probe's scores set to 0: `1 failed, 5 passed`                                     | `6 passed`                                                        |
| B1         | `test_reads_the_cloth_outside_every_part`                                                     | the parts left in the frame: `1 failed, 5 passed`                                     | `6 passed`                                                        |
| B1         | `test_tells_which_way_the_board_lies`                                                         | the turn reversed: `1 failed, 5 passed`                                               | `6 passed`                                                        |
| B1         | `test_draws_the_closest_unused_normal_…`, `test_partners_are_turned_the_same_way`             | the first free normal taken: `1 failed`; a partner of any turn: `2 failed`            | `10 passed`                                                       |
| B3         | `test_two_shots_of_one_scene_meet_under_another_light`                                        | the blur not subtracted: the same scene at 0.108, `2 failed`                          | `2 passed`, 0.887 against at most −0.018                          |
| B3         | `test_every_pair_read_as_one_scene_sits_in_one_split`                                         | on the old manifest: `pcb1/normal/0042 in calibration, pcb1/normal/0043 in fit`       | passed                                                            |

S1 and S4 are words: the advice to entry 13 no longer names the defect boxes, and the README and `docs/README.md` name the pictures' licence with a link to `data/pack/NOTICE.md`.

### The manifest and the pack on two platforms

| Where                       | Run                                                                                                                                    | `data/manifest.json` SHA-256                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| GitHub runner, Linux x86-64 | dataset workflow run 52302913272, task `manifest`, commit `57ed585`                                                                    | `efed43c5de944ba72688daa3155fdf833ee37ea4dd851d3be7505d3a895af17f` |
| this machine, Linux aarch64 | `npm run dataset`, 28 December 2026: 70 min wall at a load of 12 to 24, 6 min 48 s user and 3 min 19 s system; no `disagreement:` line | the same; `cmp` with the x86 file: identical                       |
| GitHub runner, Linux x86-64 | dataset workflow run 52306647737, task `manifest`, commit `c1d3916`                                                                    | the same, and its diff step passes                                 |

- The pack, made here from that manifest in 84 s: 400 pictures, 600 files, 53,997,003 bytes. `pack.json` and `tools/allowed_media.json` are byte for byte those of run 52302913272 (`cmp`).
- The background probe's figures, `data/background.json`, are those of the same run; the probe reads only the manifest.
- Boxes and flags: the same for all 3,506 pictures as in round 1's manifest, so the 100 overlays were not drawn again.

### What moved

- No anomalous picture moved: the seed and the quotas stay.
- Held-out normal pictures: of the 100 per category that the old draw held out, 12 candle, 21 capsule, 21 cashew and 10 PCB1 are still held out; 88, 79, 79 and 90 went to the fit and as many came from it. Counts per split are unchanged: 50 and 50, and 900, 502, 400 and 904 in the fit.
- The eight groups, each in one split: candle anomalous 015 and 016 in calibration; candle normal 0469 and 0470 in test; candle normal 0129 and 0130, 0171 and 0172, 0928 and 0929, capsules normal 459 and 460, PCB1 normal 0042 and 0043, and 0187 and 0188 in the fit.
- PCB1: 4 of the 100 held-out normal boards lie pins up, as 4 of the 100 anomalous ones do; the old draw had 77.

### The background, before and after

Probe AUROC on the held-out pictures, 100 normal and 100 anomalous per category, every picture scored; `docs/data.md` has every row with its counts.

| Draw                   | Candles | Capsules | Cashew | PCB1 |
| ---------------------- | ------: | -------: | -----: | ---: |
| the seed's old draw    |    0.90 |     0.71 |   0.96 | 0.94 |
| the partner draw       |    0.59 |     0.45 |   0.83 | 0.76 |
| partner draw, shuffled |    0.47 |     0.47 |   0.48 | 0.46 |

All twelve categories, from the streamed archive: https://github.com/KaneNguyen03/kickout-lane/actions/runs/52301979924, 0.67 (macaroni2) to 0.96 (cashew), committed in `data/background-all12.json`.

### Who read the fine-detail pairs

111 pairs from 0.80 up, each with a verdict in `data/duplicates.json`: the review's two blind readings cover 46; entry 2's first blind reader 5 (4 of them also the review's); entry 2's second blind reader, a fresh AI agent given only the 69 sheets, the 64 that nobody had read and 5 already read as controls. Its controls: candle 0928 and 0929 "same", candle 0000 and 0476 and 0308 and 0313 "different", as the review had; capsules 459 and 460 "same", against the first reader's "different"; PCB1 0042 and 0043 "unsure" at the sheet's size. The coordinator ruled 459 and 460 one scene.

### The pipeline test and the sibling repositories (S3)

`blocks()` splits a workflow into its header and one block per job, and each block is compared whole with the text it must be. None of the four sibling repositories on this machine (fair-copy, contact-sheet, countersign-desk, bantam-sql) has a test that reads its workflow. The splitter and the comparison would fit there as they are; the expected texts would not, as they hold this repository's four jobs, its `uv` steps and `UV_LOCKED`. Two of the siblings run no `uv`, and three have three jobs.

### Limits named for later entries

Notes 2, 4, 5 and 7 are in `docs/data.md` under "What later entries must know", with the entry that owns each: the media gate's refusal of a project's own icon and screenshot (entry 3) and of `.npz` statistics (entry 14); the local `uv run` that re-locks a stale lock and the floating `node-version: 26` and `ubuntu-latest` (entry 7, the next to edit CI); the label in the pack's file names and `pack.json` (entry 7); part-level counts that inherit the boxes (entry 16). Note 6 falls away: the pack holds whole pictures.

### Departures in round 2

1. **The distance of the partner draw** adds the squares of each difference in hundredths of that number's spread among the category's normal pictures; the brief named the numbers, not the distance.
2. **The board's turn is read from texture** above and below the blue board, not by correlation with a turned board as the review did; they agree on every anomalous board the review checked by eye (083, 084, 086 turned; 049 not).
3. **Quality 75**, not 85: whole pictures at 85 came to 73.4 MB.
4. **Packing removes files the pack no longer lists**, found when the partner draw left 180 old pictures in the folder; the media gate would have refused them.
5. **The twelve-category frame** is the whole 6 % border with no part taken out, as there are no boxes for the eight other categories, and PCB1 has no turn there.

### Not verified in round 2

- Whether the cloth and the turn are all that tells the label; the tray's place in candle pictures (0.82 in the review) and the light on the part were not recorded or balanced.
- The second blind reader read 64 pairs once; nobody read them twice.
- The chance ranges are Hanley and McNeil's approximation, not a permutation.

## Round 3: the re-review of 28 December 2026

The re-review (https://github.com/KaneNguyen03/kickout-lane/pull/2#pullrequestreview-6533462809) closed B2, B3 and S1 to S4 and kept B1 open, with two new points to fix (S5, S6) and ten notes. The coordinator's brief changed the premise: no draw makes VisA's image-level figures say that a defect was found, so the draw stays for what it does, and what may be claimed moves to comparisons that light cannot win (plan section 4, amendment of 28 December 2026). Round 3 supersedes the manifest, the probe's figures, the pack's normal pictures and the amendment of round 2.

### The gates, green

On commit `55e8e16`, each command under `nice -n 10`, one after the other; the next commit changes only this log.

| Command                          | Exit    | Result                                                                                        |
| -------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `npm run lint`                   | 0       | 36 s; both ESLint passes, Prettier, Ruff check and format, the twin and the media gate pass   |
| `npm run typecheck`              | 0       | 21 s; `tsc -b`; `ruff check --select ANN`; mypy `Success: no issues found in 31 source files` |
| `npm test`, three times in a row | 0, 0, 0 | 78 s, 132 s and 125 s; each ends `Tests 189 passed (189)` (Vitest) and `335 passed` (pytest)  |
| `npm run evals`                  | 0       | the same four lines, no digit                                                                 |
| `npm run build`                  | 0       | `dist/index.html 0.32 kB`, `dist/assets/index-….js 218.63 kB`                                 |

### Reproduced first

- **B1.** Today's probe, on the five numbers the draw matched on, run on round 2's manifest (`fbc8fa7`) with folds that keep partners together: calibration 0.64, 0.60, **1.00** and 0.79, test 0.62, 0.49, 0.66 and 0.69 (candles, capsules, cashew, PCB1; 50 and 50 each). All 38 cashew normals of the anomalous session (462 on) sat in test.
- **R05.** On round 2's code, drawing calibration first stayed green, as the review found; there was no test of the order.
- **S6.** With `return 1` taken out of `build()`, all job tests stayed green; there was no test that the build stops.
- **Note 3.** `candle/anomaly/039` has no partner: test's other 49 anomalies took 49 partners, one of them candle normal 0469, which brought 0470 with it.
- **S5.** Over the 400 anomalous pictures, the median defect covers 0.15 %, 0.15 %, 0.15 % and 0.20 % of the picture, and 0.34 %, 0.38 %, 0.72 % and 0.56 % of the part boxes (2.2, 2.5, 4.9 and 2.8 times), as the review measured within rounding.
- **Note 7.** Pictures that hold a defective and a good part: candles 50 of 50 in calibration and in test; capsules 46 of 50 and 49 of 50; 5 and 6 defective capsule boxes also hold a good capsule.

### Red, then green

Each mutant was made on committed code and undone with `git checkout` after its run (`git status` clean after). One bend was undone by `git checkout` before its code was committed, which wiped the uncommitted `ridge_fit`; mypy caught the missing name, the code was put back and the commit amended before any push, and R08 was run again on the committed code.

| Point           | Test                                                                                           | Red                                                                                                        | Green       |
| --------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------- |
| S6, R07         | `test_a_build_that_disagrees_stops_and_leaves_the_manifest_as_it_was`                          | `return 1` taken out: `AssertionError: the build read a picture`, `1 failed, 1 passed`                     | passed      |
| Note 2          | `test_names_a_defect_name_that_differs`                                                        | before the code: `TypeError`; the comparison taken out: `1 failed, 3 passed`                               | `4 passed`  |
| Note 5, R02     | `test_the_distance_adds_the_squares_of_hundredths_of_each_scale`                               | the distance linear: `1 failed, 11 passed`                                                                 | passed      |
| Note 5, R03     | `test_the_scale_runs_from_the_10th_to_the_90th_percentile`                                     | the scale over the full range: `1 failed, 11 passed`                                                       | passed      |
| Note 5, R08     | `test_the_fit_weighs_the_two_labels_alike_however_many_pictures_each_has`                      | no class weights: `1 failed, 6 passed`                                                                     | passed      |
| Note 5, R09     | `test_stores_a_packed_picture_at_quality_75`, `test_every_pack_picture_is_at_quality_75_and_…` | `QUALITY = 40`: `1 failed, 9 passed`; the pack made again at 40: all 400 pictures named, `1 failed`        | passed      |
| Note 5, budget  | the same repository test                                                                       | a budget of 50 MB: `assert 53672672 <= 50000000`, `1 failed`                                               | passed      |
| B1, R05         | `test_calibration_and_test_take_turns_and_share_a_rare_session`                                | calibration first: `1 failed, 13 passed`; test first, as in round 2: `1 failed, 13 passed`                 | `14 passed` |
| Note 3          | `test_names_the_anomaly_left_without_a_partner`                                                | the anomaly not named: `1 failed, 13 passed`                                                               | passed      |
| Note 1          | `test_refuses_a_category_too_small_for_the_folds`                                              | the refusal taken out: `1 failed, 11 passed, 1 warning`                                                    | passed      |
| B1, folds       | `test_keeps_each_anomaly_its_partner_and_its_repeats_in_one_fold`                              | partners not joined: `1 failed, 11 passed`                                                                 | passed      |
| B1, second set  | `test_reads_the_cloth_by_side_corner_step_and_noise_apart_from_any_part`                       | the parts left in the frame: `1 failed, 11 passed`                                                         | passed      |
| B1, part colour | `test_reads_the_part_s_colour_outside_its_widened_defects`                                     | the defects kept: `1 failed`; the boxes not widened: `1 failed`                                            | passed      |
| B1, left out    | `test_the_probe_reads_each_set_and_split_and_names_what_it_leaves_out`                         | the first x86 run (52344642324) stopped: `refused: cashew/anomaly/094 has no part to read its colour from` | passed      |
| B1, shuffles    | the same test                                                                                  | one shuffle instead of 50: `1 failed, 2 passed`                                                            | passed      |

The first version of the part-colour test stayed green with the defects kept, because its red patch was too small to move a median; it was made to hold both the removal and the widening before the commit.

### The manifest and the pack on two platforms

| Where                       | Run                                                                                       | `data/manifest.json` SHA-256                                       |
| --------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| GitHub runner, Linux x86-64 | dataset workflow run 52346278150, task `manifest`, commit `b5f5b41`                       | `652798f4874de825cd5d075f23c6767dfcf14b7195f865e9b8a1b17e424226bc` |
| this machine, Linux aarch64 | `npm run dataset`: 41 min wall, 8 min user and 1 min 48 s system; no `disagreement:` line | the same; `cmp` with the x86 file: identical                       |
| GitHub runner, Linux x86-64 | dataset workflow run 52348602051, task `manifest`, commit `48afad9`                       | the same, and its diff step passed                                 |

- The probe's figures were counted here from the x86 manifest (1 min 39 s), and run 52348602051 counted them again on x86: `data/background.json` is the same on both.
- The pack, made here in 1 min 50 s: 400 pictures, 600 files, 53,672,672 bytes; 54 normal pictures left the pack and 54 came in. `pack.json` and `tools/allowed_media.json` are byte for byte those of run 52346278150, and run 52348602051 made them again unchanged.
- Boxes and flags are as in rounds 1 and 2, so the overlays were not drawn again.

### What moved

- No anomalous picture moved.
- Against round 2: 25 cashew normals went from calibration to test, 25 from test to calibration, and one each way between calibration and the fit; candles moved 28, capsules 12 and PCB1 34 normal pictures between the three splits.
- Cashew's 38 normals of the anomalous session: 19 in calibration and 19 in test, where round 2 had all 38 in test.
- `candle/anomaly/039` is still the one anomaly without a partner, named in the manifest under `without_partner`.

### The background's figures

`docs/data.md` gives them all; in short, the second set and the part's colour together, calibration and test of each draw (50 and 50 each, cashew's part colour on 48 and 46 anomalous):

| Draw                                                 | Candles    | Capsules   | Cashew     | PCB1       |
| ---------------------------------------------------- | ---------- | ---------- | ---------- | ---------- |
| before any draw (every picture)                      | 0.97       | 0.87       | 0.97       | 0.97       |
| the seed's old draw                                  | 0.87, 0.98 | 0.86, 0.75 | 0.96, 0.92 | 0.95, 0.93 |
| the turns                                            | 0.71, 0.86 | 0.83, 0.79 | 0.85, 0.83 | 0.86, 0.72 |
| the turns, labels shuffled 50 times, 95th percentile | 0.63, 0.65 | 0.62, 0.59 | 0.59, 0.64 | 0.58, 0.63 |

On what was matched on, cashew's calibration falls from 1.00 (round 2) to 0.81.

### Limits named in words

Note 4 (the pipeline test reads only `ci.yml` and only the keys `blocks()` knows) is in AGENTS.md and under entry 7 in `docs/data.md`; note 7 (masks and shared capsule boxes) under the premise and entry 16; notes 8, 9 and 10 under "The background"; the 413 fine-detail pairs from 0.75 to 0.80 (dataset workflow run 52349852606) as what nobody looked at. Note 6 is the coordinator's: the pull request is merged as one squashed commit.

### Not verified in round 3

- Whether the part's own colour, read outside the widened defect boxes, carries some of the defect; the cloth's second set alone, which holds no part, still gives 0.76, 0.65, 0.85 and 0.78 on the test split.
- That OpenCV's 8-bit Lab and 3 × 3 median agree on Windows and macOS; they agreed on Linux aarch64 and x86-64.
- The probe with a model other than ridge; a stronger ridge changed the null band little (0.35 to 0.64 on the test split) and was not kept.
