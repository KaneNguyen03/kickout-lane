# The verifier

Plan entry 13. The question: **what does a crop of a part say about the part, and has whoever says it learned the defect or the photograph?** Two mistakes matter: a ratio that has learned the photograph and not the defect, and one that claims more than it knows.

The verifier is statistics of normal parts on the features of a small network that was trained on other pictures, timm's `mobilenetv3_small_100.lamb_in1k` with the weights that S1 pinned. Nothing here is trained by gradient. It answers a crop with a **ratio** and the place of the defect, or with **"not a known part"**; entry 12's machine ([evidence.md](evidence.md)) makes the verdict of several such answers.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The rule

1 January 2027, 14:32 UTC. Pushed before the first fit and before any count with the verifier or the light pointer. What had been seen by then stands at the end of the rule. The coordinator decided what is marked so.

### Who learns from what

| What                                    | Learned from                                                                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| the statistics of good parts            | the fit's normal pictures, four of five: 900 candle, 502 capsule, 400 cashew and 904 board pictures before the fifth is taken off |
| the limit of "not a known part"         | the fifth of them that the statistics have not seen                                                                               |
| the setting, one of ten                 | calibration: 50 defective and 50 normal pictures a category                                                                       |
| the ratio, two numbers a category       | calibration                                                                                                                       |
| the bar for the word PASS, read not set | calibration                                                                                                                       |

**No picture of calibration is left that has seen neither setting nor ratio, so every figure of calibration comes from five folds.** A defective picture, its normal partner and their duplicates lie in one fold (seed `kickout-lane-verifier-folds-1`). Setting and ratio are found on four folds, and the fifth is read with them. What is frozen is found on all five.

**If the folds choose different settings, the smallest of those chosen is taken,** and there is no further count (coordinator).

### The crop

Changed in part below, in "The one change".

- A **square** round the middle of the part's box. Its side is the longer side of the box and a margin of 0.1 or 0.2 of that on either side. Nothing is stretched. Where it leaves the picture, the picture's edge is repeated.
- It is brought to 224 × 224 by the core's own `resample`, which weighs an area when it shrinks and two neighbours when it grows. The browser will use this code and not the canvas's scaling (coordinator).
- Cells whose middle lies inside another tracked part's box, and not inside the part's own, count for nothing.
- **Boards** are turned pins down, by the manifest's `turned` for the fit. Everywhere else the turn is read from the crop by the manifest's two numbers, `pins`.
- **Frames, not stills.** The fit's pictures go over the same belt as calibration's, with paths from the seed `kickout-lane-fit-1`: three frames a picture, in which its parts are whole. Each part is seen at its own size and at a smaller one, drawn between 64 px and its own, and turned as far as the belt turns it, up to 4.5 degrees.

### The ten settings

The first list. The second is in "The one change" below.

All 88 features of stages 1 to 3 (16, 24 and 48), none drawn by lot.

| Name         | Map     | Statistics                                         | Margin     | Size at 16 bits |
| ------------ | ------- | -------------------------------------------------- | ---------- | --------------- |
| a14-1, a14-2 | 14 × 14 | one mean and one covariance for the whole category | 0.1 or 0.2 | 0.01 MB         |
| a28-1, a28-2 | 28 × 28 | the same                                           | 0.1 or 0.2 | 0.01 MB         |
| b14-1, b14-2 | 14 × 14 | a mean for each cell, one covariance               | 0.1 or 0.2 | 0.04 MB         |
| b28-1, b28-2 | 28 × 28 | the same                                           | 0.1 or 0.2 | 0.15 MB         |
| c14-1, c14-2 | 14 × 14 | a mean and a covariance for each cell              | 0.1 or 0.2 | 1.6 MB          |

Smallest is first in this table, and of two margins the smaller. A finer stage is averaged to the map, a coarser one is drawn out between its cells. A covariance gets 0.01 of its mean variance added on the diagonal. A cell's unlikeness is its Mahalanobis distance, the map is smoothed by a Gaussian of one cell, and **the score of a crop is its highest cell.**

**The number that chooses** is the mean of what the category's gates look at, pointing alone: the share of the 50 defective pictures whose one point lies on a defect by entry 7's rule, as if every part were failed, and for candles and capsules the share within the photograph. It is read on clean belts at 173 ms, on right boxes. **The smallest setting wins whose loss to the best is under one standard error of that difference,** over pictures. Every category chooses for itself.

**Then one question, and no other:** statistics from clean frames, or from clean ones and ones spoiled by a mild or moderate condition, drawn for each picture. The second is taken if it gains more than a standard error over the 16 conditions and loses less than one on clean belts. Eleven settings in all.

### The ratio

Two numbers a category, a slope and a height, turn the score into the logarithm of how much likelier the crop is from a defective part than from a good one. Both sides weigh alike, and every picture within a side. They are fitted on clean frames and on those of the 8 mild and the 8 moderate conditions together, each condition weighed alike.

- **Candles and capsules:** defective parts against the good parts of the same photographs.
- **Cashews and boards** have no good part in the same photograph, and photographs of the two labels were taken in other sessions ([data.md](data.md), "The background"). So the good side is **the same photograph without the defect:** the cells of the defect's box and two cells of the 28 × 28 map round it are left out, and the highest of the others is the score.

Two checks go with that (coordinator):

- **The hole alone.** The highest of all cells is never lower than the highest of fewer. So the same hole, in size and place, is left out of the normal partner, which has nothing in it. What ratio and what AUROC that gives is the nought from which the real one is read.
- **What the defect does to the cells outside it.** The backbone weighs its channels by the whole crop, so a defect reaches every cell. In every defective cashew and board the defect is painted over with what lies round it, and the page says how far the other cells move.

**Three comparisons without any defect,** each of which should give an AUROC of 0.5: the good parts of defective pictures against those of normal ones (candles, capsules); defective pictures without their defect against normal ones (cashews, boards); and the 19 cashews of calibration from the rare session after picture 462 against the other 31. If one is over 0.6, the score knows the session and the page says so first. **For candles or capsules no figure that sets parts of different photographs against each other is then printed, here or on the site or the scorecard, and the gate within the photograph alone speaks** (coordinator). For cashews and boards the page says in any case that the verifier points at a defect in so many of 50, and not that it tells a broken one from a whole one.

### The place of the defect

A square of 0.3 of the part's sides round the middle of the highest cell, in the part's own box. No outline of the heat, and nothing to fit. Reckoned for peaks that lie anywhere: three of 4, 6 and 8 looks agree in 0.01, 0.04 and 0.10 of parts. A false peak does not lie anywhere, so what is counted is how often the peaks of a good part agree in three looks, and how often those three are all called bad.

### "Not a known part"

A defect is strange in a few cells, another thing in most. The word comes from the **median cell** of the part's box, when it is over the limit that 0.005 of the looks at the held-out fifth of the fit pass. It is tried on boxes on nothing and round two parts as entry 11 bends them, parts of the three other categories, boards upside down, belt and cloth alone, and drawn fingers over a third to two thirds of a part, which are no hand. Printed are the share of looks that say so, and the good and the defective parts that are thrown out.

**A nut lies any way** (coordinator). For candles, capsules and cashews the looks are made again with the part turned by 90 and 180 degrees. If the setting that wins cannot bear it, the page says which way a part has to lie.

### What is printed of calibration

Every figure by category, held out, with its count; a mean of the four never alone.

1. **Right about a part, first** (coordinator). Of the parts whose sum of ratios reached either side by entry 12's machine, how many were what it said: by category, by the defect's least side (to 0.05, 0.1, 0.2, more) and by the number of looks. If it gets worse with more looks, the page says so before anything else.
2. **The two gates of entry 7,** with the machine's own words, and pointing alone beside the light pointer's on the same pictures, with the paired difference and its interval. Within the photograph the paired difference to the light reader. A part's score is its mean ratio before the clip, since the sum ties at the clip.
3. **Wrong in all its looks:** the share of defective parts that are wrong in every look, by category and least side, and how much of the ratio's spread lies between parts.
4. **Right about a look:** of looks that say 1.5, how many were right, by condition. At least 0.82 should be.
5. **Hits by size:** the part's own size, and 160, 115 and 80 px; for cashews the 115 px of the phone's sheet by name.
6. **Good and worthless:** chance; the same peaks dealt out among the category's other pictures; the cloth outside the part painted over with its median; hits on the mask itself beside hits by entry 7's box.
7. The comparisons without a defect, the hole alone, and what the defect does to other cells, before the ratio of cashews and boards.

### The bar for the word PASS

Decided by the coordinator. **The site says PASS for a category only if at most 0.10 of its defective parts that get a verdict are passed,** read on the held-out folds, at each of the three sums (173 ms with one crop, 223 ms with two, 30 frames a second with two), on clean belts and under each of the 16 mild and moderate conditions. The worst of the 51 counts, with its coverage beside it. It is a judgement and not a finding: 5 of 50 has an interval up to 0.21. Calibration fixes it before the look at test; test can take the word away and never give it back. What such a category is called on the screen is Kane's to see in entry 18. In the machine nothing changes.

### The light pointer

It knows lightness and colour and nothing else, and it is the strongest that can be built on calibration. It gets the same pictures, crops and statistics as the verifier, so that only the features differ: five numbers a cell of a 28 × 28 map, those of the recipe in [evals/harness.md](evals/harness.md). Ten candidates:

| Candidate                                                                                                        | Learned from          |
| ---------------------------------------------------------------------------------------------------------------- | --------------------- |
| the review's recipe, to show that the pictures are read as the review read them (29, 22 and 20 of 50)            | calibration's normals |
| the plainest tilted reading in its old form (39, 35 and 31 of 50)                                                | calibration's normals |
| the statistics a, b and c on the five numbers, c at 28 × 28 since five numbers weigh little, margins 0.1 and 0.2 | the fit               |
| the brightest and the darkest spot of a part, entry 7's blind pointers                                           | nothing               |

The strongest of each category by hits on calibration is taken, the first of two as strong, and pushed with its hash before the verifier is fitted. Its hits are of pointing alone, for it fails every part. It has no gate. The hits are read on every look at 173 ms, as the verifier's are. (The last two candidates were added at 14:57 UTC, after two runs: the other eight hit at most 4 of calibration's 50 capsule pictures, and the harness page says that the brightest spot had hit 0.16 of test's. A rival that is known to be stronger may not be left out.) **"More than light and colour" is claimed from the paired difference to it on test, where its interval lies above nought, and from nothing else.**

### What a missed gate means, and a run that breaks off

- **A missed gate takes the category's claim,** by an amendment of the plan. Nothing is fitted again after the look.
- **A run that breaks off** before it has printed a figure of test is started again with the same hashes, and the log says so. Once a figure is out, it was the look.
- **Every run stands in the log** with its number. Seeds are fixed. A second run of a stage needs its reason written before it.
- Crops, and maps from which a crop could be made again, stay on the runner. What is uploaded is statistics, scores and peaks (coordinator).

### What one look at test prints

Nothing else is counted there.

| What                                                                                                                       | Where                                                                        |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **the answer of a category:** the gate of the peak, and for candles and capsules the gate within the photograph            | clean, 30 frames a second with two crops, right boxes                        |
| pointing alone, the light pointer's, and their paired difference; within the photograph the difference to the light reader | the same                                                                     |
| defective parts passed and good parts failed of those with a verdict, and those without                                    | clean and the 16 conditions, the three sums, right boxes; clean on bent ones |
| right about a part by least side and number of looks; right about a look                                                   | the same                                                                     |
| hits by size                                                                                                               | clean, 173 ms, right boxes; own size, 160, 115 and 80 px                     |
| the three comparisons without a defect                                                                                     | clean, 173 ms                                                                |
| good and defective parts called "not a known part"                                                                         | clean and the 16 conditions, 173 ms                                          |
| the AUROC of whole pictures beside the background's figure                                                                 | clean                                                                        |

### The order

1. This rule, pushed.
2. The light pointer, pushed with its hash.
3. The crop, the fit, the looks at calibration, the choice.
4. Calibration's figures and this page.
5. One reading by people who have not seen the design, and one round of mends.
6. The freeze: the statistics, the ratio, the crop, the settings, the pointer, and all code that reads or counts.
7. The coordinator's word, and one run on test. After it only words change.

### The one change

1 January 2027, 16:05 UTC, pushed before the code of it and decided by the coordinator. **Calibration had been seen when this was written,** the first list of ten settings with its figures and a walk between two light readings, both below. So the folds no longer guard against everything, and test is the judge. After this nothing in the crop, the map or the statistics moves again, whatever comes out.

**What had been seen.** The first list lost to the light pointer in every category: 33 candles (0.913 within the photograph), 1 capsule, 13 cashews and 12 boards of 50 for its 35, 4, 34 and 29. The one point of a picture lay beyond the frame, where the crop repeats its edge, for 6 candles, 40 capsules, 18 cashews and 25 boards (c14-1), and in belt or cloth for 6, 3, 9 and 8 more. The walk, with the five light numbers alone, says what the rest is:

- **The pictures.** From the fit in place of calibration's normal pictures the boards lose 11 of 50 and the cashews 4, more than a standard error each (3.3 and 2.8). The fit has none of the cashews' rare session and 118 of 904 boards pins down.
- **The covariance.** In full, and not each number's spread alone, it gives the boards 11 back.
- **The crop.** The square costs 4 candles, 4 capsules, 3 cashews and 13 boards against the part's own box, each more than a standard error.
- **Smoothing** costs 6 cashews when the fit teaches, and nothing beyond a standard error when both sources do. **The smaller sizes** and leaving the partners out cost nothing.

The whole walk, on every look at 173 ms at 50 defective pictures a category, right boxes, clean belts, a verdict on every one. Each step is the one before it with one thing changed, unless it says otherwise; "8" is the reading on the verifier's square crop, where the walk ends. `evals/results/verifier/light-walk.json`, run 53162491851.

| Light alone: hits of 50, the change by this step and its standard error | candle       | capsules    | cashew       | pcb1          |
| ----------------------------------------------------------------------- | ------------ | ----------- | ------------ | ------------- |
| the plainest reading, as it was chosen                                  | 35           | 2           | 34           | 30            |
| partners left out                                                       | 35: 0 (0.0)  | 2: 0 (0.0)  | 34: 0 (0.0)  | 28: -2 (2.0)  |
| frames of the belt for tilted stills                                    | 39: +4 (1.9) | 2: 0 (0.0)  | 32: -2 (1.4) | 28: 0 (3.2)   |
| the fit for calibration's normals                                       | 38: -1 (1.0) | 2: 0 (0.0)  | 28: -4 (2.8) | 17: -11 (3.3) |
| smaller sizes too                                                       | 37: -1 (1.0) | 2: 0 (0.0)  | 29: +1 (1.0) | 17: 0 (0.0)   |
| the full covariance                                                     | 37: 0 (1.4)  | 3: +1 (1.0) | 32: +3 (1.7) | 28: +11 (3.3) |
| smoothed                                                                | 37: 0 (1.4)  | 4: +1 (1.0) | 26: -6 (2.3) | 26: -2 (2.8)  |
| the square crop                                                         | 33: -4 (1.9) | 0: -4 (1.9) | 23: -3 (2.2) | 13: -13 (3.7) |
| both sources, pooled, after 3                                           | 38: -1 (1.0) | 2: 0 (0.0)  | 32: 0 (2.0)  | 17: -11 (3.3) |
| the square crop, straight after 4                                       | 29: -9 (2.7) | 0: -2 (1.4) | 23: -5 (2.5) | 12: -5 (4.5)  |
| and then the full covariance                                            | 28: -1 (1.7) | 1: +1 (1.0) | 28: +5 (2.1) | 21: +9 (3.7)  |
| 8 from calibration's normals                                            | 33: 0 (0.0)  | 0: 0 (0.0)  | 30: +7 (2.5) | 19: +6 (2.7)  |
| 8 from both, pooled                                                     | 33: 0 (0.0)  | 0: 0 (0.0)  | 23: 0 (0.0)  | 14: +1 (1.0)  |
| 8 from both, alike                                                      | 33: 0 (0.0)  | 0: 0 (0.0)  | 28: +5 (2.1) | 17: +4 (1.9)  |
| 8 at the own size alone                                                 | 33: 0 (0.0)  | 0: 0 (0.0)  | 23: 0 (0.0)  | 14: +1 (1.7)  |
| 8 with each number's spread                                             | 32: -1 (1.0) | 0: 0 (0.0)  | 20: -3 (1.7) | 10: -3 (1.7)  |
| 8 not smoothed                                                          | 29: -4 (1.9) | 1: +1 (1.0) | 28: +5 (2.1) | 20: +7 (3.2)  |
| both sources, alike, in place of 4                                      | 38: 0 (0.0)  | 2: 0 (0.0)  | 33: +5 (2.1) | 23: +6 (2.7)  |
| 6 from calibration's normals                                            | 38: +1 (1.0) | 4: +1 (1.0) | 35: +3 (3.0) | 34: +6 (2.7)  |
| 6 from both, alike                                                      | 37: 0 (0.0)  | 4: +1 (1.0) | 34: +2 (2.4) | 31: +3 (1.7)  |
| and then smoothed                                                       | 38: +1 (1.0) | 4: 0 (1.4)  | 33: -1 (1.7) | 32: +1 (3.0)  |

**What changes:**

1. **A cell counts only where there is picture, inside the part's box and one cell of the 14 × 14 map round it.** The margin stays in the crop for what the cells see.
2. **The fit's frames come from a part's whole way.** Of eight frames spread evenly over the way of the photograph, a part is taken in the first, the middle and the last of those that show it whole.
3. **The wide margin goes.** In its place stands a second crop: **the part's box** with 0.1 of its width and its height round it, stretched to the square.
4. **The statistics learn from the fit and from calibration's normal pictures, and the two weigh alike,** in every cell, whatever their numbers. So does the light pointer. In the folds the normal pictures of the fold that is read are left out of the statistics, for both.
5. **The plain form joins the list,** p: a mean and each number's own spread for each cell, no smoothing.
6. A covariance gets 0.01 of each number's own variance on its diagonal, and no longer of their mean, so that numbers of any scale can stand in one statistic.

**Twelve settings,** the smallest first, and of two crops the stretched one: a14, a28, b14, b28, p28 and c14, each on the part's box and on the square. Then **three questions** for the setting that was chosen, in this order, each answered by the number that chose, and each changing something only if it wins by more than a standard error. Fifteen settings in all.

1. Statistics from clean frames, or from clean and spoiled ones (as above: a gain over the 16 conditions, no loss on clean belts). Until it wins: clean.
2. From a part at both sizes, or at its own alone. The number is the mean of the hits at the own size and at a small one: for cashews the 115 px of the phone's sheet, and for the others the same third of their size, 76, 64 and 187 px for candles, capsules and boards. Until it wins: both.
3. The 88 features alone, or with the five light numbers beside them in the same statistic. Until it wins: alone.

The folds go through all of it, and the page prints what each fold answered. If they disagree on a question, nothing changes there.

**The light pointer is chosen anew,** among its ten and the steps of the walk, with the partners left out of what they learned. Its hash changes, before any look at test.

**What a loss means, written before the run.** If the verifier does not beat the light pointer in a category, the coordinator gets the paired difference, and nothing is mended. What then runs in that category, the backbone or light, is decided before the freeze. The first answer of this page says where a map of light and colour does as well.

### What had been seen before

No feature, no score and no peak of the verifier. Of the light pointer the table of the review in [evals/harness.md](evals/harness.md). From the manifest's boxes of the fit and of calibration, and from nothing of test:

- Nine tenths of a defect lie inside the crop for 0.80 of the capsules' defects without a margin, 0.88 with 0.1 and 0.94 with 0.2; for the three others for 0.97 or more, and 0.99 with 0.1. A neighbour's box comes into 0.60 of the capsules' crops at 0.1 and into 0.87 at 0.2.
- The defect's least side is under a tenth of the part for 33 of 50 cashews, 27 of 50 boards, 18 of 56 candles and 9 of 50 capsules.
- A part's longer side on the belt is 227, 142, 343 and 558 px at the median (candle, capsule, cashew, board). Under the phone's sheet a cashew has 115 px.
- None of the fit's 400 cashews is from the rare session, and 19 of calibration's 50 normal ones are. 118 of the fit's 904 boards lie pins down, and 49 of calibration's 50 normal ones.

**What is expected,** so that it can be held against the outcome: capsules miss 0.85 within the photograph; cashews and boards miss the bar for PASS; a wins for capsules, which lie at every angle; the limit of "not a known part" throws out more of calibration's cashews than of the fit's.

## The light pointer that was chosen

**Chosen anew** on 1 January 2027, 16:20 UTC, with the one change of the rule and before the second list was run: `data/light-pointer.json`, SHA-256 `a26045f8ce0352e9204c42e49cefd664298758ae28cd786a38ce70ad496ff573`. It is the strongest step of the walk on the part's own box, the first of two as strong: for candles each number's own spread, learned from calibration's normal pictures on the belt (39 of 50); for cashews and boards the full covariance, from the same pictures at both sizes (35 and 34); for capsules the full covariance, smoothed, from the fit (4). These hits are counted with the partners of a picture's fold left out. The pointer for test learns from all 50 normal pictures of calibration a category, or from the fit. **No reading of light points at a capsule's defect,** so to beat it there says little.

Before the change it was another: the plainest reading for candles, cashews and boards (35, 34 and 29), SHA-256 `b409695f8b86c9da93d356891253cb2820bae2f403b8df1b2af040dd7c7192de`, chosen from the ten below and made by run 53155867138. Those 35, 34 and 29 were counted on pictures whose normal partners it had learned from. Leaving the partners out costs it nothing for candles and cashews and two boards.

| Hits of 50 on calibration, clean: on every look at 173 ms / on one middle frame | candle  | capsules | cashew  | pcb1    | Within the photograph, candle / capsules |
| ------------------------------------------------------------------------------- | ------- | -------- | ------- | ------- | ---------------------------------------- |
| light-a-1                                                                       | 2 / 1   | 0 / 1    | 8 / 9   | 8 / 8   | 0.558 / 0.407                            |
| light-a-2                                                                       | 0 / 1   | 4 / 4    | 7 / 7   | 7 / 7   | 0.447 / 0.426                            |
| light-b-1                                                                       | 7 / 10  | 1 / 4    | 10 / 10 | 8 / 8   | 0.642 / 0.457                            |
| light-b-2                                                                       | 3 / 3   | 2 / 5    | 9 / 9   | 8 / 8   | 0.648 / 0.449                            |
| light-c-1                                                                       | 33 / 32 | 0 / 1    | 23 / 24 | 13 / 19 | 0.900 / 0.510                            |
| light-c-2                                                                       | 30 / 30 | 0 / 1    | 18 / 22 | 5 / 13  | 0.878 / 0.467                            |
| the brightest spot                                                              | 4 / 5   | 4 / 4    | 9 / 9   | 5 / 4   | 0.502 / 0.606                            |
| the darkest spot                                                                | 2 / 3   | 3 / 3    | 2 / 2   | 9 / 11  | 0.515 / 0.459                            |
| the plainest                                                                    | 35 / 36 | 2 / 2    | 34 / 34 | 29 / 30 | 0.893 / 0.538                            |
| the recipe                                                                      | 28 / 28 | 3 / 3    | 22 / 23 | 17 / 19 | 0.810 / 0.608                            |

The ten were read on 50 defective pictures a category, right boxes, clean belts, a verdict on every one. The review's recipe comes out at 28, 23 and 19 on one middle frame, where the review has 29, 22 and 20, and its plainest reading at 36, 34 and 30 for 39, 35 and 31. The best of ten flatters itself on calibration, which makes it the harder rival there; on test it has no such help.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
