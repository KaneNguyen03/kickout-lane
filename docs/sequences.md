# The sequences and the noise suite

Plan entry 6 (section 4, "Noise suite"). Every figure the scorecard gives on "behaviour under noise" is counted on the moving pictures made here, and no camera has ever seen them.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## What it cannot show

**Untested by design** (plan section 4): out-of-plane rotation, moving glare, rolling shutter, auto-exposure lag, parallax, real sensor noise and real phone compression.

**Found while building it:**

- **One still photograph per sequence.** Every frame shows the same photograph, moved and spoiled. Frames of one sequence share their content, so any gain from looking several times is a gain under this noise model only (plan section 4).
- **The photograph's own cloth still tells the label.** Entry 2 found that VisA's anomalous photographs come from other sessions than its normal ones. The frames carry that cloth, and the edge between the belt and the cloth carries it too. The trivial reader on the frame's border measures how much reaches the border.
- **What ten frames of a real moving line have that these lack.** Looked at beside a real clip of bottles on a capping line:
  - parallax, with a still machine behind the moving parts;
  - highlights that move over glass as it moves;
  - stop-and-go motion, where these move at a steady speed with a slow wobble;
  - parts of the machine that come down over a part;
  - video compression across frames, where these have JPEG frame by frame;
  - focus that varies with depth, where defocus here is the same over the whole frame.
- **Short occlusions** (plan section 4) are not made. Anything drawn over the photograph would be a composite, which section 4 itself refuses for cut-outs.
- **Timing jitter** is not made. "Shake" moves the camera; frames still arrive on a clock of exactly 30 a second, except the dropped ones.
- **Shake does not blur.** A shaken frame is sharp unless motion blur is on as well, as it may be on the page's sliders.
- **Motion blur is at most one frame's travel.** The severe level opens the shutter for the whole frame interval, or a little less where its slow variation dips, so its length is the travel of one frame at most, 12 to 27 px.
- **The photograph slides a little on the belt.** The belt follows the photograph's travel and the shake's shift. It does not follow the photograph's sway (up to 8 px) or its slow climb (up to 20 px over the sequence), and under shake the photograph turns about its own centre while the belt's grain does not turn.
- **Drops and shake are not set by what one sees of the defect.** A frame is there or it is not; their levels are counts and amplitudes, and the readers saw the defect about as plainly in them as in the clean frame, except under severe shake.
- **Small parts.** The plan's smallest usable part is 64 px wide. Of the 2,455 part boxes of the test pictures, 179 are under 64 px in width in the frame, and 294 in their smaller side, before the tilt; all are capsules.
- **The belt is a texture of this project.** It is the same for every sequence, a fine grey noise, and a real belt is not.
- **Mild drops do not show in a still.** At 5 % a test sequence misses 0 to 17 frames, 6 at the median; 6 of the 400 miss none and are clean. The readers, who saw strips of six frames, could seldom tell. That level is a count, not a look.
- **The seeds' hash is not cryptographic.** It mixes well enough that the reader finds nothing in the paths, but nothing stops a chosen seed.

## What a sequence is

- **The frame:** 1280 × 720 pixels, 30 frames a second, on a belt of RGB 70, 72, 74 with a fine noise of −3 to +4 that travels with the photograph. The belt is the same for every sequence, so what the frame shows beside the photograph tells nothing about it.
- **The photograph:** a whole test-pack picture (or a calibration picture made the same way), shrunk once with an antialiased linear filter so that its height is 0.85 of the frame's times the sequence's scale. Its own cloth stays inside it; the cloth can be read from a ring just inside the photograph's edge, which every frame with the photograph wholly in view shows on the belt. A locator that reads the frame's border reads the belt.
- **The path,** from a seed: direction (left to right or back), speed 14 to 26 px a frame with a wobble of up to 6 %, a vertical entry and exit within ±10 px, a sway of up to 8 px, a tilt of ±4°, a drift of ±1.5° over the sequence and a scale of 0.93 to 1.07. The photograph enters wholly outside one side and leaves wholly outside the other: 81 to 167 frames, 2.7 to 5.6 s.
- **The truth for every frame:** each part box and each defect box of the pack, moved through the same rotation, scale and translation as the pixels, in three forms:
  - its four corners, turned with the photograph;
  - the upright box round them;
  - the share in view: how much of the turned box, not of the upright one, lies inside the frame. A box wholly in view has a share of exactly 1. Without shake, each of the 4,892 parts of the 800 photographs is wholly in view for at least 27 frames.
- **The time:** frame _n_ is at round(_n_ × 1,000,000 / 30) µs. A dropped frame is absent; the frames after it keep their times, so the gap shows.
- **The seeds** never name the label. Each is the base `kickout-lane-sequences-1`, the set, and a SHA-256 of a source photograph:
  - **the path:** `…/<set>/path/<pair>`;
  - **the shape of a degradation** (its slow variation, the glare's spot, the shake's motion, the drops' draws): `…/<set>/<kind>/<pair>`;
  - **the pixels of the noise:** `…/<set>/<condition>/<photograph>/<frame>`.

  _photograph_ is the picture's own source SHA-256. _pair_ is that of the anomalous picture of its pair: entry 2 drew each held-out normal picture as the partner of one anomalous picture, and the two share a path and a shape. In the test set that makes 198 pairs, one triple (candle normal 0469 and 0470, one scene, with their anomalous picture) and candle anomalous 039 alone; in calibration, 200 pairs.
  - **What sharing buys:** the path cannot tell the label within a pair, whatever the draw.
  - **Across conditions:** one path per photograph, so conditions are paired by photograph.
  - **Across levels:** one shape per kind, so levels differ in strength only.
  - **Why:** the first run keyed paths by photograph, and its draw told the label a little, by chance ("The trivial reader").

### The truth against the pixels

A truth is worth what its distance from the pixels is. The first version of this entry had never measured it, and its review did: the picture was rounded to whole pixels when it was shrunk, and the boxes were not, so they stood apart by more and more towards the bottom-right.

**How it is measured.** A picture of the photograph's size with a soft spot in each corner and one in the middle goes through `prepare` and `frameAt`. The spots are found again in the frames by their centre of mass, at their first and last frames in view and between, and set against the truth of boxes drawn round them.

On 10 test pictures, clean and under severe shake, 612 measurements:

| Distance, px           |  Mean | Median | 95th percentile | Largest |
| ---------------------- | ----: | -----: | --------------: | ------: |
| before, at `35de28c`   | 0.209 |  0.199 |           0.468 |   0.529 |
| now                    | 0.008 |  0.007 |           0.016 |   0.020 |
| now, bottom-right spot | 0.007 |      – |               – |   0.019 |

**The same question, asked everywhere.** Wherever two things claim to be the same place or the same moment, a check now compares them, and each has been red once:

| Two things                                                        | The check, all in `npm test`                                                                                                         | What it found                                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| a box and the pixels under it                                     | the spots within 0.1 px of the truth, clean and under severe shake, motion, defocus and drops                                        | the fault above, repaired                                                                                      |
| a defect's truth, which has its own line, and the pixels under it | the same spots, given as defects too                                                                                                 | right                                                                                                          |
| the truth asked for without pixels and the truth given with them  | equal in 12 frames of four pictures under severe shake, and within 0.1 px of the spots                                               | right                                                                                                          |
| a frame's truth and that frame's moment                           | the same spots against the truth of the frame before, and of a time one frame late: both must fail                                   | right                                                                                                          |
| a dropped frame's truth and its moment                            | equal to the clean sequence's truth at the same index                                                                                | right                                                                                                          |
| the share in view and the pixels in view                          | the pixels of a tilted bar inside the frame, as a share of the bar, within 0.03, cut at the left and right and at the top and bottom | the share was the upright box's, up to 0.095 off for a defect and 0.062 for a part; it is now the turned box's |
| the picture given and the size its boxes were drawn on            | `prepare` refuses a picture of another size than its plan's                                                                          | nothing had stopped it                                                                                         |
| the belt and the photograph on it                                 | the belt's grain moves by the photograph's travel, to the pixel                                                                      | right along the travel; the limits are under "What it cannot show"                                             |
| the calibration pictures' boxes and the pack's                    | the calibration's arithmetic, run on the test pictures, gives the pack's 2,713 boxes and all 400 sizes                               | right                                                                                                          |
| a defect's box and its mask                                       | no mask pixel of the pack's pictures outside its boxes (1,712,444 pixels)                                                            | right; where a mask loses a speck in shrinking, its box is up to 5 px larger than what is left                 |
| the length of the blur and the travel while the shutter is open   | broken generator 13, and 26 for its bound                                                                                            | the shutter was open up to 1.12 frames at severe; it is now held at 1                                          |
| the hash and the truth                                            | the corners now go into each sequence's hash, beside the upright box and the share                                                   | the corners were not hashed                                                                                    |

What no check compares: the pack's part boxes with the parts themselves. Entry 2 looked at those by eye, on 100 overlays.

**One rounding.** `scaledSize` in `core/src/scene.ts` is the only place where a sequence rounds a size, and both the shrinking and the truth take their size from it. `pathOf` and `poseAt` use the unrounded scale, for one thing only: how far outside the frame the photograph starts and ends, where half a pixel moves nothing but the margin. Before that, `targetSize` rounded the pack's picture once, and its boxes follow the rounded size.

**Who reads the truth.**

| Reader                                   | What it reads                                                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| the maker, `evals/src/sequences/make.ts` | every part and defect: corners, upright box, share, with the frame's index, time and drop; all hashed |
| the sheets, `sheets.ts`                  | the first defect's upright box, to crop and mark it                                                   |
| the checks                               | all of it                                                                                             |
| the trivial reader, in Python            | none; it reads the path's figures, the sizes and the frame's border                                   |
| the page, `site/`                        | nothing yet: it imports nothing from the core today. When its sliders draw a box, `frameAt` gives it  |

## The degradations and their levels

One function each in `core/src/degrade.ts`, the same for the evaluation in Node and for the page's sliders. A slider gives a strength from 0 to 1, which `strengthValue` maps through the four anchors below; the evaluation uses the three levels.

Each level is held for the whole sequence, with a slow variation drawn once per sequence: three sines of periods 2 to 8 s. The table gives its size as an RMS, the root of the mean square, and the most it can reach, which is 2.45 times that. The noise of the pixels is new in every frame, as a sensor's is.

| Kind    | What it does                                                                                                                                                                              | None | Mild | Moderate | Severe | Varies in time by, RMS (at most)                                       |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---: | ---: | -------: | -----: | ---------------------------------------------------------------------- |
| dim     | light falls to the share given; the camera gains back part of it (displayed mean × light^0.7); Poisson-Gaussian noise of 2 photons a level and a read noise of 1.2 levels, times the gain |    1 | 0.35 |     0.12 |   0.04 | 6 % (14.7 %)                                                           |
| motion  | a line blur along the motion of the photograph during the exposure, the share of the frame interval given                                                                                 |    0 |  0.3 |      0.6 |      1 | 5 % (12.2 %), never above 1                                            |
| defocus | a disc blur of the radius given, in px                                                                                                                                                    |    0 |    2 |        4 |      8 | 10 % (24.5 %)                                                          |
| noise   | signal-dependent noise, the standard deviation at mid grey given                                                                                                                          |    0 |   10 |       18 |     30 | 10 % (24.5 %)                                                          |
| jpeg    | a JPEG round trip at the quality given, 4:2:0, libjpeg's tables and integer DCT                                                                                                           |  100 |   15 |        8 |      4 | 10 % (24.5 %)                                                          |
| glare   | a soft white spot of a quarter to two fifths of the frame's height, at a place drawn per photograph, and a veil of a fifth of its strength over the whole frame                           |    0 | 0.35 |      0.6 |   0.85 | 10 % (24.5 %), never above 1                                           |
| drops   | the share of frames dropped, in bursts of 1.3, 1.9 and 3.1 frames on average                                                                                                              |    0 | 0.05 |     0.15 |   0.35 | the bursts                                                             |
| shake   | the camera's movement on each axis, RMS px, with a turn of 0.05° a px                                                                                                                     |    0 |    4 |       10 |     24 | four sines of 0.13 to 1 s; at most 2.83 times the RMS, 68 px at severe |

**Do the levels overlap?** Within a photograph never, because its three levels share one variation. Between photographs, only glare's: moderate reaches 0.75 in some frames of the test set where severe falls to 0.64. Every other kind keeps its levels apart in every frame.

The order on a frame is fixed: render with shake, motion blur, defocus, dim, glare, noise, JPEG.

### How the levels were set: by looking

`node evals/src/sequences/main.ts sheets` draws two sheets of each kind into `data/extracted/sheets/`; `--kinds jpeg,noise` draws only those, and `--nth 2` takes each category's second picture instead of its first. Each sheet has four anomalous test pictures, one per category, cropped round the first defect at the middle frame, with yellow corner marks round the defect:

- `<kind>-levels.png`, in the order clean, mild, moderate, severe;
- `<kind>-blind.png`, in a seeded order per row, lettered A to D, with the key in `key.json`.

The pictures are candle anomalous 033, capsules anomalous 059, cashew anomalous 038 and PCB1 anomalous 065, the first anomalous picture of each category in the subset's order. For drops and shake each cell is a strip of six frames.

1. **First look, mine.** At the first anchors, dim and noise left every defect plain at "severe", mild defocus did not show, and JPEG below severe barely did. I lowered the light (0.45, 0.22, 0.08 to 0.35, 0.12, 0.04) and the camera's gain, raised noise (3, 7, 15 to 6, 14, 30), defocus (1.5, 3.5, 7 to 2, 4, 8), shake (2, 6, 16 to 4, 10, 24) and JPEG (40, 18, 7 to 30, 12, 5).
2. **Two readers,** agents of my own who saw only the blind sheets, gave each tile a word for what they could still see of the defect ("plain", "on looking", "guessed", "not seen") and ranked the four tiles of each row. Dim, motion and defocus came out in the true order in 8, 8 and 7 of 8 rows. Noise came out in order in 5 of 8. JPEG's mild and moderate could not be told apart, and glare's levels were muddled, because each level had drawn its own spot.
3. **Second change:** the glare's spot, the shake's motion and the drops' draws became one per photograph and kind, the same for its three levels; JPEG moderate and severe went to 8 and 4, and noise moderate to 18.
4. **Two new readers** saw the four kinds that changed. Glare came out in order in 7 of 8 rows; noise in 4, with 2 more in order but tied; shake in 4, with 3 tied; JPEG in 2, with 6 tied, because mild still looks like clean.
5. **Third change, after the review.** The rule now is that a level called mild is one that a person sees beside the clean frame. Mild JPEG at 30 and mild noise at 6 were not: the readers had put them behind the clean frame in 3 and 4 of 8 rows. I looked at JPEG at 30, 20, 15 and 12 and at noise of 6, 8, 10 and 12 beside the clean frame, and chose 15 and 10.
6. **Two more new readers** saw the blind sheets of those two kinds on eight pictures, the four above and the next of each category (candle 097, capsules 025, cashew 024, PCB1 029). All 16 rows of each kind came out in the true order. Mild came out worse than clean and better than moderate in every row. Asked whether a tile looked spoiled, they said of the clean tile "no" 16 times; of mild JPEG "yes" 7 and "barely" 9; of mild noise "yes" 8 and "barely" 8.

How often each mild level was put behind the clean frame, in the last round that judged it:

| dim    | motion | defocus | glare  | shake  | drops  | noise, now 10 | JPEG, now 15 |
| ------ | ------ | ------- | ------ | ------ | ------ | ------------- | ------------ |
| 8 of 8 | 8 of 8 | 7 of 8  | 7 of 8 | 6 of 8 | 2 of 8 | 16 of 16      | 16 of 16     |

The old mild JPEG is not kept as a control. A 26th condition would add 4 % to every run and enter the pull-request subset, to show what a compression that nobody sees does to a verdict; no entry asks for that yet.

What the readers saw of the defect: 8 judgements per cell (two readers, four pictures), and 16 for noise and JPEG (two readers, eight pictures):

| Kind    | Clean                            | Mild                  | Moderate                         | Severe                              | Readers    |
| ------- | -------------------------------- | --------------------- | -------------------------------- | ----------------------------------- | ---------- |
| dim     | plain 8                          | plain 6, on looking 2 | plain 3, on looking 3, guessed 2 | on looking 3, guessed 3, not seen 2 | first two  |
| motion  | plain 8                          | plain 8               | plain 3, on looking 5            | on looking 6, guessed 2             | first two  |
| defocus | plain 8                          | plain 8               | plain 4, on looking 4            | on looking 5, guessed 3             | first two  |
| noise   | plain 16                         | plain 16              | plain 16                         | plain 9, on looking 7               | third two  |
| jpeg    | plain 16                         | plain 16              | plain 10, on looking 6           | plain 3, on looking 9, guessed 4    | third two  |
| glare   | plain 8                          | plain 8               | plain 5, on looking 3            | on looking 8                        | second two |
| drops   | plain 6, on looking 2            | the same as clean     | the same as clean                | the same as clean                   | first two  |
| shake   | plain 5, on looking 2, guessed 1 | plain 4, on looking 4 | plain 4, on looking 4            | on looking 6, guessed 2             | second two |

**The levels' words follow from that:**

- **Mild:** the spoiling shows beside the clean frame, and the defect stays plain.
- **Moderate:** the defect is plain or seen on looking. A guess is rare: 2 of 8 for dim.
- **Severe:** the defect is mostly seen only on looking, and is often guessed or lost (dim). Noise is the exception: on the last round's eight pictures the defect stayed plain in 9 of 16 judgements. The round before, on four of them, the same level left it plain in 1 of 8, so these words vary from reader to reader by that much.
- **Drops and shake** do not follow these words. Their levels are the share of frames missing and the camera's movement, and the defect in a frame that is there looks as it does when clean.

## The same bytes on every machine

`data/sequences.json` holds the hashes of run 52479693726, at `b24a378`; no line of the generator has changed since. Every runner, and this machine, used Node 26.13.1.

| Run                                            | Runners | Their processors                                                                         |
| ---------------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| 52437709442, seeds keyed by photograph         | 16      | AMD EPYC 7763 ×6, 9V74 ×3, 9V45 ×2; Intel Xeon 6975P-C ×3, Platinum 8573C ×2             |
| 52451024740, seeds keyed by pair               | 16      | Intel Xeon 6975P-C ×5, 6973P-C ×1, Platinum 8573C ×2; AMD EPYC 7763 ×4, 9V74 ×3, 9V45 ×1 |
| 52479693726, after the review, the hashes kept | 16      | Intel Xeon 6975P-C ×5, Platinum 8573C ×1, 8370C ×1; AMD EPYC 9V74 ×5, 9V45 ×3, 7763 ×1   |

In each run:

- **The sample.** Every runner made the same 100 sequences, the four sheet pictures under all 25 conditions, 11,849 delivered frames, with a hash for every frame. All 100 sequences and all 189,584 frame comparisons were the same on all 16 runners.
- **The full hashes.** The shards' hashes of those 100 sequences equal the sample's.
- **Here.** This machine (Linux, ARM) made 25 sequences whose hashes equal the runners': the first sheet picture's 3,663 frames for the first two runs, and the shortest test photograph's for the last, which `npm test` makes.
- **The calibration pictures,** made by OpenCV from the archive, came out byte for byte the same on the three runners that made them, one in each run.

So far floating point forbids nothing. JavaScript does its arithmetic in IEEE 754 doubles with no fused multiply-add, V8 computes `Math.sin`, `Math.cos`, `Math.log`, `Math.exp` and `Math.pow` in its own code rather than the platform's, and the decoder and the JPEG round trip are integer arithmetic. Two things are not verified:

- **Another JavaScript engine.** Firefox and Safari compute those functions their own way, and a page there may differ from Node by a level in some pixels. It does not matter for the evaluation, whose frames are Node's and checked by hash; the page's sliders need the same functions, not the same bytes.
- **Another Node version,** which could change V8.

## How it is stored, and what it costs

- **In the repository:** the seeds' rule (in code), and `data/sequences.json`, 2.5 MB: for each of the 800 photographs its key, its file's SHA-256, its number of frames, and for each of its 25 conditions the frames delivered and the sequence's SHA-256. That hash covers each delivered frame's index, time and pixels, then the truth of every frame: index, time, drop, and each box's upright form, corners and share in view. Also `data/sequence-sources.json`, OpenCV's SHA-256 of each pack picture's decoded pixels.
- **Not stored: the frames.** A sequence is 110 frames at the median, of 2.76 MB raw each, some 300 MB. All 20,000 sequences are 2,301,375 frames, of which 2,250,947 are delivered, 6.2 TB raw. A consumer makes them when it needs them and checks them against the hash.
- **The time to make one frame,** on one process alone, the median over the 16 runners of run 52479693726:

  | Condition           |                           ms a frame |
  | ------------------- | -----------------------------------: |
  | clean, drops, shake |                             22 to 23 |
  | glare               |                                   50 |
  | jpeg                |                             56 to 58 |
  | dim, noise          |                             67 to 68 |
  | motion              |                             85 to 92 |
  | defocus             | 82, 94, 121 (mild, moderate, severe) |

  Dim and noise took about 90 ms before the random source kept its state as 32-bit integers.

  A sequence takes from about 2.5 s (clean) to 13 s (severe defocus), and the runners differ by up to a factor of two.

- **The whole set:** 54 process-hours with four processes on each runner, 41 to 93 minutes of wall time on 16 runners at once.
- **What entry 7 can afford.** These are times to make frames alone, before any inspector runs.
  - **The nightly job:** the test set's 10,000 sequences are about 27 process-hours. That is some 45 minutes for 16 runners, up to the slowest, or 90 for eight. One runner with four processes would need about seven hours, over its limit of six.
  - **A pull request:** the subset of 80 photographs with all 25 conditions is 2,000 sequences, 5.6 process-hours or about 1.4 hours on one runner, far over the plan's 15 minutes for the `evals` job. Entry 7 must take fewer photographs or fewer conditions per pull request, or keep the made frames from the nightly job, compressed and checked against their hashes.

## Calibration and test

- **Test:** the 400 test pictures of `data/pack/`, 50 normal and 50 anomalous per category, each once for each of 25 conditions: clean and eight kinds at three levels. 10,000 sequences.
- **Calibration:** the 400 calibration pictures of the manifest, made from the archive by `npm run dataset -- calibration` the way the pack is made (longest side 1,024 px, JPEG quality 75) into `data/extracted/calibration/`, and each once for each condition. 10,000 sequences.
- **Never shared:** no photograph (the split keeps them apart), no path and no seed, because every seed names its set. A test holds all three apart, and one of the broken generators shares them and is caught.
- **The pull-request subset of entry 7:** within each category and label, the test pictures in the order of the SHA-256 of `kickout-lane-subset-1:<id>`, the first 10. That is 40 normal and 40 anomalous pictures, each with all 25 conditions, listed in `data/sequences.json` under `subset`. Entry 7 may take a different number from the same order, never another order.

## The trivial reader

`PYTHONPATH=jobs/src uv run python -m kickout_lane_jobs.sequences reader` writes `data/sequence-reader.json`, on run 52479693726's 20,000 sequences.

- **The probe** is entry 2's: ridge on the numbers and their squares, five folds by photograph, with partners and one-scene groups in one fold.
- **The shuffles:** each figure stands beside the 95th percentile of the same probe on 50 shuffles of the labels. An asterisk marks a figure above it.
- **The features,** in sets:
  - the path;
  - the length (frames, and frames delivered);
  - the sizes;
  - the noise strength, which is every per-sequence figure of the degradation, its spot, drops and shake included;
  - the source file's size;
  - all of these together;
  - and apart from them, the mean and spread of each colour in a ring 8 px wide round the frame's border, over every delivered frame.

These figures are counted on synthetic sequences:

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

**Normal against anomalous,** in each category and condition: 100 cells of 50 normal and 50 anomalous pictures, each picture's sequence counted once.

| Features                       | Median AUROC | Range     | Cells above their shuffles | Clean: candle, capsules, cashew, PCB1 |
| ------------------------------ | -----------: | --------- | -------------------------: | ------------------------------------- |
| path                           |         0.50 | 0.49–0.50 |                   0 of 100 | 0.49, 0.50, 0.50, 0.50                |
| length                         |         0.50 | 0.50–0.51 |                   0 of 100 | 0.51, 0.50, 0.50, 0.50                |
| sizes                          |         0.50 | 0.50–0.52 |                   0 of 100 | 0.52, 0.50, 0.50, 0.50                |
| noise strength                 |         0.50 | 0.48–0.52 |                   0 of 100 | 0.51, 0.50, 0.50, 0.50                |
| file size                      |         0.63 | 0.49–0.79 |                  50 of 100 | 0.49, 0.54, 0.79\*, 0.72\*            |
| everything outside the picture |         0.58 | 0.47–0.72 |                  41 of 100 | 0.49, 0.56, 0.67\*, 0.67\*            |
| the frame's border             |         0.75 | 0.53–0.90 |                  92 of 100 | 0.89\*, 0.78\*, 0.80\*, 0.70\*        |
| the degradation alone          |         0.50 | 0.48–0.52 |                   0 of 100 | 0.51, 0.50, 0.50, 0.50                |

- **Nothing the generator draws tells the label.** The path, the length, the sizes and the degradation stay at 0.48 to 0.52 in every cell.
- **What tells it is the photograph.**
  - The source file's size tells cashew (0.79) and PCB1 (0.72), because the anomalous photographs' cloth compresses differently.
  - The frame's border tells all four (0.70 to 0.89 clean), because the photograph's cloth crosses the border as it enters and leaves.
  - Both are entry 2's background, carried into the frames. Name them beside every image-level figure, as entry 2's background figure is.
- **What the first run found.** In run 52437709442 the paths were keyed by photograph, and the reader found them above their shuffles in candle (0.59) and capsules (0.64). Over the four categories their mean was 0.584, above 99 of 100 other draws of the seeds, whose median was 0.500. The largest single difference, candle's drift and PCB1's wobble at 3.0 and 3.2 standard errors, was under the 95th percentile of the other draws' largest (3.29). The seeds hold no label, so it was chance; the pairs now make it impossible.

**Category,** one against the rest on the 400 clean sequences: the sizes, the file size, the border and the length tell the category (0.55 to 1.00), because they are the category's photographs. The path gives 0.53 to 0.57, above its shuffles for capsules only; the degradation alone gives 0.48 to 0.50.

**Condition and level,** clean against each condition and each level against the next, 400 photographs on each side:

- **The path:** 0.50 exactly in all 40 comparisons, because the path is the same.
- **The degradation alone:** 0.97 to 1.00, because the degradation is what a condition is made of.
- **The border:** 0.51 to 1.00. It tells the conditions that change the pixels everywhere (dim, noise, glare, JPEG), and not drops or mild shake.

## Degradations of another hand

`node evals/src/sequences/main.ts another-hand` writes a 320 × 240 crop of each of the four sheet pictures and our output at each level; `PYTHONPATH=jobs/src uv run python -m kickout_lane_jobs.sequences another-hand --out data/sequence-another-hand.json` makes OpenCV 5.1.0's at a like strength and measures both the same way.

| Kind    | OpenCV's at a like strength                                                                     | Same bytes                      |
| ------- | ----------------------------------------------------------------------------------------------- | ------------------------------- |
| jpeg    | `cv2.imencode` at the same quality, then `cv2.imdecode`                                         | all, on all 12 crops and levels |
| defocus | `cv2.filter2D` with a normalised elliptical kernel of the same radius, edges replicated         | all, on all 12                  |
| motion  | `cv2.filter2D` with a horizontal line kernel one pixel longer than the travel, edges replicated | all, on all 12                  |
| noise   | Gaussian noise of the same standard deviation everywhere                                        | no; ours depends on the signal  |

- **JPEG.** The round trip follows libjpeg's colour conversion, downsampling, integer DCT, quantisation, inverse DCT and fancy upsampling, so it equals OpenCV's own encoder and decoder at each quality.
- **Defocus and motion.** The same kernels give the same pixels, so the edges and grey values change exactly as OpenCV's filters change them. Motion blur at a slope other than zero goes through a shear, which OpenCV's kernel does not, and that path was not compared.
- **Noise.** Our noise grows with the signal, so it differs from a flat Gaussian on bright and dark areas. At the same level the spread of the residual stays within 22 % of OpenCV's (13.2 against 16.6 on the bright candle at 18, where clipping at white eats ours; 17.1 against 17.8 on capsules), and neither shifts the mean by more than 3.3 levels.

## The broken generators

`evals/src/sequences/checks.test.ts` runs each check on the real generator, where it must pass, and on a broken twin built in the test, where it must fail. Both halves run in `npm test`. The review of the first fifteen broke the real generator in ten ways of its own; eight of those passed every check. All ten are now among these.

| Broken generator                                                       | Caught by                                                                                                                   |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1. a degradation that begins anew in each frame                        | the lag-one correlation of its per-frame strength, at least 0.9                                                             |
| 2. blur across the motion                                              | the share of gradient kept across and along the motion                                                                      |
| 3. noise from one seed for all sequences                               | the correlation of two sequences' noise, under 0.1                                                                          |
| 4. a level that saturates                                              | the error against the clean picture rising strictly from mild to severe, and severe keeping a correlation above 0.3 with it |
| 5. anomalous photographs always placed lower in the frame              | the parts' height in the frame by label, within 4 standard errors                                                           |
| 6. a frame dropped in every sequence at the same place                 | no frame dropped in 60 % or more of the sequences that drop                                                                 |
| 7. the defect's place shifted by the resize                            | a drawn square's box against its truth box, IoU above 0.9                                                                   |
| 8. a path whose speed depends on the label                             | the speed by label, within 4 standard errors                                                                                |
| 9. a belt that shows the photograph's own cloth                        | the belt's pixels the same under two different photographs                                                                  |
| 10. truth boxes that ignore the rotation                               | the drawn square again, on a tilted path                                                                                    |
| 11. a generator that is not deterministic                              | two makings of a frame equal, with `Math.random` set to throw                                                               |
| 12. calibration and test sharing a seed, a path or a photograph        | the three sets of keys disjoint                                                                                             |
| 13. a blur whose length ignores the speed                              | blur length over the motion in the exposure, within 15 % of 1                                                               |
| 14. dropped frames hidden by numbering the delivered ones again        | the delivered frames' indices against the drops                                                                             |
| 15. a JPEG level that ignores its quality                              | the error rising strictly with the level                                                                                    |
| 16. truth half a pixel off                                             | soft spots found in the frames within 0.1 px of their truth ("The truth against the pixels")                                |
| 17. truth three pixels off                                             | the same                                                                                                                    |
| 18. truth of the frame before, or a time one frame late                | the same                                                                                                                    |
| 19. noise that does not grow with the signal                           | its variance on three flat greys, within 5 % of the formula's                                                               |
| 20. the same noise in every frame                                      | the correlation of two frames' noise, under 0.1                                                                             |
| 21. noise that wraps round at white                                    | no pixel of a white area more than six standard deviations below white                                                      |
| 22. JPEG before the noise, or any two neighbouring steps changed about | the frame equal, byte for byte, to the steps applied in the stated order                                                    |
| 23. drops one by one, without bursts                                   | the mean burst within a tenth of 1.3, 1.9 and 3.1 frames                                                                    |
| 24. dim light that only darkens                                        | the mean and variance of three flat greys after it, within 5 % of the formula's                                             |
| 25. paths and shapes keyed by photograph, or shapes by level           | one path seed and one shape seed for each pair in 399 pairs, and for the three levels of a kind                             |
| 26. a shutter open longer than a frame                                 | the exposure at most 1 in every frame of severe motion                                                                      |

The checks also hold the page's other pairs of place and moment (the table in "The truth against the pixels").

**What still passes:** a truth wrong by less than a tenth of a pixel; a pack box that misses its part, which entry 2 judged by eye; and any change that all of these allow and that touches only photographs other than the one whose sequences CI remakes.

**What CI remakes.** Since entry 7 the `evals` job makes 288 sequences under all 25 conditions and compares each with its hash in `data/sequences.json`; it is red when one is missing, wrong, made twice or not asked for. The nightly run does the same with all 10,000 test sequences and the 400 clean ones of calibration ([evals/harness.md](evals/harness.md)). Before that, two tests remade the 25 sequences of one photograph.

## What later entries must know

- **Entry 5, the camera probe kit.**
  - **The JPEG decoder is ours and is meant for the pack's files.** Node has no image decoder without a package, and a browser's own may differ from it in the last bit, which would change every hash. It refuses in words a progressive file, a 4:2:2 file and anything that is not a JPEG. It decodes a file that is cut short, or has a flipped byte, without a word and with wrong pixels, and it ignores an EXIF turn. CI holds it on eight pictures, all written by one encoder. Give it no phone photograph: let the browser decode that, or first refuse a scan that ends early and an EXIF orientation other than 1.
  - Its sample video can be these frames: `frameAt` gives each frame as RGB, and `evals/src/sequences/png.ts` writes PNG. Nothing here writes a video file.
  - Its frame statistics can be read on the sheets' levels: Laplacian variance falls with defocus and with motion blur, and mean brightness falls with dim light as light^0.7.
  - Entry 8 may set the ranges again from the G0 clips (plan section 4). The anchors are in `ANCHORS`, and a test holds them, so a change is deliberate.
- **Entry 7, the harness.**
  - All hashes were made again after the first version of this entry; a threshold or a frame kept from run 52451024740 or before is stale.
  - `data/sequences.json` names each photograph by its pack `id`, which holds the label. Keep the file from the inspector, as the pack's labels are kept.
  - CI's own hash test covers one photograph. A pull request that makes its subset should compare those hashes as it goes; they are a tenth of all.
  - Every mild level shows beside the clean frame, except drops'. There is no control level that nobody sees.
  - The unit is the test photograph, with 25 sequences each, paired: one path per photograph, and one shape per photograph and kind.
  - Take the subset by the rule in "Calibration and test", from `data/sequences.json`.
  - Make the frames when needed and compare each sequence's hash with `data/sequences.json`: a different hash means different frames, not noise.
  - Making frames alone costs about 27 process-hours for the test set, and about 1.4 hours on one runner for the subset with all 25 conditions ("How it is stored, and what it costs"). The pull-request job cannot make the whole subset in 15 minutes.
  - The trivial reader's figures stand beside every image-level figure, as the background's figure does (entry 2).
- **Entry 9, the frame scheduler.** Frames come with a time in µs on a clock of 30 a second, and a dropped frame leaves a gap, never a renumbering. A frame is 1280 × 720 RGB. `frameAt(plan, scaled, boxes, index)` makes any frame on its own, in any order.
- **Entry 10, the quality gate.**
  - Calibrate on the calibration set only.
  - **The photograph's cloth tells the label.** The gate reads brightness, Laplacian variance and frame difference over frames that carry the cloth, and the cloth differs between normal and anomalous photographs, so the share it holds back may differ by label. Print the held-back share for normal and anomalous pictures side by side, with the trivial reader's figure for the frame's border beside it.
  - What the readers saw, level by level, is in the table above. Every mild level but drops' shows beside the clean frame.
  - "Too dark" is dim; "blurred" is motion or defocus; "moving" is shake or motion. A part under 64 px wide is "too small": 179 of the test pictures' 2,455 part boxes are, all capsules.
  - Glare lifts the whole frame by a fifth of its strength, so "too bright" has a cause here.
- **Entry 15, the locator.**
  - The belt is the same in every frame of every sequence, RGB 70, 72, 74 with a noise of −3 to +4, and it tells nothing.
  - The photograph's edge shows on it in every frame, and a locator must not take that edge for a part. The cloth must be read from the photograph, not from the frame's border (spike S1).
  - The truth boxes are the pack's, so a PCB1 box often leaves the pins out and touching capsules share one box (entry 2).
  - Score against the truth's upright box. The share in view is that of the turned box, and says when a part is cut by the frame's edge.
  - The boxes stand within 0.02 px of the pixels ("The truth against the pixels"), so an error above that is the locator's or the pack's.
- **Entry 16, end-to-end.**
  - Every figure stands under the sentence of plan section 1 for synthetic results.
  - Comparisons between conditions are paired by photograph.
  - A multi-frame gain is a gain under this noise model, because the frames of one sequence share their content.
  - Name the trivial reader's figures beside the image-level ones, and the background's figure as entry 2 asks.

## Commands

- `node evals/src/sequences/main.ts hash --set test|calibration|all --shard <i> --of <n> --out <file>`: make every sequence of a share of the photographs, with its hash, its time and the reader's features.
- `node evals/src/sequences/main.ts sample --photos <k> --out <file>`: the sample with a hash for every frame.
- `node evals/src/sequences/main.ts merge --out data/sequences.json --features <file> <shards…>`: the hashes into `data/sequences.json`, the features apart.
- `node evals/src/sequences/main.ts sheets` and `another-hand`: the sheets, and the crops for the comparison.
- `PYTHONPATH=jobs/src uv run python -m kickout_lane_jobs.sequences reader|another-hand|sources --out <file>`: the trivial reader, the comparison with OpenCV, and OpenCV's decoded pixels of the pack (`data/sequence-sources.json`).
- `npm run dataset -- calibration`: the calibration pictures, from the fetched archive.
- `.github/workflows/sequences.yml`: the calibration pictures and every sequence's hash on GitHub's runners, by hand.
