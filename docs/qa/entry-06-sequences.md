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
- **Noise** compares statistically: the residual's spread stays within about a fifth of a flat Gaussian's at the same level, and neither shifts the mean by more than 3.3 levels.

**Real video.** Ten frames of "Capping machine in action" (Wikimedia Commons, CC BY 3.0, by Work With Sounds / La Fonderie), 1920 × 1080 at 25 frames a second, were fetched into `data/fetched/video/` and cut with OpenCV into `data/extracted/video/`. Both folders are ignored, and nothing of them is committed. What they have that ours lack is listed under "What it cannot show".

## The broken generators

The fifteen are built inside `evals/src/sequences/checks.test.ts`, each beside the real generator. The real one must pass and the twin must fail, so every run of `npm test` shows each check failing on its planted fault. One that no test catches is named in `docs/sequences.md`: a truth box shifted by under a pixel.

Two more gates shown red once by hand:

| Planted                                                       | Result                                                      |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `F0541` in `core/src/jpeg.ts` changed from 4433 to 4434       | `decoder.test.ts`: 8 failed; restored, 8 passed             |
| one decoded hash in `data/sequence-sources.json` set to zeros | `test_sequences.py`: 1 failed, 3 passed; restored, 4 passed |

## The runs

Both runs were started by a push that changed `data/sequences-request.json`, because a new workflow file reaches `workflow_dispatch` only after it has run once. The last commit removes that trigger and the file, so the workflow runs by hand.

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

## Gates on the final head

Run here on the tree of the last commit, before it was made; nothing timed runs here.

| Command             | Result                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | exit 0: ESLint, the comment pass, Prettier, Ruff, the comment twin and the media gate                                 |
| `npm run typecheck` | exit 0: `tsc -b`, Ruff's `ANN`, mypy strict over 41 files                                                             |
| `npm test`          | exit 0: Vitest 9 files, 218 tests, the fifteen broken generators and the same-seed test among them; pytest 363 passed |
| `npm run evals`     | exit 0: it still says that nothing is measured                                                                        |
| `npm run build`     | exit 0                                                                                                                |

`npm test` ran three more times on the pushed head; the pull request's "logs" comment holds them.

## Not verified

- **The readers are agents, not people.** They were my own, given only the blind sheets, as entry 2's overlays were read by an agent. Their words rest on four pictures per kind and two readers per round.
- **They saw shrunk sheets.** The strip sheets reached them at 2000 px wide, and one could not pick out the capsule's defect even on the clean tile.
- **Today's sheets** come from the pair-keyed seeds, not the paths the readers saw. The levels did not change.
- **Another JavaScript engine or another Node version.** Every machine here ran Node 26.13.1.
- **Motion blur at a slope** against OpenCV: only horizontal blur was compared.
- **The calibration sequences were never made here.** The archive is not on this machine, so their hashes come from the runners alone.
- **What the nightly job and a pull request will cost** with the inspector added: the figures here are frame making only.
- **The real clip** was looked at by eye: ten frames of one clip.
- **A truth box shifted by under a pixel** would pass every test.
- **The border reader** used one ring, 8 px wide, and no other.
