# Entry 6: the sequences and the noise suite

Plan entry 6 (`docs/plan.md`, section 7), built on 29 December 2026 (UTC) on Linux aarch64 with Node 26.13.1, uv 0.13.13 and CPython 3.12.16, every command under `nice -n 10`, on a machine shared with other agents. Every time below comes from GitHub's runners; this machine timed nothing. [docs/sequences.md](../sequences.md) holds the description; this log holds the commands and the evidence.

## The closing review of #4 (its own commit, `5db8c4d`)

Pull request 4 was merged as `71b8e57` and taken into this branch (`362a020`). Its one condition, S13, and the notes N22 to N24 went into `docs/spikes/s1.md` and the plan's budget note, words and tables only:

- **S13:** the cloth was read outside the clock, and the smallest part came from the composer.
- **N22:** "fails: passes on 5 of 8" and "fails: runner g refused".
- **N23:** one crop took 56.5 ms p95 on runner g. It is a limit at entry 9; the column stays.
- **N24:** splits, not merges. Counted again from the logs: framed, 48, 53 and 59 of the 112 `touching` boxes are missed at 416, 320 and 256 px, and 6, 8 and 11 of the 1,743 single capsules. 123 of the 124 found boxes that meet no manifest box lie inside one, within 2 px; the review had counted all 124.

## The decoder

The frames start from the pack's JPEGs, and Node has no decoder without a package, so `core/src/jpeg.ts` decodes baseline JPEG. It follows libjpeg's integer inverse DCT, its fancy upsampling and its colour tables.

```
node <scratch>/decode.mjs <repository>   then   uv run python <scratch>/cv.py
same 400 of 400
```

Every one of the 400 pack pictures decodes to the same bytes as `cv2.imdecode`. `data/sequence-sources.json` records OpenCV's SHA-256 of each picture's pixels. `evals/src/sequences/decoder.test.ts` holds the decoder to eight of them, and `jobs/tests/test_sequences.py` holds four of them to OpenCV.

## The levels, by looking

`node evals/src/sequences/main.ts sheets` drew the sheets into `data/extracted/sheets/`, which git ignores. The sheets each pair of readers saw are kept beside them: `data/extracted/sheets-1/` and `data/extracted/sheets-2/`, with `key.json`, `readers.json` and `readers-2.json`.

1. **My first look, on the first anchors.** Dim and noise left every defect plain at severe; mild defocus did not show; JPEG below severe barely did. I changed six anchors (`docs/sequences.md`, "How the levels were set").
2. **Readers one and two**, agents given only the eight blind sheets and told to open nothing else. Each tile got a word and a rank:

   | Kind    | Rows in the true order | Rows in order with ties |
   | ------- | ---------------------: | ----------------------: |
   | dim     |                 8 of 8 |                       0 |
   | motion  |                      8 |                       0 |
   | defocus |                      7 |                       0 |
   | noise   |                      5 |                       1 |
   | jpeg    |                      1 |                       5 |
   | glare   |                      2 |                       1 |
   | drops   |                      0 |                       6 |
   | shake   |                      3 |                       3 |

3. **The second change.** Glare's spot, shake's motion and the drops' draws became one per photograph and kind; JPEG moderate and severe went to 8 and 4, and noise moderate to 18.
4. **Readers three and four** saw the four kinds that changed:

   | Kind  | Rows in the true order | Rows in order with ties |
   | ----- | ---------------------: | ----------------------: |
   | jpeg  |                 2 of 8 |                       6 |
   | noise |                      4 |                       2 |
   | glare |                      7 |                       0 |
   | shake |                      4 |                       3 |

What they saw of the defect, level by level, is the table in `docs/sequences.md`. Both readers of the first round noted that the strip sheets came to them shrunk to 2000 px wide; one of the second round could not pick out the capsule's defect even on the clean tile.

After the readers, the seeds of the paths and shapes were keyed by pair (below), so the frames in `data/extracted/sheets/` today come from other paths than the ones the readers saw. The levels, and so what was judged, did not change.

## Degradations of another hand

`node evals/src/sequences/main.ts another-hand`, then `PYTHONPATH=jobs/src uv run python -m kickout_lane_jobs.sequences another-hand --out data/sequence-another-hand.json`.

- **JPEG, defocus and horizontal motion blur** give the same bytes as OpenCV 5.1.0 (`imencode` then `imdecode`; `filter2D` with the same kernels) on all 12 crop-and-level pairs each.
- **Noise** compares statistically: the residual's spread stays within 22 % of a flat Gaussian's at the same level, and neither shifts the mean by more than 3.3 levels.

**Real video.** Ten frames of "Capping machine in action" (Wikimedia Commons, CC BY 3.0, by Work With Sounds / La Fonderie), 1920 × 1080 at 25 frames a second, were fetched into `data/fetched/video/` and cut with OpenCV into `data/extracted/video/`. Both folders are ignored, and nothing of them is committed. What they have that ours lack is listed under "What it cannot show".

## The broken generators

The first fifteen are built inside `evals/src/sequences/checks.test.ts`, each beside the real generator. The real one must pass and the twin must fail, so every run of `npm test` shows each check failing on its planted fault. The first version named one that no test caught, a truth box shifted by under a pixel, and the review found that the generator had it (below).

Two more gates shown red once by hand:

| Planted                                                       | Result                                                      |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `F0541` in `core/src/jpeg.ts` changed from 4433 to 4434       | `decoder.test.ts`: 8 failed; restored, 8 passed             |
| one decoded hash in `data/sequence-sources.json` set to zeros | `test_sequences.py`: 1 failed, 3 passed; restored, 4 passed |

## The runs

The first two runs were started by a push that changed `data/sequences-request.json`, because a new workflow file reaches `workflow_dispatch` only after it has run once. `35de28c` removed that trigger and the file, so the workflow runs by hand, as the third run did (below).

| Run         | Head                                 | Jobs                                    | Hash jobs took |
| ----------- | ------------------------------------ | --------------------------------------- | -------------- |
| 52437709442 | `0a9c975`, seeds keyed by photograph | calibration and 16 hash jobs, all green | 45 to 86 min   |
| 52451024740 | `c8cdfa5`, seeds keyed by pair       | calibration and 16 hash jobs, all green | 52 to 91 min   |

Each artifact was downloaded into its own scratch folder. `node evals/src/sequences/main.ts merge` wrote `data/sequences.json` from run 52451024740's 64 shard files, with the calibration pictures' SHA-256 from its `calibration.json`. All 800 photographs have all 25 sequences.

**The hashes on each machine**, by a scratch script over every runner's `sample-<n>.json` and `machine-<n>.txt` and this machine's sample. It is summed up in `docs/sequences.md`.

- **Run 52437709442:** 100 of 100 sample sequences the same on all 16 runners (11 AMD, 5 Intel). 189,584 frame comparisons, none differing. Here, 25 of 25 sequences and 3,663 of 3,663 frames the same. The shards' full hashes equal the sample's, 100 of 100.
- **Run 52451024740:** the same, on 8 AMD and 8 Intel runners. Its `calibration.json` is byte for byte the other run's, though another runner made it.

**The trivial reader on run 52437709442** found the paths above their shuffles in two categories. I reran the path's probe on 100 other draws of the seeds, with scratch scripts that redraw `pathOf` with other base strings:

- this draw's mean over the four categories was 0.584, against a median of 0.500 and a 95th percentile of 0.560 for the others; one of the 100 was at or above it;
- its largest single difference, 3.18 standard errors, was under the others' 95th percentile, 3.29.

So it was chance; the seeds hold no label. Picking another seed by its reader figure would have been choosing by the result. So paths and shapes were keyed by pair instead (`c8cdfa5`), and the reader on run 52451024740 gives 0.49 to 0.52 for every feature the generator draws.

**Hunted down before writing:**

- **The path at 0.50 to 0.52 in every cell** looks too good. It holds by construction: within a pair the path is the same, and only candle anomalous 039 (alone) and one group of two normals break the pairing.
- **JPEG, defocus and motion blur equal to OpenCV byte for byte** look too good. They are the same arithmetic: libjpeg's integer DCT and tables, and the same kernels with replicated edges. Motion at a slope other than zero takes a shear that OpenCV's horizontal kernel does not, and was not compared.
- **The same bytes on ARM, AMD and Intel.** The decoder and the JPEG round trip are integers. The rest is IEEE doubles under one V8 that computes its own transcendental functions. The same version of Node ran everywhere.

## The review of `35de28c`, and its repair

The [review](https://github.com/KaneNguyen03/kickout-lane/pull/5#pullrequestreview-6541557121) failed the first version with one Blocker, B1: the truth boxes stood up to 0.59 px from the pixels, and no check compared the two. Each finding was reproduced first, then repaired. None is disputed.

| Finding                                     | What was done                                                                                                      | Commit               |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------- |
| B1, the truth beside the pixels             | one rounding of the size, taken by the pixels and the truth; checks 16 to 18; every other pair of place and moment | `9dad13a`            |
| S14, what the page says is held by no check | checks 19 to 25; the reviewer's ten broken generators join the fifteen                                             | `9dad13a`            |
| N25, "±" is an RMS                          | RMS and peaks in the table of levels, and which levels overlap                                                     | `5cfc7e5`            |
| N26, mild JPEG and mild noise do not show   | JPEG 30 to 15, noise 6 to 10, by looking; two new blind readers                                                    | `e2b221f`            |
| N27, the decoder passes broken files        | a limit for entry 5, with why the decoder is ours                                                                  | `5cfc7e5`            |
| N28, CI remakes 2 of 20,000 hashes          | 25: the shortest test photograph under every condition, in two files for the two test workers                      | `414c671`, `43e5642` |
| N29, entry 10 is not told of the cloth      | told, with what to print                                                                                           | `5cfc7e5`            |
| found here: the shutter open over a frame   | the exposure held at 1; check 26                                                                                   | `b24a378`            |

### B1, red and then green

A scratch script put a marked picture of each photograph's size through `prepare` and `frameAt`, on 10 test pictures, clean and under severe shake, and compared each spot's centre of mass with the truth: 612 measurements before and after.

```
35de28c  mean 0.209 median 0.199 95th 0.468 largest 0.529
  top-left mean 0.014 largest 0.032      top-right mean 0.289 largest 0.477
  bottom-right mean 0.373 largest 0.529  bottom-left mean 0.175 largest 0.384
  centre mean 0.193 largest 0.281
b24a378  mean 0.008 median 0.007 95th 0.016 largest 0.020
  top-left mean 0.008 largest 0.020      top-right mean 0.008 largest 0.019
  bottom-right mean 0.007 largest 0.019  bottom-left mean 0.008 largest 0.020
  centre mean 0.007 largest 0.017
```

The review measured 655 spots on 20 pictures and found 0.59 px at most; mine found the same shape, zero at the top-left and growing to the bottom-right.

**The check was red on the repaired code too, at first,** for severe motion blur (1.10 px) and severe defocus (0.75 px). That was the ruler, not the truth: a spot 30 px from the photograph's edge is smeared into the brighter belt, and the belt pulled its centre of mass. A spot in the middle of the photograph stood within 0.02 px under both. For those two conditions the spots now lie 90 px in and the window is 56 px wide; the bar stayed 0.1 px.

### The generator bent for real

Each row changes the generator's own source, in a scratch copy, and runs the whole of `checks.test.ts`. The copy was taken just before `414c671`, when the file held 34 tests.

| Bent                                       | Tests red | Which checks                                                         |
| ------------------------------------------ | --------: | -------------------------------------------------------------------- |
| none                                       |   0 of 34 | –                                                                    |
| the old line: the box by the exact scale   |   5 of 34 | 16 to 18                                                             |
| 1. truth half a pixel off                  |   5 of 34 | 16 to 18                                                             |
| 2. truth 3 px to the right                 |   6 of 34 | 16 to 18, "the share in view is the share of the box's own pixels"   |
| 3. truth from the frame before             |   5 of 34 | 16 to 18                                                             |
| 4. noise flat, not growing with the signal |   1 of 34 | 19                                                                   |
| 5. the same noise in every frame           |   2 of 34 | 20, 22                                                               |
| 6. noise that wraps round 255              |   4 of 34 | 4, 19, 20, 21                                                        |
| 7. JPEG before the noise                   |   1 of 34 | 22                                                                   |
| 8. drops one by one, without bursts        |   3 of 34 | 23                                                                   |
| 9. dim that only darkens                   |   2 of 34 | 4, 24                                                                |
| 10. paths and shapes keyed by photograph   |   1 of 34 | 25                                                                   |
| a shape drawn anew for each level          |   1 of 34 | 25                                                                   |
| the maker forgets the shape seed           |   1 of 34 | 25                                                                   |
| the share of the upright box               |   1 of 34 | "the share in view is the share of the box's own pixels"             |
| a frame's time one frame late              |   6 of 34 | 14, 16 to 18                                                         |
| a dropped frame keeps the last truth       |   1 of 34 | "a dropped frame's truth is that moment's, as in the clean sequence" |
| calibration boxes to the nearest pixel     |   1 of 34 | "the calibration's boxes are reckoned as the pack's were"            |
| a picture of any size taken                |   1 of 37 | "a picture of another size than its plan's is refused"               |
| a belt that stands still                   |   1 of 37 | "the belt moves with the photograph's travel, to the pixel"          |
| a shutter with no bound                    |   1 of 37 | 26                                                                   |

The last three rows ran on `b24a378`, whose file holds 37 tests. Two of the reviewer's ten, 6 and 9, had been red before.

### The shutter

While the peaks of N25 were written down, the page's "at most one frame's travel" turned out to be false. The slow variation took the severe exposure to 1.12 of the frame interval, in 22,886 of the 46,333 frames of the test set's severe motion. Light and glare were held at 1; the exposure was not.

```
× 26. a shutter open longer than a frame at the swing's peak
AssertionError: expected false to be true
```

With the exposure held at 1 the test passes. The hash run that had just started was stopped, and started again on that head.

### The levels again

I drew JPEG at 30, 20, 15 and 12 and noise at 6, 8, 10 and 12 beside the clean frame and chose 15 and 10. **Readers five and six**, agents given a folder with only the blind sheets, saw two sheets of each kind, eight pictures:

| Kind  | Rows in the true order | Mild behind clean | Mild before moderate | Is it spoiled? clean | mild            | moderate, severe |
| ----- | ---------------------: | ----------------: | -------------------: | -------------------- | --------------- | ---------------- |
| jpeg  |               16 of 16 |          16 of 16 |             16 of 16 | no 16                | yes 7, barely 9 | yes 32           |
| noise |               16 of 16 |          16 of 16 |             16 of 16 | no 16                | yes 8, barely 8 | yes 32           |

What they saw of the defect is in the table of [docs/sequences.md](../sequences.md). The sheets and their answers are in `data/extracted/sheets-3/`, which git ignores. The shutter's repair came after the readers and touches only motion blur, whose severe level is at most 11 % shorter for it.

### The pairs of place and moment, measured

- **The share in view.** The upright box's share differed from the turned box's by up to 0.095 for a defect and 0.062 for a part, over the clean sequences of the test set.
- **The calibration's boxes.** `scaledBox` and `targetSize`, run on the test pictures, give all 2,713 boxes and 400 sizes of `pack.json`.
- **The masks.** Of 1,712,444 mask pixels of the pack's anomalous pictures, none lies outside its defect boxes. `jobs/tests/test_pack.py` holds it, and moves the boxes by 6 px to see it fail.

### Figures of the page that were wrong or stale

I did not count every figure of the page again. Of those I did, these were wrong, besides the shutter:

| The page said                                       | Counted now                                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| the belt's noise is ±3                              | −3 to +4                                                                                               |
| sequences of 81 to 166 frames                       | 81 to 167, the longest in calibration                                                                  |
| 288 part boxes under 64 px, almost all capsules     | 294 by their smaller side, 179 by width, all capsules; the first run's paths, rounded as now, give 289 |
| 2,288,025 frames in all                             | 2,301,375 with the paths keyed by pair                                                                 |
| one runner's six hours hold a fifth of the test set | about seven hours for the whole set with four processes; the fifth was for one process                 |

### CI's remake

| Head      | The 25 sequences                         | Vitest in all |
| --------- | ---------------------------------------- | ------------: |
| `414c671` | 164 s in one file                        |         167 s |
| `b24a378` | 145 s in one file                        |         147 s |
| `43e5642` | 51 s and 53 s in two files, side by side |          64 s |
| `a5cd0eb` | 82 s and 89 s in two files, side by side |         109 s |

Each ran on another runner, and they differ by more than the split saves: 171 s of work on the last, 104 s on the one before. The limit set for the remake is 90 s, so it is met with nothing to spare. All 25 were red on the first three heads, as they should be, because `data/sequences.json` still held the hashes of the first version, and green on `a5cd0eb`.

### The third run

Run 52479693726, by hand (`workflow_dispatch`) at `b24a378`: the calibration pictures and 16 hash jobs, all green, 41 to 93 minutes each. Run 52478702536, at `414c671`, was cancelled a few minutes in for the shutter's repair, and nothing of it is used. `sequences.yml` has no other trigger, and no commit of this repair gave it one.

- **On every runner the same:** 100 of 100 sample sequences and 189,584 of 189,584 frame comparisons, on 9 AMD and 7 Intel runners of six processor models. The shards' full hashes equal the sample's, 100 of 100.
- **The merge:** `data/sequences.json` from the 64 shard files, 20,000 sequences, none missing. All 20,000 hashes differ from the first version's, as they must: the truth is in each. The 800 pictures, their keys, their frame counts and the subset are the same as before.
- **Here:** `npm test` makes the shortest test photograph's 25 sequences, 1,991 delivered frames, on ARM, against the runners' hashes.
- **Degradations of another hand,** at the new levels: JPEG, defocus and horizontal motion still give OpenCV's bytes on all 12 crops and levels each.
- **The trivial reader,** on the new run: every feature the generator draws stays at 0.48 to 0.52 in all 100 cells, none above its shuffles. The file size and the frame's border tell the label as before (cashew 0.79 and PCB1 0.72; 0.70 to 0.89 on the clean sequences). 50 normal and 50 anomalous pictures a cell; the sentence that belongs to these figures stands in `docs/sequences.md` above the table.

## Gates on the final head

Run here on the tree of the last commit, before it was made; nothing timed runs here.

| Command             | Result                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | exit 0: ESLint, the comment pass, Prettier, Ruff, the comment twin and the media gate                                  |
| `npm run typecheck` | exit 0: `tsc -b`, Ruff's `ANN`, mypy strict over 41 files                                                              |
| `npm test`          | exit 0: Vitest 10 files, 261 tests, the 26 broken generators and the 25 remade sequences among them; pytest 364 passed |
| `npm run evals`     | exit 0: it still says that nothing is measured                                                                         |
| `npm run build`     | exit 0                                                                                                                 |

`npm test` ran three more times on the pushed head; the pull request's "logs" comment holds them.

## Not verified

- **The readers are agents, not people.** They were my own, given only the blind sheets, as entry 2's overlays were read by an agent. Their words rest on two readers per round and four pictures per kind, eight for noise and JPEG.
- **They saw shrunk sheets.** The strip sheets reached them at 2000 px wide, and one could not pick out the capsule's defect even on the clean tile.
- **Today's sheets** of dim, motion, defocus, glare, drops and shake come from the pair-keyed seeds, not the paths the readers saw. Their levels did not change, but for the shutter's bound.
- **Another JavaScript engine or another Node version.** Every machine here ran Node 26.13.1.
- **Motion blur at a slope** against OpenCV: only horizontal blur was compared. The review measured the sloped blur's energy, angle and length on its own and found them right.
- **The calibration sequences were never made here.** The archive is not on this machine, so their hashes come from the runners alone.
- **What the nightly job and a pull request will cost** with the inspector added: the figures here are frame making only.
- **The real clip** was looked at by eye: ten frames of one clip.
- **A truth box shifted by under a tenth of a pixel** would pass every test.
- **The pack's part boxes** against the parts themselves: entry 2 judged them by eye, and nothing here measures them.
- **CI remakes one photograph's sequences**, the shortest test photograph's. The other 19,975 hashes rest on the 16 runners' agreement on their common sample and on the run itself.
- **The border reader** used one ring, 8 px wide, and no other.
