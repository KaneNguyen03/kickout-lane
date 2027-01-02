# The tracker

Plan entry 11. The question: **does a part keep its number from the first frame it is seen in until it leaves, and do the crops go to the parts that can still get a verdict?** Entry 12 builds its evidence on these numbers. A part that is lost and found again needs three or four new views; two parts under one number give a verdict on a part that nobody saw.

No locator exists yet, and no verifier did when this was written. The boxes come from the truth, as they are and bent on purpose, and the eye behind the crops is always right. Every figure is from **calibration** unless it says that it is drawn, 400 photographs: 400 candles, 1,837 capsules, 100 cashews and 100 boards. **Test,** 400 other photographs, was read once, after everything was frozen (run 53087250167 on `5f94bd3`). In the answers the figure of test stands in square brackets beside each number. [The rule](#the-rule) below was pushed before there was a tracker. It was changed after that, 15 times in what a tracker does and besides in how one is chosen and in what is counted; each change stands there with what had been seen by then. This page is of the third tracker that was frozen: readers found a fault in the first, and in the second the cause of its worst figures. By the rule as it was first pushed no tracker would have been taken: it was changed after its outcome had been seen. **Calibration has been looked at so often by now that its figures are those of a tracker fitted to it.**

## The answer

1. **On an evenly running belt with right boxes every one of the 2,437 parts keeps its number,** at 30, 7.5 and 6 frames a second [2,455 / 2,455 / 2,455 of 2,455]. With boxes bent in four ways it is 0.89 (capsules at 6 frames a second) [0.88, capsules at 7.5] to 0.99 [0.995] of a category's parts at those rates. **At a phone's own sums it is less:** at 173 ms a frame 0.85 (capsules) [0.86, capsules] to 0.95 (candles) [0.94, candles], at 223 ms 0.81 (candles) [0.83, candles] to 0.92 (cashews) [0.89, boards], and still every part or 0.999 of them on right boxes [the lowest 1.000 / 1.000]. The two simple trackers beside it, IoU without prediction and the nearest centre, keep 0.01 [0.01] and 0.05 [0.05] of the capsules at 6 frames a second on right boxes, and 0.00 [0.003] and 0.01 [0.01] on bent ones.
2. **Under severe shake at 7.5 and 6 frames a second it holds for nearly all capsules on right boxes and for fewer than four in five on bent ones.** Of 1,837 capsules [1,855] 0.97 [0.97] keep their number at 7.5 frames a second with right boxes and 0.98 [0.98] at 6; with bent boxes 0.78 [0.78] and 0.79 [0.81]. At a phone's own sums of 173 and 223 ms it is 0.96 [0.97] and 0.94 [0.97] with right boxes and 0.72 [0.73] and 0.69 [0.72] with bent ones. On right boxes 0.01 [0.002] and 0.01 [0.004] of them share a number with another part, 11 each time [4 and 8], on bent ones 0.10 [0.11] and 0.10 [0.10], 5 of 192 and 7 of 183 with nothing alone [not in the report]; at 173 and 223 ms 0.01 [0.01] and 0.02 [0.005], and 0.10 [0.12] and 0.14 [0.10]. The quality gate does not stop such a film: at 7.5 frames a second it lets 0.74 of the pictures under severe shake through, and 0.85 of those with capsules ([quality.md](quality.md)); these two numbers are of calibration alone, for test was not read at that rate. Entry 12 has to.
3. **A phone does not inspect capsules.** At its sum of 173 ms a frame and one crop, 0.24 [0.24] of the capsules get enough looks for a verdict. No choice of crops could give more than 0.25 [0.25] of them enough. With a second crop it is 0.36 [0.35] of at most 0.39 [0.39]. Of the candles 0.79 [0.80] get enough with one crop and 1.00 [0.995] with two; cashews and boards all do [the lowest share 1.00]. The plan's 35 % for capsules at 8 frames a second is 0.34 [0.34] here. **The second crop buys looks and costs right numbers as soon as boxes are missed:** on clean belts with bent boxes 63 of 400 candles [57 of 400] share a number at 223 ms, and 5 [7] at 173.
4. **By fair turns a phone would inspect no capsule at all** (0 of 1,837) [2 of 1,855]. On clean belts with right boxes the rule stays within 0.04 [0.05] of what no choice can pass, in every category and at every rate; under severe drops within 0.06 [0.06], and on bent boxes within 0.22 [0.17]. That last gap is of the candles with a second crop under severe drops, and most of it is lost numbers: with the true ones it would be 0.06 [0.06]. For capsules at the phone's sum lost numbers are 0.01 [0.02] of the 0.06 [0.06] between 0.19 [0.19] and 0.25 [0.25].
5. **A part laid in the place of another within half a second can take over its number,** and nothing here can tell. At the camera's rate it always does up to 467 ms, at 7.5 frames a second up to 267 and at 6 up to 333; from there to 367 and 467 it rests on which frames were worked. From 500 ms on it gets its own.
6. **It takes 0.60 ms a frame with 18 parts on the belt and 1.12 at 4× throttle,** the crops included, at the 95th percentile on the slowest of eight runners; on a belt that is shaken anew in every frame 0.28 and 1.34. The plan allows 1 and 2. With 40 parts it is up to 1.04 and 3.65, over both.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## On test

Read once, on 1 January 2027, by run 53087250167 on `5f94bd3`, its first and only attempt, with the files that the plan froze: 400 photographs that calibration does not have, 400 candles, 1,855 capsules, 100 cashews and 100 boards, 50 pairs of each. How the two are read was written down before ([below](#how-calibration-and-test-are-read-beside-each-other)).

- **None of the 23 rows is called different.** In the 15 that have a spread on both sides test and calibration agree within it.
- **Of the eight rows that can never be called different one has a loss: 2 of 400 candles get too few looks with the second crop,** at 223 ms a frame on clean belts with right boxes, where on calibration every one gets enough. In the six others that could show a loss there is none: all 2,455 parts keep their number on clean belts with right boxes at 6 frames a second, and every cashew and board gets its looks at the phone's sum. That is said of these rows and not of the whole report; see below.
- **By fair turns 2 of 1,855 capsules would get enough looks,** where on calibration none does. That is the last of the eight rows, and no loss.
- **Both sets name the capsules, and nobody else, as what a phone does not inspect.**

| Calibration and test side by side                            | On calibration         | On test                | Test less calibration | Different beyond | So the two                |
| ------------------------------------------------------------ | ---------------------- | ---------------------- | --------------------- | ---------------- | ------------------------- |
| 1. Kept, clean, 6 a second, right boxes: candle              | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 1. Kept, clean, 6 a second, bent boxes: candle               | 0.970 (0.953 to 0.985) | 0.980 (0.968 to 0.992) | 0.010                 | 0.031            | agree within their spread |
| 1. Kept, clean, 6 a second, right boxes: capsules            | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 1. Kept, clean, 6 a second, bent boxes: capsules             | 0.894 (0.878 to 0.909) | 0.913 (0.898 to 0.927) | 0.019                 | 0.033            | agree within their spread |
| 1. Kept, clean, 6 a second, right boxes: cashew              | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 1. Kept, clean, 6 a second, bent boxes: cashew               | 0.960 (0.920 to 0.990) | 0.930 (0.880 to 0.970) | -0.030                | 0.088            | agree within their spread |
| 1. Kept, clean, 6 a second, right boxes: pcb1                | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 1. Kept, clean, 6 a second, bent boxes: pcb1                 | 0.950 (0.910 to 0.990) | 0.940 (0.890 to 0.980) | -0.010                | 0.093            | agree within their spread |
| 2. Capsules, severe shake, 7.5 a second, right boxes: kept   | 0.973 (0.957 to 0.985) | 0.973 (0.960 to 0.984) | -0.000                | 0.028            | agree within their spread |
| 2. Capsules, severe shake, 7.5 a second, bent boxes: kept    | 0.785 (0.760 to 0.809) | 0.779 (0.753 to 0.805) | -0.006                | 0.055            | agree within their spread |
| 2. Capsules, severe shake, 6 a second, right boxes: kept     | 0.977 (0.962 to 0.989) | 0.981 (0.974 to 0.988) | 0.004                 | 0.023            | agree within their spread |
| 2. Capsules, severe shake, 6 a second, bent boxes: kept      | 0.795 (0.771 to 0.817) | 0.812 (0.783 to 0.839) | 0.017                 | 0.056            | agree within their spread |
| 2. Capsules, severe shake, 7.5 a second, right boxes: shared | 0.006 (0.001 to 0.012) | 0.002 (0.000 to 0.005) | -0.004                | 0.009            | agree within their spread |
| 2. Capsules, severe shake, 7.5 a second, bent boxes: shared  | 0.105 (0.084 to 0.126) | 0.105 (0.088 to 0.125) | 0.000                 | 0.043            | agree within their spread |
| 2. Capsules, severe shake, 6 a second, right boxes: shared   | 0.006 (0.001 to 0.013) | 0.004 (0.001 to 0.009) | -0.002                | 0.011            | agree within their spread |
| 2. Capsules, severe shake, 6 a second, bent boxes: shared    | 0.100 (0.081 to 0.121) | 0.095 (0.074 to 0.120) | -0.005                | 0.047            | agree within their spread |
| 3. Enough looks at the phone's sum, one crop: candle         | 0.792 (0.757 to 0.828) | 0.800 (0.752 to 0.848) | 0.008                 | 0.092            | agree within their spread |
| 3. Enough looks at the phone's sum, one crop: capsules       | 0.237 (0.223 to 0.251) | 0.238 (0.223 to 0.253) | 0.000                 | 0.032            | agree within their spread |
| 3. Enough looks at the phone's sum, one crop: cashew         | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 3. Enough looks at the phone's sum, one crop: pcb1           | 1.000 (no spread)      | 1.000 (no spread)      | 0.000                 | no spread        | only reported             |
| 3. Enough looks with a second crop, 223 ms: candle           | 1.000 (no spread)      | 0.995 (0.985 to 1.000) | -0.005                | no spread        | only reported             |
| 3. Enough looks with a second crop, 223 ms: capsules         | 0.355 (0.334 to 0.377) | 0.355 (0.334 to 0.376) | -0.001                | 0.046            | agree within their spread |
| 4. Enough looks at the phone's sum by fair turns: capsules   | 0.000 (no spread)      | 0.001 (0.000 to 0.003) | 0.001                 | no spread        | only reported             |

| The other numbers of answers 1 to 4                                                                            | On calibration                     | On test                            |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| 1. Lowest share kept of the four categories, clean, 30 a second, right boxes                                   | 1.000                              | 1.000                              |
| 1. Lowest share kept of the four categories, clean, 7.5 a second, right boxes                                  | 1.000                              | 1.000                              |
| 1. Lowest share kept of the four categories, clean, 6 a second, right boxes                                    | 1.000                              | 1.000                              |
| 1. Kept, clean, bent boxes, lowest and highest at 30, 7.5 and 6 a second                                       | 0.894 (capsules at 6) to 0.990     | 0.885 (capsules at 7.5) to 0.995   |
| 1. Capsules kept by "still", clean, 6 a second, right boxes                                                    | 0.009                              | 0.013                              |
| 1. Capsules kept by "still", clean, 6 a second, bent boxes                                                     | 0.004                              | 0.003                              |
| 1. Capsules kept by "centre", clean, 6 a second, right boxes                                                   | 0.045                              | 0.050                              |
| 1. Capsules kept by "centre", clean, 6 a second, bent boxes                                                    | 0.010                              | 0.009                              |
| 1. Kept, clean, 173 ms, bent boxes: candle                                                                     | 0.948 (0.925 to 0.968)             | 0.940 (0.900 to 0.969)             |
| 1. Kept, clean, 223 ms, bent boxes: candle                                                                     | 0.813 (0.752 to 0.868)             | 0.830 (0.772 to 0.885)             |
| 1. Kept, clean, 173 ms, bent boxes: capsules                                                                   | 0.848 (0.830 to 0.865)             | 0.859 (0.836 to 0.879)             |
| 1. Kept, clean, 223 ms, bent boxes: capsules                                                                   | 0.848 (0.828 to 0.868)             | 0.855 (0.834 to 0.875)             |
| 1. Kept, clean, 173 ms, bent boxes: cashew                                                                     | 0.930 (0.870 to 0.980)             | 0.860 (0.790 to 0.920)             |
| 1. Kept, clean, 223 ms, bent boxes: cashew                                                                     | 0.920 (0.870 to 0.970)             | 0.850 (0.770 to 0.920)             |
| 1. Kept, clean, 173 ms, bent boxes: pcb1                                                                       | 0.940 (0.890 to 0.980)             | 0.900 (0.840 to 0.960)             |
| 1. Kept, clean, 223 ms, bent boxes: pcb1                                                                       | 0.890 (0.830 to 0.940)             | 0.890 (0.830 to 0.940)             |
| 2. Capsules, severe shake, 173 ms, right boxes: kept                                                           | 0.964 (0.944 to 0.980)             | 0.967 (0.951 to 0.982)             |
| 2. Capsules, severe shake, 223 ms, right boxes: kept                                                           | 0.941 (0.916 to 0.963)             | 0.970 (0.957 to 0.982)             |
| 2. Capsules, severe shake, 173 ms, bent boxes: kept                                                            | 0.724 (0.691 to 0.754)             | 0.727 (0.696 to 0.759)             |
| 2. Capsules, severe shake, 223 ms, bent boxes: kept                                                            | 0.692 (0.651 to 0.729)             | 0.722 (0.689 to 0.755)             |
| 2. Capsules, severe shake, 173 ms, right boxes: shared                                                         | 0.009 (0.001 to 0.021)             | 0.009 (0.001 to 0.019)             |
| 2. Capsules, severe shake, 223 ms, right boxes: shared                                                         | 0.021 (0.007 to 0.041)             | 0.005 (0.001 to 0.011)             |
| 2. Capsules, severe shake, 173 ms, bent boxes: shared                                                          | 0.103 (0.080 to 0.131)             | 0.117 (0.092 to 0.140)             |
| 2. Capsules, severe shake, 223 ms, bent boxes: shared                                                          | 0.137 (0.103 to 0.176)             | 0.100 (0.077 to 0.126)             |
| 3. Candles that share a number, clean, 173 ms, bent boxes                                                      | 0.013 (0.003 to 0.028)             | 0.018 (0.003 to 0.043)             |
| 3. Candles that share a number, clean, 223 ms, bent boxes                                                      | 0.158 (0.100 to 0.217)             | 0.142 (0.087 to 0.200)             |
| 3. Most capsules that any choice could give enough looks, the phone's sum, one crop                            | 0.251                              | 0.252                              |
| 3. Most capsules that any choice could give enough looks, 223 ms, two crops                                    | 0.388                              | 0.392                              |
| 3. Lowest share of cashews and boards with enough looks, 223 ms, two crops                                     | 1.000                              | 1.000                              |
| 3. Capsules with enough looks at 125 ms, as the plan counted                                                   | 0.340                              | 0.341                              |
| 3. Fewer than half get enough looks at the phone's sum, so a phone does not inspect                            | capsules                           | capsules                           |
| 4. Largest gap to what no choice can pass, clean, right boxes                                                  | 0.038 (capsules, 74 ms, two crops) | 0.045 (capsules, 74 ms, two crops) |
| 4. Largest gap to what no choice can pass, severe drops, right boxes                                           | 0.053 (capsules, 74 ms, two crops) | 0.054 (capsules, 74 ms, two crops) |
| 4. Largest gap to what no choice can pass, clean, bent boxes                                                   | 0.170 (candle, 223 ms, two crops)  | 0.142 (candle, 223 ms, two crops)  |
| 4. Largest gap to what no choice can pass, severe drops, bent boxes                                            | 0.220 (candle, 223 ms, two crops)  | 0.162 (candle, 223 ms, two crops)  |
| 4. Candles' gap to what no choice can pass, 223 ms, two crops, severe drops, bent boxes, with the true numbers | 0.060                              | 0.055                              |
| 4. Capsules with enough looks at the phone's sum, one crop, bent boxes, with the tracker's numbers             | 0.190 (0.177 to 0.204)             | 0.192 (0.180 to 0.205)             |
| 4. Capsules with enough looks at the phone's sum, one crop, bent boxes, with the true numbers                  | 0.204 (0.189 to 0.218)             | 0.211 (0.198 to 0.225)             |

**What does not hold on test as it was written for calibration:**

- Answer 1: the lowest share on clean belts with bent boxes is of the capsules at 7.5 frames a second and not at 6.
- Answer 2: at 6 frames a second 0.81 of the capsules keep their number on bent boxes under severe shake, a little more than four in five.
- Answer 3: with the second crop 2 of 400 candles miss their looks.
- Answer 4: by fair turns 2 capsules get theirs, and on clean belts with right boxes the rule stays within 0.05 of the bound and not within 0.04.
- The advice to entry 12: at 173 ms a frame 2 numbers carry two candles on clean belts with bent boxes, where none did; and the capsules under severe shake share more numbers at 173 ms than at 223, 0.12 and 0.10, where it was the other way round.
- **Right boxes do not always keep every board and cashew their number.** Under severe drops 96, 96, 94, 96 and 96 of 100 boards keep theirs with right boxes at 30, 7.5 and 6 frames a second and at 173 and 223 ms, and 98 and 98 of 100 cashews at 7.5 and 6. On calibration all of them did. None of them shares one, and every one still gets its looks wherever looks were counted.
- The cells in which the tracker lies under a simple one, all at 30 frames a second on bent boxes: under severe shake it keeps 0.90 of the cashews where "centre" keeps 0.96 (0.92 and 0.94 on calibration), and 0.91 of the boards where "centre" keeps 0.96 and "still" 0.97 (0.90, 0.98 and 0.94).

**In 15 of the tracker's 416 shares (kept, shared, enough looks) calibration lost nothing and test does, and in 13 it is the other way round.** The 15 are the seven of boards and cashews just told; cashews that share a number at 7.5 frames a second on bent boxes, clean and under severe motion (6 of 100 each, where none did); cashews with enough looks on bent boxes under severe drops, 96, 96 and 95 of 100 at 30 frames a second with one and two crops and at 74 ms; boards with enough looks on clean belts with bent boxes, 99 and 98 at 74 and 125 ms; and the 398 of 400 candles. The 13 are candles on right boxes, which keep their number at 7.5 frames a second under severe drops (385 of 400 on calibration, and all on test) and at 6 and at 173 and 223 ms under severe shake (396, 396 and 398), and share none there at 6 and 173 ms (4 and 4); capsules on right boxes at 173 ms, clean and under severe motion, by one part; and five rows of looks, of candles and boards.

**The largest differences in the whole report are on bent boxes, and most are of cashews.** Each set has 100 of them, and 100 boards. These are all of 0.08 or more, calibration's share first: cashews that keep their number under severe drops at 6 frames a second, 0.80 and 0.90; cashews that share one under severe shake at 173 ms, 0.09 and 0.18, and that keep theirs there, 0.85 and 0.77; cashews that keep theirs on clean belts at 7.5 frames a second, 0.99 and 0.91, and the same under severe motion; and boards with enough looks under severe drops at 223 ms, 0.82 and 0.91. Of the 229 shares that have a spread in both sets none lies beyond the same bound. Where one set lost nothing there is no bound, so the 15 and the 13 are not among them. All this was asked after the look and is not among the 23 rows.

Every other table of test stands in [tracker-test.md](tracker-test.md). No cause is named for a difference, for none was looked for: nobody has opened a picture, a sequence or a box of test beside what the report holds.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## How it works

For each worked frame (`core/src/track.ts`, numbers in `core/src/tracking.ts`):

1. **Where each track should be:** its last box, moved on for the time that has passed. It goes by its own speed once that was read over the longest time that any track has, and until then by the median of those whose speed was; each axis by itself. A speed read over one interval holds the whole throw of a shaken camera, one read over half a second far less. This is asked anew in every frame, so a track that went by its own speed goes back to the median when its speed was last read over a shorter time than another's.
2. **An election:** do all parts together lie elsewhere than expected, because the camera shook or because nobody has a speed yet? The boxes propose shifts, and so does the picture's own shift where the quality gate is sure of it. Each track that should be in view votes for a shift by how well a box fits there; boxes out of nowhere vote against it.
3. **The best pair first:** the boxes go to the tracks by their IoU, the best pair first, and no pair counts under 0.3.
4. **What is left over:** a box without a track begins one, at once. A track without a box coasts for 500 ms, then ends; it ends at once when less than an eighth of its place is still in the frame. In a frame in which a track has no box of its own it carries the shift that was elected there, until it has a box again.

| Chosen                                             | Value                                                                        | What was tied with it                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| the form                                           | "always by both": an election in every frame, from the boxes and the picture | nothing                                                       |
| the least IoU                                      | 0.3                                                                          | 0.2 with 750 and 1,000 ms, 0.3 with 750, 0.4 with 500 and 750 |
| how long a track coasts                            | 500 ms                                                                       | the same                                                      |
| when a track begins                                | at its first box                                                             | nothing                                                       |
| over how long a speed is read                      | the last 533 ms                                                              | nothing                                                       |
| from when on a track goes by its own speed         | once it was read over the longest time that any track has                    | nothing                                                       |
| the pairing                                        | the best pair first                                                          | the greatest sum of IoU                                       |
| does a track without a box carry the elected shift | yes                                                                          | nothing                                                       |

The sights that the last 533 ms hold lie 500 ms back at 30 frames a second, 400 at 7.5 and 500 at 6, for the one at 533.3 falls out. In the same way 267 ms were 267, 267 and 167, and 133 ms were 100, 133 and 167, the last two being the sight before.

## What it was chosen over

The cost of the rule, a lost part 1 and a shared part 3, the mean over four categories, four conditions, three rates, and boxes true and bent. All 400 photographs. An even belt counts twice in it: blur moves no box, so the cells of severe motion are nearly the clean ones again; only the picture's shift is read anew.

| Form, at its own best numbers                                     | Cost  | More than the best     |         |
| ----------------------------------------------------------------- | ----- | ---------------------- | ------- |
| centre, reach 150, coast 200, begins 2                            | 1.014 | 0.891 (0.866 to 0.917) | dropped |
| still, least 0.4, coast 200, begins 2                             | 0.725 | 0.602 (0.578 to 0.625) | dropped |
| own, least 0.1, coast 500, begins 2, speed over 533               | 0.424 | 0.301 (0.280 to 0.321) | dropped |
| others, least 0.1, coast 500, begins 2, speed over 533            | 0.366 | 0.243 (0.220 to 0.265) | dropped |
| first by boxes, least 0.1, coast 500, begins 1, speed over 533    | 0.229 | 0.106 (0.095 to 0.119) | dropped |
| always by boxes, least 0.3, coast 500, begins 1, speed over 533   | 0.127 | 0.004 (0.002 to 0.007) |         |
| first by picture, least 0.1, coast 500, begins 1, speed over 533  | 0.243 | 0.120 (0.105 to 0.136) | dropped |
| always by picture, least 0.1, coast 750, begins 1, speed over 533 | 0.198 | 0.075 (0.062 to 0.089) | dropped |
| always by both, least 0.3, coast 500, begins 1, speed over 533    | 0.123 | –                      | taken   |

- **What the picture adds is small, and no tie:** 0.004 (0.002 to 0.007) of a part's cost, against the same election by the boxes alone. By itself the picture is worse than the boxes: under severe shake at 6 frames a second it is sure of its shift in 0.38 of the frames (0.88 on clean belts), so it is silent where it would be needed most.
- **Three last steps for the winner alone.** A track that goes by its own speed only once it was read over the longest time costs 0.106, one that does so after half the window 0.111 and one that does so at once 0.123: 0.017 more than the first (0.012 to 0.021). The pairing by the greatest sum of IoU is then a tie with the best pair first (0.00001 more, -0.0009 to 0.0010), so the simpler one stays. **A track without a box that carries the elected shift is better by 0.014 (0.009 to 0.019):** on bent boxes under severe shake 0.78 and 0.79 of the capsules keep their number at 7.5 and 6 frames a second with it, and 0.47 and 0.54 without.
- **What a young speed does.** Under severe shake at 6 frames a second the speed of a capsule that is found for the second time lies 40 px a worked frame (median) from that of the long known, at the third find 21, at the fourth 4. The parts then disagree and no one shift fits them all. That was most of what the second tracker lost there: 0.84 of the capsules kept their number on right boxes where it is 0.98 now.
- **The least IoU of 0.3 costs the capsules something under a shake** and is paid back elsewhere: with 0.2 it would be 0.99 and 0.99 on right boxes and 0.82 and 0.83 on bent ones at 7.5 and 6 frames a second, and the cost as a whole 0.004 higher (0.001 to 0.008). The capsules gained under a shake come with 40 more at each rate that share a number on bent boxes: 232 and 223 where it is 192 and 183.
- **By the rule as it was first pushed no tracker would have been taken.** Its veto dropped whatever keeps fewer parts than a simple tracker, by more than 0.01 and surely so, in any of the 96 cells and categories. The taken one does so in one: under severe shake at 30 frames a second on bent boxes it keeps 0.90 of the boards where "centre" keeps 0.98. By the plain figures it lies under a simple one in three more, all at 30 frames a second on bent boxes: cashews under severe shake (0.92 where "centre" keeps 0.94) and boards, clean and under severe motion (0.97 where "still" keeps 1.00). The simple two were dropped for what they break: on drawn belts they give a part a second number without any gap, and a new part the number of the one that has just left.
- **That gap comes from boxes on nothing and a memory of 500 ms.** A track on nothing, as large as the part, coasts close to it. For six of the ten boards that are not kept no number is taken: the box is held for one round two, and a view or a few are set aside (1 to 4 of 35 to 54). The other four share a number with nothing; of the eight cashews it is two and four, and two have several numbers. Under severe shake at 30 frames a second boxes on nothing alone cost 0.03 of the cashews and 0.07 of the boards, missed boxes 0.01 and none, breathing edges none. With 200 ms of coasting it would be 0.95 and 0.96; without the election it is 0.92 of both, and without the prediction 0.86 and 0.84. **For candles and capsules under severe drops 500 ms are too short:** at 6 frames a second 0.74 and 0.75 keep their number on bent boxes, and 0.90 and 0.90 would with 750.
- **The two forms "by picture" were asked the properties without a picture,** so they had nothing to propose, and broke six. On 80 even drawn belts they change a number on 38 when they are told no shift, and on none when they are told the belt's. They would have lost by their cost alone, 0.120 and 0.075 more.
- **"Centre" is the plain thing it is.** The limits that the changes of the rule gave to all others (how far apart a pair may lie, the last bit of the coasting time, the early end of a part that leaves) it does not have.

### Known and not taken

The rule was closed with the step on a track's own speed. What follows was known by then, or counted on calibration with the tracker that was taken, and is a limit of it. The tracker that was taken costs 0.0921.

- **Coasting for 750 ms would be better now, and no tie:** 0.0851, which is 0.007 less (0.001 to 0.013). At 173 ms a frame it is 0.1066 against 0.1157, a tie, and at 223 ms 0.1846 against 0.2053, 0.021 less (0.003 to 0.038). On worked frames that come unevenly, 3 to 6 and 4 to 7 camera frames apart by chance and without the picture's shift, it is 0.016 and 0.041 less (0.008 to 0.025 and 0.029 to 0.052). **Whoever next opens the tracker, with pictures that nobody fitted on, asks the coasting time first.** The coasting time was chosen before the last steps, where 500 and 750 were tied and the rule takes the shorter, and the rule does not ask it again. It would keep more candles and capsules under severe drops and fewer cashews under severe shake at 30 frames a second (0.88 for 0.92), and a part laid in the place of another would take over its number for a quarter of a second longer.
- **A speed read over 800 ms** would be better too: 0.0885, 0.004 less (0.001 to 0.006). It was not among the values that the rule tries.
- **Every voter proposes a shift and not only four:** 0.0915, 0.0006 less and a tie (-0.0018 to 0.0005). Under severe shake 0.99 of the capsules would keep their number on right boxes and 0.81 and 0.83 on bent ones. What it costs in time was not measured.
- **A margin of 0.05 before a box counts as holding two** (change 5): 0.0906, a tie (0.0037 less to 0.0003 more). Boards under severe shake at 30 frames a second on bent boxes would go from 0.90 to 0.95.
- **A least IoU of 0.2 with 750 ms:** 0.0872, a tie (0.011 less to 0.002 more). Cashews there would fall from 0.92 to 0.86.
- **A speed read without the shifts that were elected once the belt has a speed:** 0.0961, a tie (0.0003 less to 0.0086 more), with more kept and more shared. Of the capsules under severe shake on bent boxes 0.82 and 0.83 would keep their number at 7.5 and 6 frames a second; on right boxes 21 and 21 would share one where 11 and 11 do. Without every elected shift it costs 0.2096, but that is a tracker that never learns a speed: the first shift elected is the belt's own way.
- **Four parts of the tracker are held by no property and by no count.** Each was taken out with the rest as it is, and costs, where the tracker costs 0.0921: without the second try that leaves the common shift out 0.0910, which is 0.0011 less and no tie (0.0004 to 0.0018); without change 7, a lone side that moved too far, 0.0882, a tie (0.0083 less to 0.0002 more); without change 9, how far apart a pair may lie, 0.0928, a tie (0.0002 less to 0.0017 more); without change 13, three quarters of the track that fits best, 0.0924, a tie (0.0001 less to 0.0008 more); without all four 0.0882, a tie (0.0085 less to 0.0001 more). Without the second try fewer capsules share a number under severe shake on bent boxes (164 and 140 at 7.5 and 6 frames a second for 192 and 183) and fewer keep theirs (0.76 and 0.78 for 0.78 and 0.79). It was meant for a part that moves by itself, and on 400 drawn belts with one at 1.6 times the belt's speed that part is lost on 11, 148 and 211 with it and on 11, 148 and 213 without, at 30, 7.5 and 6 frames a second. By the rule's own "among the tied the simplest wins" all four would go. They stay, for the tracker is closed.
- **A limit on a track's speed:** at 45 px a frame it changes no count of the capsules under severe shake at 7.5 and 6 frames a second, at 30 px none by 0.01.

## Who keeps their number

**Kept:** every whole view of the part carries one number, and that number never was another part's or nothing's. **Shared:** it was. **Lost:** the rest. Intervals by pairs of photographs, 2,000 draws. Two figures in a cell are right boxes and bent ones; "still" and "centre" are the two simple trackers. "Shared", "lost" and "found again" count parts; "exchanged" counts times, so one part can count more than once; the last two count numbers.

**Where nothing was lost there is no spread to draw, and that is no certainty.** Each category has 50 pairs of photographs here. If 7 pairs in 100 held a loss, 50 pairs without one would still come out once in 40 times. On test it came true: 15 of the tracker's shares without a loss here have one there ([On test](#on-test)).

| Part, condition, frames a second | Parts       | Kept, true boxes       | Kept, bent boxes       | Shared   | Lost     | Exchanged, times | Found again | Two under one number | Tracks on nothing | Still, kept | Centre, kept |
| -------------------------------- | ----------- | ---------------------- | ---------------------- | -------- | -------- | ---------------- | ----------- | -------------------- | ----------------- | ----------- | ------------ |
| candle, clean, 30                | 400 / 400   | 1.000 (no spread)      | 0.983 (0.968 to 0.995) | 0 / 7    | 0 / 0    | 0 / 0            | 0 / 7       | 0 / 0                | 238 of 644        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, clean, 7.5               | 400 / 400   | 1.000 (no spread)      | 0.978 (0.963 to 0.990) | 0 / 6    | 0 / 3    | 0 / 0            | 0 / 11      | 0 / 0                | 193 of 603        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, clean, 6                 | 400 / 400   | 1.000 (no spread)      | 0.970 (0.953 to 0.985) | 0 / 6    | 0 / 6    | 0 / 0            | 0 / 11      | 0 / 0                | 188 of 598        | 0.36 / 0.09 | 0.91 / 0.25  |
| candle, severe drops, 30         | 400 / 400   | 1.000 (no spread)      | 0.975 (0.958 to 0.990) | 0 / 7    | 0 / 3    | 0 / 0            | 0 / 11      | 0 / 0                | 217 of 629        | 0.13 / 0.10 | 0.35 / 0.27  |
| candle, severe drops, 7.5        | 400 / 400   | 0.963 (0.905 to 1.000) | 0.840 (0.772 to 0.895) | 0 / 25   | 15 / 39  | 0 / 10           | 16 / 75     | 0 / 10               | 174 of 641        | 0.02 / 0.01 | 0.11 / 0.03  |
| candle, severe drops, 6          | 400 / 400   | 0.955 (0.897 to 1.000) | 0.740 (0.662 to 0.807) | 0 / 59   | 18 / 45  | 0 / 47           | 20 / 119    | 0 / 45               | 160 of 676        | 0.01 / 0.00 | 0.07 / 0.03  |
| candle, severe shake, 30         | 400 / 400   | 1.000 (no spread)      | 0.980 (0.965 to 0.993) | 0 / 8    | 0 / 0    | 0 / 0            | 6 / 12      | 0 / 0                | 232 of 644        | 0.89 / 0.59 | 1.00 / 0.92  |
| candle, severe shake, 7.5        | 400 / 400   | 1.000 (no spread)      | 0.955 (0.930 to 0.978) | 0 / 10   | 0 / 8    | 0 / 4            | 14 / 35     | 0 / 4                | 189 of 619        | 0.00 / 0.00 | 0.54 / 0.10  |
| candle, severe shake, 6          | 400 / 400   | 0.990 (0.970 to 1.000) | 0.943 (0.910 to 0.970) | 4 / 19   | 0 / 4    | 4 / 9            | 8 / 27      | 4 / 9                | 187 of 605        | 0.00 / 0.00 | 0.22 / 0.06  |
| candle, severe motion, 30        | 400 / 400   | 1.000 (no spread)      | 0.980 (0.965 to 0.993) | 0 / 7    | 0 / 1    | 0 / 0            | 0 / 7       | 0 / 0                | 238 of 644        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, severe motion, 7.5       | 400 / 400   | 1.000 (no spread)      | 0.978 (0.963 to 0.990) | 0 / 6    | 0 / 3    | 0 / 0            | 0 / 11      | 0 / 0                | 193 of 603        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, severe motion, 6         | 400 / 400   | 1.000 (no spread)      | 0.970 (0.953 to 0.985) | 0 / 6    | 0 / 6    | 0 / 0            | 0 / 11      | 0 / 0                | 188 of 598        | 0.36 / 0.09 | 0.91 / 0.25  |
| capsules, clean, 30              | 1837 / 1833 | 1.000 (no spread)      | 0.917 (0.906 to 0.928) | 0 / 88   | 0 / 65   | 0 / 70           | 0 / 138     | 0 / 66               | 241 of 2198       | 0.75 / 0.33 | 0.90 / 0.49  |
| capsules, clean, 7.5             | 1837 / 1833 | 1.000 (no spread)      | 0.895 (0.880 to 0.909) | 0 / 93   | 0 / 100  | 0 / 54           | 0 / 213     | 0 / 69               | 244 of 2281       | 0.05 / 0.01 | 0.16 / 0.02  |
| capsules, clean, 6               | 1837 / 1833 | 1.000 (no spread)      | 0.894 (0.878 to 0.909) | 0 / 115  | 0 / 80   | 0 / 78           | 0 / 217     | 0 / 88               | 201 of 2200       | 0.01 / 0.00 | 0.05 / 0.01  |
| capsules, severe drops, 30       | 1837 / 1833 | 0.969 (0.930 to 1.000) | 0.890 (0.856 to 0.918) | 0 / 85   | 57 / 116 | 0 / 48           | 64 / 206    | 0 / 59               | 224 of 2245       | 0.01 / 0.00 | 0.04 / 0.02  |
| capsules, severe drops, 7.5      | 1837 / 1831 | 0.968 (0.930 to 0.997) | 0.818 (0.784 to 0.846) | 0 / 109  | 59 / 224 | 0 / 68           | 71 / 380    | 0 / 76               | 205 of 2404       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe drops, 6        | 1837 / 1832 | 0.960 (0.921 to 0.992) | 0.753 (0.712 to 0.789) | 0 / 112  | 73 / 340 | 0 / 67           | 90 / 504    | 0 / 76               | 184 of 2535       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 30       | 1837 / 1834 | 0.999 (0.997 to 1.000) | 0.882 (0.868 to 0.896) | 0 / 147  | 2 / 69   | 0 / 100          | 19 / 236    | 0 / 107              | 239 of 2277       | 0.22 / 0.02 | 0.67 / 0.30  |
| capsules, severe shake, 7.5      | 1837 / 1833 | 0.973 (0.957 to 0.985) | 0.785 (0.760 to 0.809) | 11 / 192 | 39 / 203 | 6 / 128          | 100 / 459   | 7 / 134              | 230 of 2513       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 6        | 1837 / 1832 | 0.977 (0.962 to 0.989) | 0.795 (0.771 to 0.817) | 11 / 183 | 31 / 193 | 6 / 117          | 79 / 433    | 7 / 124              | 196 of 2455       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe motion, 30      | 1837 / 1833 | 1.000 (no spread)      | 0.917 (0.906 to 0.928) | 0 / 86   | 0 / 66   | 0 / 70           | 0 / 138     | 0 / 65               | 241 of 2198       | 0.75 / 0.33 | 0.90 / 0.49  |
| capsules, severe motion, 7.5     | 1837 / 1833 | 1.000 (no spread)      | 0.896 (0.881 to 0.910) | 0 / 93   | 0 / 98   | 0 / 54           | 0 / 211     | 0 / 69               | 244 of 2279       | 0.05 / 0.01 | 0.16 / 0.02  |
| capsules, severe motion, 6       | 1837 / 1833 | 1.000 (no spread)      | 0.894 (0.878 to 0.909) | 0 / 115  | 0 / 80   | 0 / 78           | 0 / 217     | 0 / 88               | 201 of 2200       | 0.01 / 0.00 | 0.05 / 0.01  |
| cashew, clean, 30                | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 2    | 0 / 1    | 0 / 0            | 0 / 2       | 0 / 0                | 205 of 306        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, clean, 7.5               | 100 / 100   | 1.000 (no spread)      | 0.990 (0.970 to 1.000) | 0 / 0    | 0 / 1    | 0 / 0            | 0 / 2       | 0 / 0                | 170 of 272        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, clean, 6                 | 100 / 100   | 1.000 (no spread)      | 0.960 (0.920 to 0.990) | 0 / 4    | 0 / 0    | 0 / 0            | 0 / 4       | 0 / 0                | 155 of 259        | 1.00 / 0.35 | 1.00 / 0.35  |
| cashew, severe drops, 30         | 100 / 100   | 1.000 (no spread)      | 0.940 (0.890 to 0.980) | 0 / 4    | 0 / 2    | 0 / 0            | 0 / 4       | 0 / 0                | 171 of 275        | 0.30 / 0.20 | 0.30 / 0.20  |
| cashew, severe drops, 7.5        | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.950) | 0 / 5    | 0 / 5    | 0 / 0            | 0 / 13      | 0 / 0                | 141 of 260        | 0.09 / 0.02 | 0.09 / 0.02  |
| cashew, severe drops, 6          | 100 / 100   | 1.000 (no spread)      | 0.800 (0.720 to 0.880) | 0 / 8    | 0 / 12   | 0 / 0            | 4 / 27      | 0 / 0                | 125 of 257        | 0.04 / 0.02 | 0.06 / 0.03  |
| cashew, severe shake, 30         | 100 / 100   | 1.000 (no spread)      | 0.920 (0.870 to 0.970) | 0 / 4    | 0 / 4    | 0 / 0            | 0 / 10      | 0 / 0                | 201 of 309        | 1.00 / 0.88 | 1.00 / 0.94  |
| cashew, severe shake, 7.5        | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.950) | 0 / 9    | 0 / 1    | 0 / 0            | 2 / 17      | 0 / 0                | 159 of 278        | 0.23 / 0.10 | 0.68 / 0.21  |
| cashew, severe shake, 6          | 100 / 100   | 1.000 (no spread)      | 0.900 (0.830 to 0.950) | 0 / 9    | 0 / 1    | 0 / 0            | 4 / 13      | 0 / 0                | 150 of 265        | 0.02 / 0.01 | 0.24 / 0.08  |
| cashew, severe motion, 30        | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 2    | 0 / 1    | 0 / 0            | 0 / 2       | 0 / 0                | 205 of 306        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, severe motion, 7.5       | 100 / 100   | 1.000 (no spread)      | 0.990 (0.970 to 1.000) | 0 / 0    | 0 / 1    | 0 / 0            | 0 / 2       | 0 / 0                | 170 of 272        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, severe motion, 6         | 100 / 100   | 1.000 (no spread)      | 0.960 (0.920 to 0.990) | 0 / 4    | 0 / 0    | 0 / 0            | 0 / 4       | 0 / 0                | 155 of 259        | 1.00 / 0.35 | 1.00 / 0.35  |
| pcb1, clean, 30                  | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 3    | 0 / 0    | 0 / 0            | 0 / 4       | 0 / 0                | 223 of 327        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, clean, 7.5                 | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 1    | 0 / 1    | 0 / 0            | 0 / 5       | 0 / 0                | 180 of 285        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, clean, 6                   | 100 / 100   | 1.000 (no spread)      | 0.950 (0.910 to 0.990) | 0 / 4    | 0 / 1    | 0 / 0            | 0 / 7       | 0 / 0                | 170 of 277        | 1.00 / 0.36 | 1.00 / 0.33  |
| pcb1, severe drops, 30           | 100 / 100   | 1.000 (no spread)      | 0.930 (0.880 to 0.970) | 0 / 7    | 0 / 0    | 0 / 0            | 2 / 13      | 0 / 0                | 201 of 313        | 0.51 / 0.43 | 0.51 / 0.40  |
| pcb1, severe drops, 7.5          | 100 / 100   | 1.000 (no spread)      | 0.910 (0.840 to 0.970) | 0 / 8    | 0 / 1    | 0 / 0            | 6 / 21      | 0 / 0                | 165 of 291        | 0.22 / 0.10 | 0.19 / 0.07  |
| pcb1, severe drops, 6            | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.950) | 0 / 7    | 0 / 3    | 0 / 0            | 8 / 28      | 0 / 0                | 147 of 276        | 0.12 / 0.05 | 0.12 / 0.05  |
| pcb1, severe shake, 30           | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.950) | 0 / 4    | 0 / 6    | 0 / 0            | 0 / 5       | 0 / 0                | 225 of 329        | 1.00 / 0.94 | 1.00 / 0.98  |
| pcb1, severe shake, 7.5          | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.960) | 0 / 9    | 0 / 1    | 0 / 0            | 0 / 14      | 0 / 0                | 171 of 284        | 0.99 / 0.28 | 0.75 / 0.22  |
| pcb1, severe shake, 6            | 100 / 100   | 1.000 (no spread)      | 0.880 (0.800 to 0.940) | 0 / 9    | 0 / 3    | 0 / 0            | 0 / 14      | 0 / 0                | 165 of 278        | 0.94 / 0.32 | 0.54 / 0.17  |
| pcb1, severe motion, 30          | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 3    | 0 / 0    | 0 / 0            | 0 / 4       | 0 / 0                | 223 of 327        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, severe motion, 7.5         | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 1    | 0 / 1    | 0 / 0            | 0 / 5       | 0 / 0                | 180 of 285        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, severe motion, 6           | 100 / 100   | 1.000 (no spread)      | 0.950 (0.910 to 0.990) | 0 / 4    | 0 / 1    | 0 / 0            | 0 / 7       | 0 / 0                | 170 of 277        | 1.00 / 0.36 | 1.00 / 0.33  |

**At a phone's own sums.** At 173 ms a frame the worked frames lie mostly five or six camera frames apart, at 223 ms six or seven, and three of them in a row take longer than the 500 ms of coasting in half of all cases and in nearly all.

| Part, condition, the phone's own sum | Parts       | Kept, true boxes       | Kept, bent boxes       | Shared   | Lost     | Exchanged, times | Found again | Two under one number | Tracks on nothing | Still, kept | Centre, kept |
| ------------------------------------ | ----------- | ---------------------- | ---------------------- | -------- | -------- | ---------------- | ----------- | -------------------- | ----------------- | ----------- | ------------ |
| candle, clean, 173 ms                | 400 / 400   | 1.000 (no spread)      | 0.948 (0.925 to 0.968) | 0 / 5    | 0 / 16   | 0 / 0            | 0 / 24      | 0 / 0                | 188 of 612        | 0.09 / 0.02 | 0.86 / 0.29  |
| candle, clean, 223 ms                | 400 / 400   | 1.000 (no spread)      | 0.813 (0.752 to 0.868) | 0 / 63   | 0 / 12   | 0 / 41           | 0 / 82      | 0 / 40               | 155 of 626        | 0.00 / 0.00 | 0.00 / 0.00  |
| candle, severe drops, 173 ms         | 400 / 400   | 1.000 (no spread)      | 0.915 (0.880 to 0.945) | 0 / 11   | 0 / 23   | 0 / 4            | 0 / 41      | 0 / 4                | 174 of 612        | 0.00 / 0.00 | 0.02 / 0.01  |
| candle, severe drops, 223 ms         | 400 / 400   | 1.000 (no spread)      | 0.710 (0.632 to 0.780) | 0 / 71   | 0 / 45   | 0 / 74           | 0 / 130     | 0 / 73               | 160 of 720        | 0.00 / 0.00 | 0.00 / 0.00  |
| candle, severe shake, 173 ms         | 400 / 400   | 0.990 (0.970 to 1.000) | 0.892 (0.853 to 0.932) | 4 / 23   | 0 / 20   | 4 / 11           | 17 / 55     | 4 / 11               | 181 of 629        | 0.00 / 0.00 | 0.13 / 0.04  |
| candle, severe shake, 223 ms         | 400 / 400   | 0.995 (0.985 to 1.000) | 0.775 (0.715 to 0.835) | 0 / 73   | 2 / 17   | 0 / 77           | 19 / 113    | 0 / 75               | 152 of 673        | 0.00 / 0.00 | 0.00 / 0.00  |
| candle, severe motion, 173 ms        | 400 / 400   | 1.000 (no spread)      | 0.948 (0.925 to 0.968) | 0 / 5    | 0 / 16   | 0 / 0            | 0 / 24      | 0 / 0                | 188 of 612        | 0.09 / 0.02 | 0.86 / 0.29  |
| candle, severe motion, 223 ms        | 400 / 400   | 1.000 (no spread)      | 0.813 (0.752 to 0.868) | 0 / 63   | 0 / 12   | 0 / 41           | 0 / 82      | 0 / 40               | 155 of 626        | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, clean, 173 ms              | 1837 / 1831 | 0.999 (0.998 to 1.000) | 0.848 (0.830 to 0.865) | 0 / 113  | 1 / 166  | 0 / 67           | 0 / 294     | 0 / 80               | 212 of 2327       | 0.00 / 0.00 | 0.03 / 0.01  |
| capsules, clean, 223 ms              | 1837 / 1831 | 1.000 (no spread)      | 0.848 (0.828 to 0.868) | 0 / 109  | 0 / 169  | 0 / 69           | 0 / 327     | 0 / 78               | 178 of 2323       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe drops, 173 ms       | 1837 / 1831 | 0.969 (0.930 to 1.000) | 0.814 (0.782 to 0.842) | 0 / 111  | 57 / 230 | 0 / 77           | 64 / 382    | 0 / 88               | 203 of 2404       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe drops, 223 ms       | 1837 / 1829 | 0.969 (0.930 to 1.000) | 0.760 (0.727 to 0.790) | 0 / 95   | 57 / 344 | 0 / 66           | 64 / 518    | 0 / 67               | 170 of 2533       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 173 ms       | 1837 / 1832 | 0.964 (0.944 to 0.980) | 0.724 (0.691 to 0.754) | 16 / 189 | 51 / 316 | 6 / 109          | 97 / 563    | 10 / 118             | 202 of 2623       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 223 ms       | 1837 / 1832 | 0.941 (0.916 to 0.963) | 0.692 (0.651 to 0.729) | 38 / 251 | 70 / 313 | 17 / 188         | 129 / 639   | 24 / 184             | 171 of 2706       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe motion, 173 ms      | 1837 / 1831 | 0.999 (0.998 to 1.000) | 0.849 (0.831 to 0.865) | 0 / 112  | 1 / 165  | 0 / 67           | 0 / 292     | 0 / 80               | 213 of 2327       | 0.00 / 0.00 | 0.03 / 0.01  |
| capsules, severe motion, 223 ms      | 1837 / 1831 | 1.000 (no spread)      | 0.849 (0.829 to 0.869) | 0 / 106  | 0 / 170  | 0 / 68           | 0 / 327     | 0 / 76               | 178 of 2324       | 0.00 / 0.00 | 0.00 / 0.00  |
| cashew, clean, 173 ms                | 100 / 100   | 1.000 (no spread)      | 0.930 (0.870 to 0.980) | 0 / 3    | 0 / 4    | 0 / 0            | 0 / 10      | 0 / 0                | 149 of 259        | 0.85 / 0.32 | 0.88 / 0.36  |
| cashew, clean, 223 ms                | 100 / 100   | 1.000 (no spread)      | 0.920 (0.870 to 0.970) | 0 / 7    | 0 / 1    | 0 / 0            | 0 / 14      | 0 / 0                | 139 of 255        | 0.00 / 0.00 | 0.00 / 0.00  |
| cashew, severe drops, 173 ms         | 100 / 100   | 1.000 (no spread)      | 0.890 (0.830 to 0.940) | 0 / 8    | 0 / 3    | 0 / 0            | 0 / 15      | 0 / 0                | 131 of 248        | 0.03 / 0.00 | 0.03 / 0.00  |
| cashew, severe drops, 223 ms         | 100 / 100   | 1.000 (no spread)      | 0.800 (0.720 to 0.870) | 0 / 11   | 0 / 9    | 0 / 0            | 0 / 26      | 0 / 0                | 116 of 247        | 0.00 / 0.00 | 0.00 / 0.00  |
| cashew, severe shake, 173 ms         | 100 / 100   | 1.000 (no spread)      | 0.850 (0.770 to 0.920) | 0 / 9    | 0 / 6    | 0 / 0            | 4 / 24      | 0 / 0                | 145 of 272        | 0.04 / 0.01 | 0.22 / 0.06  |
| cashew, severe shake, 223 ms         | 100 / 100   | 1.000 (no spread)      | 0.860 (0.790 to 0.930) | 0 / 14   | 0 / 0    | 0 / 0            | 2 / 24      | 0 / 0                | 132 of 265        | 0.00 / 0.00 | 0.00 / 0.00  |
| cashew, severe motion, 173 ms        | 100 / 100   | 1.000 (no spread)      | 0.930 (0.870 to 0.980) | 0 / 3    | 0 / 4    | 0 / 0            | 0 / 10      | 0 / 0                | 149 of 259        | 0.85 / 0.32 | 0.88 / 0.36  |
| cashew, severe motion, 223 ms        | 100 / 100   | 1.000 (no spread)      | 0.920 (0.870 to 0.970) | 0 / 7    | 0 / 1    | 0 / 0            | 0 / 13      | 0 / 0                | 139 of 254        | 0.00 / 0.00 | 0.00 / 0.00  |
| pcb1, clean, 173 ms                  | 100 / 100   | 1.000 (no spread)      | 0.940 (0.890 to 0.980) | 0 / 5    | 0 / 1    | 0 / 0            | 0 / 10      | 0 / 0                | 171 of 280        | 1.00 / 0.46 | 0.96 / 0.39  |
| pcb1, clean, 223 ms                  | 100 / 100   | 1.000 (no spread)      | 0.890 (0.830 to 0.940) | 0 / 11   | 0 / 0    | 0 / 0            | 0 / 20      | 0 / 0                | 146 of 267        | 0.00 / 0.00 | 0.00 / 0.00  |
| pcb1, severe drops, 173 ms           | 100 / 100   | 1.000 (no spread)      | 0.930 (0.880 to 0.970) | 0 / 7    | 0 / 0    | 0 / 0            | 2 / 19      | 0 / 0                | 166 of 283        | 0.12 / 0.08 | 0.08 / 0.05  |
| pcb1, severe drops, 223 ms           | 100 / 100   | 1.000 (no spread)      | 0.840 (0.770 to 0.900) | 0 / 9    | 0 / 7    | 0 / 0            | 2 / 34      | 0 / 0                | 144 of 283        | 0.00 / 0.00 | 0.00 / 0.00  |
| pcb1, severe shake, 173 ms           | 100 / 100   | 1.000 (no spread)      | 0.880 (0.810 to 0.940) | 0 / 11   | 0 / 1    | 0 / 0            | 1 / 20      | 0 / 0                | 163 of 280        | 0.94 / 0.41 | 0.30 / 0.09  |
| pcb1, severe shake, 223 ms           | 100 / 100   | 1.000 (no spread)      | 0.850 (0.770 to 0.920) | 0 / 15   | 0 / 0    | 0 / 0            | 0 / 23      | 0 / 0                | 139 of 269        | 0.00 / 0.00 | 0.00 / 0.00  |
| pcb1, severe motion, 173 ms          | 100 / 100   | 1.000 (no spread)      | 0.940 (0.890 to 0.980) | 0 / 5    | 0 / 1    | 0 / 0            | 0 / 10      | 0 / 0                | 171 of 280        | 1.00 / 0.46 | 0.96 / 0.39  |
| pcb1, severe motion, 223 ms          | 100 / 100   | 1.000 (no spread)      | 0.890 (0.830 to 0.940) | 0 / 11   | 0 / 0    | 0 / 0            | 0 / 20      | 0 / 0                | 146 of 267        | 0.00 / 0.00 | 0.00 / 0.00  |

- **Two missed frames in a row are then often too many.** Of the clean candles on bent boxes 0.95 keep their number at 173 ms and 0.81 at 223, where it is 0.97 at 6 frames a second; of the clean capsules 0.85 and 0.85 where it is 0.89. Under severe drops it goes the other way at 173 ms: 0.92 of the candles where it is 0.74 at 6.

- **On clean belts what costs capsules their numbers on bent boxes is two parts under one box.** Each bend alone: two capsules under one box cost 0.07 to 0.09 of all capsules at every rate; the other three bends together 0.01 to 0.03. **Under severe shake the other three cost about as much, and under severe drops more:** at 6 frames a second 217 and 221 capsules are not kept with two under one box and 215 and 340 with the other three, of which missed boxes alone give 167 and 327; without any bend it is 42 and 73. **For candles, cashews and boards it is never two under one box,** for they do not lie that close; on clean belts the other three bends together cost 0.01 to 0.05 of them.
- **Most tracks on a belt with one part on it are on nothing** when boxes appear out of nowhere once in fifty frames: about two of three with cashews and boards. Each ends with a word, and a track on nothing that says FAIL is a false alarm.
- **Severe drops cost numbers too,** above all on bent boxes: at 6 frames a second 0.74 of the candles and 0.75 of the capsules keep theirs, against 0.96 and 0.96 on right boxes.
- **Which frame is worked first moves a figure.** From each of the nine possible first frames at 7.5 and 6 a second, counted without the picture's shift: on clean belts with right boxes every part keeps its number from all of them. On bent ones cashews run from 0.94 to 0.99 and from 0.91 to 0.95, boards from 0.95 to 0.99 and from 0.95 to 0.97, capsules and candles by 0.01 to 0.02. Capsules under severe shake run from 0.970 to 0.981 and from 0.959 to 0.985 on right boxes.
- **Many more numbers than parts are no sign of a bad belt.** At 6 frames a second on bent boxes 79 of 100 clean cashew belts and 81 of 100 with a board have at least twice as many numbers as parts, and on 76 and 76 of these the part keeps its own.

## Who gets enough looks

One look is a crop of a part that is wholly in view, under a number that is its own. "Enough" is three for a defective part and four for a good one, as the harness asks. A defective part is not looked at a fourth time, so "Four looks" is at most the share of good parts: 0.86 of the candles, 0.50 of the cashews. "With the true numbers" also has the belt's true mean speed, so it can lie under the tracker's own. "No choice passes" takes every crop of every frame, gives threes to the defective parts first and then fours, and forgets that parts leave.

**The quality gate is not in these figures,** only its time is: every worked frame may give a crop. On clean belts the gate covers 1.00 of the pictures and under severe drops 0.99 or more ([quality.md](quality.md)).

| Part, worked frames and crops, clean                        | Enough for its verdict | Three looks | Four looks | On bent boxes, enough | With the true numbers | Fair turns | No choice passes |
| ----------------------------------------------------------- | ---------------------- | ----------- | ---------- | --------------------- | --------------------- | ---------- | ---------------- |
| candle, 30 a second, one crop, clean                        | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 30 a second, two crops, clean                       | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 74 ms, two crops: the laptop's sum, clean           | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 125 ms, one crop: as the plan counted, clean        | 0.98 (0.97 to 0.99)    | 0.99        | 0.84       | 0.95                  | 0.98                  | 0.95       | 0.99             |
| candle, 173 ms, one crop: the phone's sum, clean            | 0.79 (0.76 to 0.83)    | 0.84        | 0.69       | 0.75                  | 0.80                  | 0.52       | 0.81             |
| candle, 223 ms, two crops: the phone with a second, clean   | 1.00 (no spread)       | 1.00        | 0.86       | 0.83                  | 1.00                  | 1.00       | 1.00             |
| capsules, 30 a second, one crop, clean                      | 0.96 (0.95 to 0.97)    | 0.96        | 0.94       | 0.92                  | 0.96                  | 0.94       | 1.00             |
| capsules, 30 a second, two crops, clean                     | 0.97 (0.95 to 0.98)    | 0.97        | 0.94       | 0.94                  | 0.97                  | 0.97       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, clean         | 0.94 (0.92 to 0.96)    | 0.95        | 0.92       | 0.87                  | 0.95                  | 0.87       | 0.98             |
| capsules, 125 ms, one crop: as the plan counted, clean      | 0.34 (0.32 to 0.36)    | 0.34        | 0.33       | 0.29                  | 0.34                  | 0.00       | 0.36             |
| capsules, 173 ms, one crop: the phone's sum, clean          | 0.24 (0.22 to 0.25)    | 0.24        | 0.23       | 0.19                  | 0.24                  | 0.00       | 0.25             |
| capsules, 223 ms, two crops: the phone with a second, clean | 0.36 (0.33 to 0.38)    | 0.36        | 0.35       | 0.28                  | 0.35                  | 0.00       | 0.39             |
| cashew, 30 a second, one crop, clean                        | 1.00 (no spread)       | 1.00        | 0.50       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, clean                       | 1.00 (no spread)       | 1.00        | 0.50       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, clean           | 1.00 (no spread)       | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, clean        | 1.00 (no spread)       | 1.00        | 0.50       | 0.96                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, clean            | 1.00 (no spread)       | 1.00        | 0.50       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, clean   | 1.00 (no spread)       | 1.00        | 0.50       | 0.95                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, clean                          | 1.00 (no spread)       | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, clean                         | 1.00 (no spread)       | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 74 ms, two crops: the laptop's sum, clean             | 1.00 (no spread)       | 1.00        | 0.51       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 125 ms, one crop: as the plan counted, clean          | 1.00 (no spread)       | 1.00        | 0.51       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 173 ms, one crop: the phone's sum, clean              | 1.00 (no spread)       | 1.00        | 0.51       | 0.95                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 223 ms, two crops: the phone with a second, clean     | 1.00 (no spread)       | 1.00        | 0.51       | 0.86                  | 1.00                  | 1.00       | 1.00             |

**A phone does not inspect capsules: fewer than half of them get enough looks at its sum,** with one crop or with two. They go by as HOLD, nearly all with the words "not enough looks": with one crop 436 of the 1,837 end with enough looks, 1,334 with "not enough looks" and 67 with "too small". The laptop's sum gives 0.94 of them enough.

Under severe drops:

| Part, worked frames and crops, severe drops                        | Enough for its verdict | Three looks | Four looks | On bent boxes, enough | With the true numbers | Fair turns | No choice passes |
| ------------------------------------------------------------------ | ---------------------- | ----------- | ---------- | --------------------- | --------------------- | ---------- | ---------------- |
| candle, 30 a second, one crop, severe drops                        | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 30 a second, two crops, severe drops                       | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 125 ms, one crop: as the plan counted, severe drops        | 0.94 (0.92 to 0.97)    | 0.98        | 0.81       | 0.90                  | 0.94                  | 0.88       | 0.96             |
| candle, 173 ms, one crop: the phone's sum, severe drops            | 0.76 (0.72 to 0.80)    | 0.81        | 0.65       | 0.70                  | 0.76                  | 0.46       | 0.80             |
| candle, 223 ms, two crops: the phone with a second, severe drops   | 0.99 (0.98 to 1.00)    | 1.00        | 0.85       | 0.78                  | 0.99                  | 0.99       | 1.00             |
| capsules, 30 a second, one crop, severe drops                      | 0.80 (0.76 to 0.84)    | 0.81        | 0.78       | 0.73                  | 0.80                  | 0.50       | 0.84             |
| capsules, 30 a second, two crops, severe drops                     | 0.96 (0.95 to 0.98)    | 0.96        | 0.94       | 0.92                  | 0.96                  | 0.95       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, severe drops         | 0.86 (0.82 to 0.90)    | 0.88        | 0.84       | 0.78                  | 0.86                  | 0.65       | 0.91             |
| capsules, 125 ms, one crop: as the plan counted, severe drops      | 0.29 (0.27 to 0.32)    | 0.31        | 0.29       | 0.25                  | 0.30                  | 0.00       | 0.33             |
| capsules, 173 ms, one crop: the phone's sum, severe drops          | 0.22 (0.20 to 0.23)    | 0.23        | 0.21       | 0.18                  | 0.22                  | 0.00       | 0.24             |
| capsules, 223 ms, two crops: the phone with a second, severe drops | 0.34 (0.31 to 0.36)    | 0.35        | 0.33       | 0.27                  | 0.33                  | 0.00       | 0.39             |
| cashew, 30 a second, one crop, severe drops                        | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, severe drops                       | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, severe drops        | 1.00 (no spread)       | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, severe drops            | 1.00 (no spread)       | 1.00        | 0.50       | 0.94                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, severe drops   | 1.00 (no spread)       | 1.00        | 0.50       | 0.87                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, severe drops                          | 1.00 (no spread)       | 1.00        | 0.51       | 0.97                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, severe drops                         | 1.00 (no spread)       | 1.00        | 0.51       | 0.97                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 74 ms, two crops: the laptop's sum, severe drops             | 1.00 (no spread)       | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 125 ms, one crop: as the plan counted, severe drops          | 1.00 (no spread)       | 1.00        | 0.51       | 0.95                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 173 ms, one crop: the phone's sum, severe drops              | 1.00 (no spread)       | 1.00        | 0.51       | 0.94                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 223 ms, two crops: the phone with a second, severe drops     | 0.99 (0.97 to 1.00)    | 1.00        | 0.50       | 0.82                  | 0.99                  | 0.99       | 1.00             |

By the readings of the plan that were not taken:

| Enough looks, clean, by the other readings                   | As above | Narrow parts too | A look only after a quarter of the width |
| ------------------------------------------------------------ | -------- | ---------------- | ---------------------------------------- |
| candle, 30 a second, one crop, read otherwise                | 1.00     | –                | 1.00                                     |
| candle, 30 a second, two crops, read otherwise               | 1.00     | –                | 1.00                                     |
| candle, 74 ms, two crops: the laptop's sum, read otherwise   | 1.00     | 1.00             | 1.00                                     |
| candle, 173 ms, one crop: the phone's sum, read otherwise    | 0.79     | 0.79             | 0.79                                     |
| capsules, 30 a second, one crop, read otherwise              | 0.96     | –                | 0.96                                     |
| capsules, 30 a second, two crops, read otherwise             | 0.97     | –                | 0.97                                     |
| capsules, 74 ms, two crops: the laptop's sum, read otherwise | 0.94     | 0.97             | 0.94                                     |
| capsules, 173 ms, one crop: the phone's sum, read otherwise  | 0.24     | 0.24             | 0.24                                     |
| cashew, 30 a second, one crop, read otherwise                | 1.00     | –                | 1.00                                     |
| cashew, 30 a second, two crops, read otherwise               | 1.00     | –                | 1.00                                     |
| cashew, 74 ms, two crops: the laptop's sum, read otherwise   | 1.00     | 1.00             | 1.00                                     |
| cashew, 173 ms, one crop: the phone's sum, read otherwise    | 1.00     | 1.00             | 1.00                                     |
| pcb1, 30 a second, one crop, read otherwise                  | 1.00     | –                | 1.00                                     |
| pcb1, 30 a second, two crops, read otherwise                 | 1.00     | –                | 1.00                                     |
| pcb1, 74 ms, two crops: the laptop's sum, read otherwise     | 1.00     | 1.00             | 1.00                                     |
| pcb1, 173 ms, one crop: the phone's sum, read otherwise      | 1.00     | 1.00             | 0.85                                     |

A part under 64 px gets no crop here, which costs capsules 0.03 at the laptop's sum. **Asking for a quarter of the width between two looks costs boards 0.15 at the phone's sum** and nobody else anything: a board is 552 px wide and crosses in few frames.

### What the forecast gets wrong

"Can still reach a verdict" is a forecast from a part's own speed and the mean time between the last five worked frames.

| The forecast, clean                                                   | Crops, true / bent | For parts that then left without enough | Of these spare: the forecast had given the part up | Of these on a forecast that was too long | On nothing or on two parts | Parts given up that could have made it |
| --------------------------------------------------------------------- | ------------------ | --------------------------------------- | -------------------------------------------------- | ---------------------------------------- | -------------------------- | -------------------------------------- |
| candle, 30 a second, one crop, forecast, clean                        | 1544 / 2288        | 0 / 22                                  | 0 / 3                                              | 0 / 1                                    | 0 / 726                    | 0 / 0                                  |
| candle, 30 a second, two crops, forecast, clean                       | 1544 / 2333        | 0 / 15                                  | 0 / 0                                              | 0 / 1                                    | 0 / 770                    | 0 / 0                                  |
| candle, 74 ms, two crops: the laptop's sum, forecast, clean           | 1544 / 2054        | 0 / 19                                  | 0 / 0                                              | 0 / 0                                    | 0 / 503                    | 0 / 0                                  |
| candle, 125 ms, one crop: as the plan counted, forecast, clean        | 1535 / 1685        | 18 / 62                                 | 16 / 33                                            | 2 / 3                                    | 0 / 161                    | 0 / 0                                  |
| candle, 173 ms, one crop: the phone's sum, forecast, clean            | 1324 / 1405        | 99 / 138                                | 98 / 81                                            | 1 / 1                                    | 0 / 114                    | 14 / 15                                |
| candle, 223 ms, two crops: the phone with a second, forecast, clean   | 1544 / 1668        | 0 / 243                                 | 0 / 48                                             | 0 / 21                                   | 0 / 124                    | 0 / 13                                 |
| capsules, 30 a second, one crop, forecast, clean                      | 7028 / 7731        | 10 / 193                                | 10 / 7                                             | 0 / 0                                    | 0 / 748                    | 0 / 7                                  |
| capsules, 30 a second, two crops, forecast, clean                     | 7052 / 8200        | 2 / 137                                 | 2 / 5                                              | 0 / 2                                    | 0 / 1049                   | 0 / 1                                  |
| capsules, 74 ms, two crops: the laptop's sum, forecast, clean         | 6942 / 7296        | 52 / 364                                | 35 / 47                                            | 8 / 11                                   | 0 / 525                    | 10 / 8                                 |
| capsules, 125 ms, one crop: as the plan counted, forecast, clean      | 2653 / 2699        | 176 / 463                               | 149 / 154                                          | 20 / 19                                  | 0 / 153                    | 149 / 126                              |
| capsules, 173 ms, one crop: the phone's sum, forecast, clean          | 1913 / 1952        | 176 / 444                               | 154 / 160                                          | 15 / 23                                  | 0 / 112                    | 129 / 114                              |
| capsules, 223 ms, two crops: the phone with a second, forecast, clean | 2907 / 2924        | 310 / 701                               | 295 / 263                                          | 8 / 42                                   | 0 / 148                    | 91 / 96                                |
| cashew, 30 a second, one crop, forecast, clean                        | 350 / 989          | 0 / 4                                   | 0 / 0                                              | 0 / 0                                    | 0 / 642                    | 0 / 0                                  |
| cashew, 30 a second, two crops, forecast, clean                       | 350 / 1007         | 0 / 4                                   | 0 / 0                                              | 0 / 0                                    | 0 / 660                    | 0 / 0                                  |
| cashew, 74 ms, two crops: the laptop's sum, forecast, clean           | 350 / 801          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 448                    | 0 / 0                                  |
| cashew, 125 ms, one crop: as the plan counted, forecast, clean        | 350 / 600          | 0 / 13                                  | 0 / 0                                              | 0 / 0                                    | 0 / 246                    | 0 / 0                                  |
| cashew, 173 ms, one crop: the phone's sum, forecast, clean            | 350 / 525          | 0 / 3                                   | 0 / 0                                              | 0 / 0                                    | 0 / 169                    | 0 / 0                                  |
| cashew, 223 ms, two crops: the phone with a second, forecast, clean   | 350 / 519          | 0 / 14                                  | 0 / 2                                              | 0 / 1                                    | 0 / 171                    | 0 / 0                                  |
| pcb1, 30 a second, one crop, forecast, clean                          | 351 / 1070         | 0 / 8                                   | 0 / 0                                              | 0 / 0                                    | 0 / 719                    | 0 / 0                                  |
| pcb1, 30 a second, two crops, forecast, clean                         | 351 / 1079         | 0 / 8                                   | 0 / 0                                              | 0 / 0                                    | 0 / 728                    | 0 / 0                                  |
| pcb1, 74 ms, two crops: the laptop's sum, forecast, clean             | 351 / 882          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 531                    | 0 / 0                                  |
| pcb1, 125 ms, one crop: as the plan counted, forecast, clean          | 351 / 640          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 289                    | 0 / 0                                  |
| pcb1, 173 ms, one crop: the phone's sum, forecast, clean              | 351 / 537          | 0 / 17                                  | 0 / 1                                              | 0 / 1                                    | 0 / 187                    | 0 / 0                                  |
| pcb1, 223 ms, two crops: the phone with a second, forecast, clean     | 351 / 529          | 0 / 41                                  | 0 / 2                                              | 0 / 2                                    | 0 / 187                    | 0 / 0                                  |

Under severe drops, where the time between two frames is hardest to foretell:

| The forecast, severe drops                                                   | Crops, true / bent | For parts that then left without enough | Of these spare: the forecast had given the part up | Of these on a forecast that was too long | On nothing or on two parts | Parts given up that could have made it |
| ---------------------------------------------------------------------------- | ------------------ | --------------------------------------- | -------------------------------------------------- | ---------------------------------------- | -------------------------- | -------------------------------------- |
| candle, 30 a second, one crop, forecast, severe drops                        | 1544 / 2081        | 0 / 17                                  | 0 / 3                                              | 0 / 0                                    | 0 / 516                    | 0 / 1                                  |
| candle, 30 a second, two crops, forecast, severe drops                       | 1544 / 2164        | 0 / 10                                  | 0 / 0                                              | 0 / 0                                    | 0 / 595                    | 0 / 0                                  |
| candle, 74 ms, two crops: the laptop's sum, forecast, severe drops           | 1544 / 1981        | 0 / 21                                  | 0 / 0                                              | 0 / 2                                    | 0 / 410                    | 0 / 0                                  |
| candle, 125 ms, one crop: as the plan counted, forecast, severe drops        | 1511 / 1640        | 52 / 94                                 | 47 / 51                                            | 5 / 11                                   | 0 / 160                    | 7 / 10                                 |
| candle, 173 ms, one crop: the phone's sum, forecast, severe drops            | 1280 / 1358        | 110 / 170                               | 96 / 90                                            | 14 / 14                                  | 0 / 115                    | 18 / 24                                |
| candle, 223 ms, two crops: the phone with a second, forecast, severe drops   | 1541 / 1686        | 9 / 313                                 | 3 / 77                                             | 6 / 47                                   | 0 / 126                    | 0 / 23                                 |
| capsules, 30 a second, one crop, forecast, severe drops                      | 6027 / 6214        | 165 / 400                               | 71 / 78                                            | 82 / 70                                  | 0 / 442                    | 105 / 112                              |
| capsules, 30 a second, two crops, forecast, severe drops                     | 7145 / 7894        | 2 / 222                                 | 0 / 11                                             | 0 / 3                                    | 0 / 723                    | 0 / 4                                  |
| capsules, 74 ms, two crops: the laptop's sum, forecast, severe drops         | 6491 / 6674        | 215 / 528                               | 135 / 136                                          | 65 / 56                                  | 0 / 434                    | 69 / 61                                |
| capsules, 125 ms, one crop: as the plan counted, forecast, severe drops      | 2469 / 2523        | 321 / 559                               | 189 / 196                                          | 97 / 95                                  | 0 / 159                    | 409 / 327                              |
| capsules, 173 ms, one crop: the phone's sum, forecast, severe drops          | 1855 / 1892        | 254 / 476                               | 184 / 165                                          | 54 / 85                                  | 0 / 124                    | 375 / 324                              |
| capsules, 223 ms, two crops: the phone with a second, forecast, severe drops | 2858 / 2893        | 388 / 745                               | 293 / 297                                          | 76 / 89                                  | 0 / 151                    | 253 / 210                              |

- **"Spare" are crops that nobody else could use.** By the rule a part that the forecast has given up gets a crop only when no other part asks for one that can still make it. At the phone's sum with capsules on right boxes 154 of the 176 crops spent on parts without enough looks were such; 15 went where the forecast was too long, and the other 7 to parts that a neighbour then overtook. So on an even belt the forecast is wrong in fewer than one crop of a hundred.
- **In the other direction** it passes over parts that could have made it. A part counts here when it was passed over once as too late, had as many frames left as it truly needed, and never got enough. Under severe drops these are 375 of 1,837 capsules at the phone's sum, on clean belts 129. With so many more parts than crops no choice could have served them all.
- **Some crops on nothing are taken from a part that asks.** At the phone's sum with bent boxes 59 of the 112 crops that went to nothing or to two parts at once were given while a capsule with looks still to get stood in the same frame unserved.

## What it costs

Milliseconds a frame in Chrome on each of eight GitHub runners, 200 frames at 6 a second, the tracker and the choice of crops together, on a drawn belt with a tenth of the boxes missing and edges that breathe, with the picture's shift told. The slowest runner in each cell. "4×" is S1's throttle, and no phone. Measured at `595b38d`, which has the frozen tracker.

| Parts on the belt | Even belt, p50 / p95 | Even belt, at 4× | Shaken by up to 25 px, p50 / p95 | Shaken by up to 25 px, at 4× |
| ----------------- | -------------------- | ---------------- | -------------------------------- | ---------------------------- |
| 1 on the belt     | 0.05 / 0.14          | 0.01 / 0.41      | 0.01 / 0.04                      | 0.01 / 0.41                  |
| 4 on the belt     | 0.07 / 0.20          | 0.03 / 0.71      | 0.04 / 0.06                      | 0.03 / 0.74                  |
| 18 on the belt    | 0.27 / 0.60          | 0.66 / 1.12      | 0.15 / 0.28                      | 0.80 / 1.34                  |
| 40 on the belt    | 0.54 / 1.04          | 1.91 / 3.33      | 0.45 / 0.60                      | 2.29 / 3.65                  |
| 80 on the belt    | 1.50 / 2.10          | 6.43 / 11.00     | 1.49 / 2.00                      | 7.23 / 12.21                 |
| 160 on the belt   | 5.31 / 6.75          | 24.14 / 39.59    | 6.10 / 8.48                      | 25.98 / 37.66                |

**With 18 parts it stays in the plan's budget, and with 40 parts it is over it, 1.04 ms and 3.65 at 4×.** VisA's fullest photograph here holds 20 parts. By runner, a belt that is shaken anew in every frame took longer at 4× with 18 parts and more on six to eight of the eight, and without a throttle less with up to 40 on all of them (95th percentile). The belts were measured one after the other, the even one first, so some of that may be the browser warming up. At 80 parts a phone would spend up to 12 ms of its 173 on the tracker, at 160 parts 40.

## Belts that do not run evenly

Every photograph here runs evenly on a straight path. These films do not. They are made of boxes alone and were chosen by nobody's figure; the picture's shift is the belt's, or none where a hand moves the part.

| Drawn film                                                                       | Parts | Kept at 30, 7.5 and 6 a second | Kept, without the picture's shift | Numbers given | Parts that share a number |
| -------------------------------------------------------------------------------- | ----- | ------------------------------ | --------------------------------- | ------------- | ------------------------- |
| a hand that brings one part, turns back and stops                                | 1     | 1, 1, 1                        | 1, 0, 0                           | 1, 1, 1       | 0, 0, 0                   |
| a hand that waves one part about, up to 40 px a frame                            | 1     | 1, 1, 1                        | 1, 1, 1                           | 1, 1, 1       | 0, 0, 0                   |
| a belt that stops for a second and runs on                                       | 8     | 8, 8, 8                        | 8, 8, 8                           | 8, 8, 8       | 0, 0, 0                   |
| a belt that goes by steps, ten frames on and ten off                             | 8     | 8, 8, 0                        | 8, 8, 0                           | 8, 8, 8       | 0, 0, 8                   |
| two parts at 12 and 26 px a frame, one overtaking the other beside it            | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| the same two, one passing over the other                                         | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| a part taken away, another on its place after 100 ms                             | 2     | 0, 0, 0                        | 0, 0, 0                           | 1, 1, 1       | 2, 2, 2                   |
| a part taken away, another on its place after 300 ms                             | 2     | 0, 2, 0                        | 0, 2, 0                           | 1, 2, 1       | 2, 0, 2                   |
| a part taken away, another on its place after 500 ms                             | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| a part taken away, another on its place after 900 ms                             | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| a row of like parts whose shift the picture reads one place wrong and calls sure | 9     | 9, 9, 9                        | 9, 9, 9                           | 9, 9, 9       | 0, 0, 0                   |

- **A hand** keeps its part's number, up to 40 px a frame, turning and stopping, from every first frame. Without the picture's shift the one that turns back loses it from six of the nine possible first frames at 7.5 and 6 frames a second.
- **A belt that stops** costs nothing. **A belt that goes by steps can lose every number at either phone rate,** and it rests on which frames are worked: from the four possible first frames at 7.5 a second 8, 0, 0 and 8 of 8 parts are kept, from the five at 6 a second 0, 8, 8, 8 and 0. The table shows the first of each. The cause was not found. It is the stopping and starting, for an even belt with the same parts keeps all 8 from every first frame at every speed from 16 to 26 px a frame; steps of 16, 18 and 22 px lose numbers from some first frames too, steps of 26 nearly all from every one, and steps of 20 none.
- **Two parts at different speeds** keep their numbers at all three rates. With the tracker that was frozen first one of them lost its own at 6; the cause was the speed that was taken for nought, and not the election.
- **A part laid in the place of another** takes over its number when the gap is shorter than the coasting time. Which gaps are long enough rests on the frames that were worked; from 500 ms on all are.
- **A shift that the picture reads one place wrong and calls sure** costs a row of like parts no number, for the picture only puts up one shift among many and the tracks alone vote. Where the picture is not sure it puts up none.

## What later entries must know

- **Entry 12, evidence and the state machine.**
  - Evidence belongs to a number, so **a number that two parts share is the one mistake that this entry cannot see from inside.** With right boxes there is none on an even belt (0 of 2,437 parts); with bent ones 0.05 to 0.06 of the capsules share theirs even there, mostly after two came under one box. (On test 0 of 2,455, and 0.04 to 0.05.) Under severe shake at 7.5 and 6 frames a second it is 0.01 of the capsules with right boxes and 0.10 with bent ones. Hold when the gate says "moving"; where movement is not known, which is most of the frames that pass there, a verdict on capsules rests on such numbers.
  - `found` is false for a track that coasts, and its box is then a guess. A box that holds two tracks makes both coast: no view of either. **That holds for as long as the other one coasts, 500 ms.** After that a box round two parts looks like one part, counts as found and can get a crop.
  - `looksOf` keeps who needs how many looks. Say after each crop how many the part needs in all (`looked(number, needed)`): four until you know better.
  - Each track ends with one word (`leave`). **A verdict that has been reached stands, whatever the word is;** ask for the word only of a track without one. "Too small" can come with all looks done, for a part that crosses 64 px on its way: 2 of the 1,837 capsules at the laptop's sum with right boxes, 33 tracks with bent ones.
  - **The second crop makes candles share numbers.** At 223 ms a frame on clean belts with bent boxes 63 of 400 do, and 40 numbers carry two candles each; at 6 frames a second and at 173 ms none does. With right boxes every candle gets its looks there, with bent ones 0.83, for a look under a shared number does not count. Capsules under severe shake on bent boxes share theirs in 0.10 of cases at 173 ms and 0.14 at 223. **On test it does not all hold:** 57 of 400 candles share a number at 223 ms and 64 numbers carry two, but 2 numbers do at 173 ms as well; 2 of 400 candles miss their looks with right boxes, and 0.86 get them with bent ones; and the capsules share 0.12 at 173 ms and 0.10 at 223.
  - **Cashews and boards share their numbers with boxes on nothing.** There is one on a photograph, so never with another part, and with right boxes none does in either set. With bent boxes, calibration first and test in square brackets: cashews at 173 and 223 ms 0.03 and 0.07 [0.10 and 0.11] on clean belts and 0.09 and 0.14 [0.18 and 0.14] under severe shake; boards 0.05 and 0.11 [0.06 and 0.07], and 0.11 and 0.15 [0.14 and 0.12]. Under such a number a look at nothing counts as a look at the part, and nothing inside tells. So on bent boxes no category's number stands for its part for certain.
  - No part here is whole for longer than 2.9 s, so the three seconds of the plan's section 2 end nothing on these belts.
  - **When a run ends,** the tracks that are still there get their words by `looks.leave(tracker.end())`. An `Inspect` is not told of the end today: the scheduler lets it go. Whoever counts the parts that went by has to ask before that.
  - A margin of one frame in the forecast does not help: a reader tried it on the tracker that was frozen first, and more crops went in vain (234 instead of 179) and fewer capsules got enough looks (420 instead of 435).
- **Entry 15, the locator.** Do not hand two capsules in as one box; on clean belts that costs capsules more numbers than everything else together. Under severe drops a box missed one time in ten costs them more at 6 frames a second (327 of 1,837 not kept against 221), the same at 7.5 (191 and 198) and much less at 30 (63 and 203); under severe shake about 0.7 of two under one box at 6 and 7.5, and hardly anything at 30. For the other three categories it is the missing box, the box on nothing and the breathing edge together that cost 0.01 to 0.05 on clean belts, and for a cashew or a board under severe shake at 30 a box on nothing near it is the worst. **With a second crop, at 223 ms a frame, missed boxes make candles share numbers** even on clean belts: 63 of 400 with all four bends (57 on test), 27 with missed boxes alone, 5 with boxes on nothing alone. **A box that lies still in every frame,** a screw or a mark that is taken for a part, costs moving parts their numbers at 7.5 and 6 frames a second and none at 30: on 200 drawn belts with one sparse lane 58 and 96 of 1,195 parts, with two such boxes 358 and 645. That a track goes by its own speed late makes it a little worse in three of these four counts and better in a close lane (74 and 116 of 1,200 where it was 130 and 197). On calibration's clean belts with right boxes 0.995 and 0.993 of the capsules keep theirs beside one such box, and every other part does. A box on nothing gets a number, coasts for half a second and takes crops, some of them from a part that asks. Boxes come in any order, cut to the frame, from a quarter in view on. **Never hand in a box whose numbers are not finite:** one of them hides the boxes beside it, and most numbers are lost. How many rests on its place in the list: on 100 clean belts at 6 frames a second a box of four such numbers in every frame costs every capsule its number when it comes first, 0.26 of them in the middle and none at the end; one whose x alone is no number costs 0.23 at any place.
- **Entry 16, end to end.** Print the share of parts with enough looks at the phone's cost beside the coverage: the gates are read at no cost, where all of this is nearly invisible. By category; the average hides the capsules.
- **Entry 17, the browser runtime.** The tracker reckons speeds and coasting from `at`, as the gate does. A film needs its own time there and not in the line's `at` ([quality.md](quality.md), entry 17). Make tracker, looks and gate inside the inspector that is made anew for each run. **The page's figures hold for an exact clock.** 500 ms is three worked frames at 6 frames a second to the thousandth, and 533 ms lie a third of a millisecond under four at 7.5. With a film of 29.97 pictures a second the first becomes two frames, and of the clean capsules on bent boxes 0.795 keep their number at 6 instead of 0.894; times that are off by up to 0.5 ms at random give 0.842. In whole milliseconds the second moves the capsules under severe shake on bent boxes at 7.5 from 0.785 to 0.841. Right boxes on clean belts lose nothing. To meet the page's figures, tell the tracker times on the film's own grid, the picture's number times a thirtieth of a second; that leaves the tracker alone. **With bent boxes a phone at its own sum of 173 ms keeps fewer numbers than at 6 frames a second,** on clean belts and under severe shake, on both sets; only the boards under severe shake keep as many on calibration (0.88). **Under severe drops it is the other way round:** at 173 ms 0.92 of the candles, 0.81 of the capsules, 0.89 of the cashews and 0.93 of the boards keep theirs, at 6 frames a second 0.74, 0.75, 0.80 and 0.90. On test that holds for three (0.90, 0.84 and 0.88 for 0.81, 0.78 and 0.84) and not for the cashews (0.89 for 0.90). **A second crop is no gain by itself where boxes are missed:** on clean belts it takes the candles from 0.95 to 0.81 (0.94 to 0.83 on test), and the capsules lose nothing by it (0.85 and 0.85, 0.86 and 0.86 on test).
- **Entries 18 and 20.** Say on a phone that it does not inspect capsules, nor boards since entry 13's verifier was read on test ([evidence.md](evidence.md), entry 18). A part that leaves with "not enough looks" was not judged.
- **Entry 19, the live camera.** A visitor who takes one part away and lays another in its place within half a second can get the old number, and with it the old part's looks. Ask for a second between two parts, or begin a new run. A live camera's clock is not exact either, and a mark on the table that is found in every frame is a box at rest: see entries 17 and 15.
- **Entry 25.** One cashew a clip: every one keeps its number and gets its looks at the phone's sum, if the locator finds it. (So on test, 100 of 100.) With bent boxes 0.93 keep it at that sum, and 0.86 on test. **Ten of its clips are shaken:** under severe shake 0.85 keep theirs there with bent boxes, and 0.77 on test; 0.09 and 0.18 share it with a box on nothing.

The inspector's stages in order, as a file that the type check reads (`evals/src/tracker/example.ts`):

```ts
import {
  QUALITY_LIMITS,
  TRACKING,
  gateOf,
  looksOf,
  trackerOf,
  type Box,
  type Inspect,
  type Left,
  type Pixels,
} from "@kickout-lane/core";

export const inspecting =
  (
    locate: (picture: Pixels) => readonly Box[],
    needsAfter: (number: number, box: Box, picture: Pixels) => number,
  ) =>
  (): Inspect<Pixels, readonly Left[]> => {
    const gate = gateOf(QUALITY_LIMITS);
    const tracker = trackerOf(TRACKING);
    const looks = looksOf();
    return async ({ picture, at, rung }, stage) => {
      const { word, numbers } = await stage("gate", () => gate(picture, at));
      const boxes = await stage("locate", () => locate(picture));
      const tracked = await stage("track", () =>
        tracker.step(at, boxes, numbers),
      );
      const chosen = looks.choose(tracked, word, rung.crops);
      await stage("verify", () => {
        tracked.tracks.forEach(({ number, box }) => {
          if (chosen.includes(number)) {
            looks.looked(number, needsAfter(number, box, picture));
          }
        });
      });
      return looks.leave(tracked.ended);
    };
  };
```

The tables of calibration come from `node evals/src/tracker/main.ts tables`, those that lay test beside it from `against`, and those of test from `tables --test`. A test asks that each of their rows stands on this page; the table of what was chosen and the sentences were checked by hand.

## What was not tried

- **A real locator.** The four bends are ours. S1's locator also splits what the truth holds as one, which only a pair that comes and goes stands for here.
- **A real camera, a real belt, a hand.** The films are drawn.
- **Parts that turn, overlap or lie on each other,** and a belt that runs up or down the picture.
- **More than 20 parts from a photograph;** the times beyond that are of a drawn belt.
- **The 24 cells weighed otherwise.** An even belt counts twice as much as severe shake in the cost.
- **A box whose numbers are no numbers.** The tracker does not look for one.

## The rule

### What had been looked at before it was written

No tracker, no figure of one, and nothing of test. Of calibration these facts about the inputs, from the truth's paths and boxes:

- The parts' width on the made frames, 5th percentile, median and 95th: candles 204, 219 and 231 px; capsules 60, 124 and 159; cashews 312, 336 and 359; boards 512, 552 and 584. A photograph holds 4 candles, 18 capsules on average, one cashew or one board.
- The way between two worked frames, median and largest: 20 and 27 px at 30 frames a second, 77 and 110 at 7.5, 96 and 137 at 6. Under severe shake at 6 up to 227, and across the longest gap of severe drops up to 488.
- The longest gap between two worked frames under severe drops: 23 camera frames at 30 a second and 27 at 6. The 99th percentile is 9 and 14.
- The upright boxes of neighbouring capsules overlap: half of the capsules have a neighbour whose box begins before their own ends.
- Entry 9's trial of who gets the crops (`docs/qa/entry-09-scheduler.md`), whose rule the plan has taken.

### What the tracker is given

For each **worked** frame its time `at`, the boxes that the locator found, in any order, and, if there is a quality gate before it, the picture's shift with how sure it is. It is not given the category, the number of parts, or which way the belt runs.

**A box here** is the part's upright box from the truth, cut to the frame, for every part of which at least a quarter is in view.

**Three rates.** At 30 a second every frame that arrives is worked. At 7.5 and at 6, after a worked frame the next one is the first that arrives at least four, or five, camera frames later. The crops are also tried in `play`, with the plan's sums as the cost of a frame.

**Bent boxes.** Entry 15's locator will not be right, so everything is measured on true boxes and on boxes bent in four ways at once. The draws come from the seed `kickout-lane-tracker-bent-1` with the photograph's name and the camera frame, so a frame is bent alike at every rate and for every candidate.

| Bend                    | How                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| edges that breathe      | each of the four sides, in each frame, moves by its own even draw of up to 5 px either way, before the box is cut to the frame                                                                                                                                                                                       |
| parts missed            | each part, in each frame, is missing one time in ten                                                                                                                                                                                                                                                                 |
| boxes on nothing        | in each camera frame, one time in fifty, a box of the size of one of the picture's parts appears anywhere in the frame. It stays for one to ten camera frames, by lot; with even odds it travels with the belt, like dirt, or stands still, like a light                                                             |
| two parts under one box | in each photograph the two pairs of single parts whose boxes overlap most, no part in both; in each span of ten camera frames such a pair is handed in, with even odds, as the one box round both. S1's locator errs the other way and splits what the truth holds as one; a pair that comes and goes is both faults |

### What is counted

Every box remembers which part it came from. The tracker never sees that.

- **A whole view** of a part is a worked frame in which at least 0.9 of it is in view, as in entry 7's harness, and in which a box of it alone was handed in. A box round two parts is a whole view of neither.
- **Kept:** all whole views of the part carry one number, and that number never had a box of another part or of nothing. A box round two parts may carry the number of either.
- **Shared:** a number that the part had in a whole view also had a box of another part, or of nothing.
- **Lost:** neither; the views are spread over several numbers, or some have none.

Beside these, for the page: **exchanged,** a part goes on under a number whose last own box was another part's that is still in view; **found again,** a part that has had more than one number; **two parts under one number,** the numbers that have had two; **tracks on nothing,** those of which more than half of the boxes were on nothing.

### Which figure decides

**The cost of a candidate: a lost part counts 1, a shared part 3, a kept part 0; the mean over the parts of a category, then over the four categories, then over the 24 cells:** clean, severe drops, severe shake and severe motion, at three rates, on true and on bent boxes. All 400 photographs of calibration. The lowest cost wins.

- **What gives way when two aims pull against each other: a lost number before a shared one.** A lost number costs looks, and a part has seven to twelve whole views at 6 frames a second, so it may still get its verdict. A shared number gives a verdict on a part that nobody saw. That is why it counts three.
- **A tie** is a difference in cost whose interval holds 0, drawn 2,000 times by pairs of photographs, for the two of a pair run on the same path. Among tied candidates the simplest wins, in the order of the table below; among tied numbers the one named there.
- **A candidate is dropped, whatever its cost,** when it breaks a property of the list below, or when in any cell and category its share of kept parts lies more than 0.01 under that of either simple tracker ("centre" and "still" below) and the interval of that difference, drawn in the same way, does not hold 0.

### The candidates

Every one pairs tracks and boxes greedily, the best pair first. They differ in where they look for a track in the next frame. In the order of simplicity:

| Name              | Where a track is looked for                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| centre            | **nearest centre, no prediction:** the box whose centre is nearest to the track's last, within a reach              |
| still             | **IoU, no prediction:** at its last box                                                                             |
| own               | IoU, at its last box moved on by the track's own speed. A track without a speed stands still                        |
| others            | as "own", and a track without a speed takes the median of the others' speeds                                        |
| first by boxes    | as "others", and while no track has a speed, the boxes themselves are asked for a common shift                      |
| always by boxes   | the same question in every frame, for what is left over after the tracks' own speeds: a shake moves all parts alike |
| first by picture  | as "first by boxes", with the gate's shift of the picture in place of the boxes', where it is sure (1.2 or more)    |
| always by picture | as "always by boxes", likewise                                                                                      |
| always by both    | the boxes' shifts and the picture's stand for election together                                                     |

**The election of a common shift.** Each candidate shift, and first of all none, is given points: one for each track that finds a box there (IoU at the least or more), less one for each track that should be in view and finds none, less one for each box that no track explains although it would have been in view in the frame before. A box that comes in over an edge needs no explanation. The most points win; a tie goes to no shift, then to the smaller. The boxes propose the shifts between at most four tracks, those seen longest, and every box, up to 45 px for a thirtieth of a second, 1.7 times the fastest belt here, and up to 100 px however short the time, for a shake. A pair that a common shift leaves over is tried once more without it, for a part that moves by itself.

So the picture's shift is never believed alone. Where it is not known, it does not stand for election. Where it is wrong and called sure, it wins only if the boxes agree with it better than with the tracks' own speeds.

**Where a track is looked for, and its speed.** A part that comes in or goes out is cut by the frame: that side of its box stands still while the part moves. So a side within 8 px of the frame's border stays where it is, the others move on, and only sides that are free in both frames tell a speed: the mean of the two, or the one. When the two differ by more than 20 px, which breathing alone cannot do, two parts have come under one box or have left it, and the side nearer to the expected one counts; without an expectation, their mean.

### The free numbers

| Number                                                  | Tried                                                                 | On a tie                                                                                      |
| ------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| the least IoU of a pair                                 | 0.1, 0.2, 0.3, 0.4, 0.5                                               | the middle one of the tied                                                                    |
| how long a track coasts without a box                   | 200, 333, 500, 750, 1,000 ms                                          | the shortest: a long memory meets more strangers, and an evenly running film never shows that |
| when a track begins                                     | at its first box; at its second, and until then the box has no number | the first: a part has its number from the first frame it is seen in                           |
| over how long a speed is read                           | the last 133, 267, 533 ms                                             | the shortest                                                                                  |
| for "centre" alone, its reach between two worked frames | 50, 100, 150, 200, 300 px                                             | the shortest                                                                                  |

1. **The form,** with 0.3, 333 ms (the plan's ten frames), the first box and 267 ms. "centre" and "still" get the best numbers that their own grid of reach or IoU, coasting and beginning gives, so that nobody beats a straw man.
2. **The numbers** of the form that won: least IoU and coasting together, then the beginning and the time of a speed together.
3. **The form once more,** with those numbers. If another wins, step 2 is done once more for it, and that is the end.
4. **The pairing.** For the winner alone, the pairing with the greatest sum of IoU is tried beside the greedy one. It is taken only if it is better and no tie.

A track also ends, without waiting, when less than a quarter of the place where it is looked for lies in the frame. **That and the coasting time are all that ends a track,** but for the end of the run.

### Who gets the crops

Decided in the plan and not found here; there is no free number. For each worked frame, among the tracks whose box was found in this frame, lies wholly inside it (no side within 1 px of the border) and is at least 64 px wide, and when the gate does not hold the frame:

1. those that can still reach a verdict before those that cannot;
2. the fewest looks still needed first: four for a part that nobody has looked at yet, since nobody knows that it is defective; after that what the caller says, three or four less the looks it has had;
3. the one that leaves first, then by lot.

A part that needs no more looks gets none. **"Can still reach":** at least as many worked frames as it needs looks are left in which its box, at its own speed, will lie inside the frame, this one among them; the time between worked frames is the mean of the last five. A track without a speed counts as one that can.

Measured on calibration, clean and under severe drops, by category, at one and at two crops, at the camera's rate and in `play` at 74 ms a frame with two crops (the laptop's sum), 173 with one (the phone's) and 223 with two (the phone's with a second crop of 50 ms); and at 125 ms with one crop, to stand beside the plan's 35 %. With the true numbers and with the tracker's, on true and on bent boxes. A **look** is a crop in a whole view, and looks count for a part only under one number that is not shared. Beside it stand fair turns (`takeTurns`) and a bound that no choice can pass: a crop for every worked frame with a part to look at, shared out in fours. For the forecast: the crops spent on parts that then left without enough looks, and the parts that were passed over as unable to reach a verdict and could have, by the truth.

**An eye that is always right** stands for the verifier: after its first look it knows whether the part is defective, and asks for three looks then and four otherwise. Printed: the share of parts with three looks, with four, and with as many as their own verdict needs. **Where fewer than half of a category's parts get enough at the phone's sum, the page says in plain words that a phone does not inspect that category.**

### The word with which a track ends

Every track ends with one:

1. never wholly in the frame: **partly out of view;**
2. in most of its whole frames under 64 px wide: **too small;**
3. as many looks as it needed: **enough looks.** This is no reason to hold; the verdict is entry 12's;
4. enough frames in which it could have been looked at, or none that the gate held: **not enough looks;**
5. otherwise the gate's word that most of its held whole frames had.

### Where the plan leaves two readings

| The plan says                              | It could also mean                                                                                    | Taken here                                                                                                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "coasts 10 frames" (section 2)             | ten worked frames, 1.7 s at 6 a second; ten of the camera's, 333 ms                                   | time by the clock, as entry 9 told this entry, and how long is found above; 333 ms is one of the five                                                                      |
| "IoU matching"                             | the best pair first; the greatest sum                                                                 | the best pair first; the sum is tried in step 4                                                                                                                            |
| "ties go to the one that leaves first"     | the shorter time; the fewer worked frames                                                             | the fewer worked frames, for the lot has a meaning only then: in the shorter time a photograph that lies aslant would serve one side of the belt before the other          |
| "then by lot"                              | drawn anew in each frame; drawn once                                                                  | once for each track, when it begins, from its time, height and size. A lot drawn anew would spread the looks. It knows neither the number nor the side the belt comes from |
| a look (section 2, "Distinct view")        | any whole view in a frame of its own, as entry 7 counts; only one after a quarter of the part's width | the first. The second is printed beside it: entry 12 decides, and can leave a part out of the draw until it has moved                                                      |
| "at least 64 px wide"                      | the box's width; the shorter side                                                                     | the width. The shares are printed without this line too                                                                                                                    |
| "enough of the frames that will be worked" | how many crops go to others meanwhile                                                                 | only the part's own frames, as the plan's trial counted                                                                                                                    |
| "HOLD: … or 3 s pass"                      | the forecast ends there too                                                                           | that clock is entry 12's; the page says how many parts are in view for longer                                                                                              |

### The properties

Each gets a test on drawn belts, and at least one broken tracker that it catches.

1. A box belongs to one track at most, and a track takes one box a frame.
2. A number is never given twice in a run.
3. The order in which the boxes come in changes nothing, the numbers included.
4. The belt running the other way and the picture mirrored change nothing but the mirror, and which part gets a crop is not changed either.
5. Other numbers on the tracks, the same parts get the crops.
6. A part that runs evenly keeps its number through any gap shorter than the coasting time, at 30, 7.5 and 6 frames a second.
7. After a gap longer than the coasting time it does not.
8. Two parts that lie close or touch, running evenly, never exchange their numbers, on true boxes and when one box holds both for a while.
9. A new part that comes in where another has just left gets a number of its own.
10. Every track ends, once, with one word, and none is left when the run ends.
11. No crop goes to a part that can no longer reach a verdict while another still can; never more than `rung.crops`; no part twice in a frame; none is left over while a part could use it.
12. Nothing is carried from one run to the next.
13. A shift of the picture that is not sure changes nothing, and one that is wrong and called sure costs an evenly running belt no number.

14. Among parts equally near to a verdict the one that leaves first goes first, then the lot decides, and the lot serves neither side of the belt. (Added with the changes below.)
15. In a row of parts that are all alike, on an even belt, each keeps its number while the first ones leave. (Added with change 11.)

### What the drawn belts changed, before any figure of calibration

31 December 2026. The properties were asked of every candidate on drawn belts first. Each of these changes answers a belt on which numbers were lost, and holds for every candidate alike. The sentences above stand as they were pushed at 15:34 UTC; where they differ, these count.

1. **A side that the frame cuts is not known.** It was to stay at the border. Between two worked frames the belt can carry it 130 px into the picture, and the part then fitted its follower better than itself. Now that side may lie anywhere from the border to where the belt has carried it, and when the other side is free, the box is compared from there.
2. **A track ends when less than an eighth of its place is in the frame,** not a quarter. A box is handed in from a quarter on, and a breath of 5 px decided between the two. The place is reckoned with the size that the part had when no side was cut. It ends before the boxes are given out, so that a leaving part cannot take a box on its last frame.
3. **A box that holds two tracks' places belongs to neither for that frame.** When another track without a box has three quarters of its place inside, as has the one that the box fits best, that one stays where it was looked for and learns no speed from it. It counts as not found, so no crop shows two parts under one number. The other coasts.
4. **In the election a track gives as many points as the IoU of the box it finds,** not one: a lucky touch outvoted an exact fit. **A box that the frame's border cuts needs no explanation,** as the rule says and the first code did not do. **A shift costs up to half a point, at the farthest one allowed:** with a single track in view the noise chose between a near box and a far one, and a belt that starts with a wrong speed keeps it.

### What the first count on calibration changed

31 December 2026, 17:30 UTC, after runs 53005003010 and 53007740782 had ended without a choice. Step 1 above compares the two simple trackers at their own best numbers with every other form at the starting numbers. "Still" and "centre" had been given a beginning at the second box and 200 ms, all others began at the first and coasted 333 ms, and each of the seven was dropped for keeping fewer parts than a simple one in two to six of the 96 cells and categories. The two simple ones then fell for the properties, and nothing was left.

**So every form now gets its own best numbers first,** by the grids and ties of step 2, as the simple ones did; then the forms are compared, with the same cost, the same ties and the same two reasons to drop one; then the pairing. "The form once more" has no work left and goes. Nothing else changes: no figure, no weight, no grid, no candidate. **What had been seen by then:** for each dropped form the cells and the differences (0.06 to 0.18 fewer parts kept), and the numbers of the two simple trackers. No cost of any form had been seen.

### What the second count on calibration changed

31 December 2026, after run 53009181229. With its own best numbers every form that looks ahead was dropped again, now for a cause of its own: at 30 frames a second on bent boxes it kept 7 to 13 fewer of 100 boards and cashews than the simple tracker. No cost had been printed. Looking at how those parts were lost, on calibration's 200 clean boards and cashews, showed that most of them had views with no number at all, and that change 3 above was to blame: a track begun on a false box coasted inside the real part's box, and the box was taken for one that holds two. Looking further on drawn belts, at every coasting time of the grid, showed five more places where the code did not do what the words say. All of it holds for every candidate alike.

5. **A box holds two only if it fits the outline of both places better than the one place alone.** A real box round two parts does; a part's own box with a ghost inside does not.
6. **A hidden side is reckoned from the size, once the part has been seen whole.** Until then it may lie wherever change 1 allows, and in the question of change 3 as well.
7. **A lone free side that has moved more than 20 px from what is expected tells no speed.** Before, it was believed when the other side was hidden.
8. **In the election a track explains only the box that it fits best;** it can take no other. A box "would have been in view" when at least half of it would have been, since boxes are handed in from a quarter on. And a track that finds no box costs no point: a missed part is common, one in ten here, and a box out of nowhere is rare.
9. **No pair may lie farther apart than a shift may reach:** 45 px for a thirtieth of a second, and 100 px however short the time. An IoU of 0.1 let a board 552 px wide jump 300 px to a box on nothing.
10. **A gap exactly as long as the coasting time is not longer than it.** The last bit of a floating number used to decide.

### What the third count on calibration changed

31 December 2026, after run 53017144154. It ended without a choice once more. Every form that looks ahead was dropped for boards under severe shake at 30 frames a second on bent boxes, where it keeps 5 to 7 fewer of 100 than a simple tracker, and the two that hold an election in every frame with the boxes also for clean boards there (4 fewer). In the other 94 or 92 of the 96 cells and categories none lies under a simple one. And both simple trackers were dropped too: on drawn belts they give a part a second number without any gap, let close parts exchange theirs, and give a new part the number of the one that has just left.

**So the veto now holds only against a simple tracker that is itself still in the running.** It was to keep gains at 6 frames a second from being paid for elsewhere, by falling back on something simpler. Where the simpler thing breaks what a tracker has to hold, there is nothing to fall back on, and the veto left no tracker at all. The properties are therefore asked first, of all nine, and the veto after them. This is a change to the rule made after its outcome was seen, and it is told as such: what a simple tracker keeps more of stands in every table beside the one that was taken. **Still not seen by then:** the cost of any form.

### What a drawn film changed after the first choice

31 December 2026. Run 53019756590 ended with a choice: "always by both", at a cost of 0.173. Before anything was frozen, the drawn films below were run with it, and a row of parts that are all alike lost every number at 7.5 and 6 frames a second as soon as its first part left the picture.

11. **Only a track that should be in view at its own speed has a vote in the election.** A part that had just left got its vote back under any shift that pulled the whole row back by one place, and so the wrong shift won by one vote. Now the same tracks vote on every shift. A property and a broken tracker hold it.

**The whole choice is then made once more, by the same rule and the same grids.** This change came from a film and not from a figure of calibration, but the costs of the nine forms had been seen by then.

### What the reading of the frozen head changed

31 December 2026, 21:58 UTC. Four readers who had not seen the design read the head `5cd7c38`, a fifth tried to refute what they had found, and the coordinator decided what follows without asking which answer gives the best figure. **Test had not been looked at. Calibration had been,** and more of it than before any other change: the readers counted the frozen tracker with nearly every one of these changes tried alone and together. The main figures: cost 0.170 as frozen, 0.143 to 0.149 with change 12 in its three possible forms, 0.166 with change 15 alone and 0.134 with both; 0.163 with the memory that the new step below asks about, 0.122 with all three; and 0.55 and 0.53 of the capsules kept under severe shake on right boxes, which become 0.84 and 0.77 with change 12 and about 0.95 and 0.94 with 15 as well. The log has the rest.

**The tracker**

12. **A speed is known or not known for each axis by itself.** Change 7 says that a side can tell no speed. The code took such an axis for standing still as soon as the other axis told something: a part that comes in over the left or right edge shows its height, so under a shake it was looked for at rest, was no longer given the others' median, and pulled that median down. It was the first speed of 974 of 2,560 capsule tracks under severe shake at 7.5 frames a second. **This was a fault of the code, and most of what the page said of capsules under shake came from it.** An axis that a track does not know now takes the median of the others on that axis, or none if nobody knows it. Not "no speed until both are known": a part cut at top and bottom for good would never get one. For the forms "first by …" it means that the election is held while nobody has a speed on one of the two axes.
13. **A box holds two only if the track that it fits best has three quarters of its place inside as well.** Change 3 says so. The commit of changes 5 to 10 (`07329fd`) had taken it out, and nobody was told.
    **The same commit took out "stays where it was looked for".** Since then a track in a common box goes on from its last own box, at its own speed. That stands, and whether it carries the shift that was elected meanwhile is asked by the step below.
14. **Among tracks that began in the same frame, those nearest to the middle of the picture ask first** which shift it could be, as the lot goes by that distance. They were taken from the top, so on a shaken belt a picture upside down gave other numbers, and property 4 was not true.
15. **Only a track that has a vote proposes a shift.** This is a new rule and no mend. Change 11 took the vote from a track that should not be in view and left it the right to propose, and on a full belt the four seen longest are those that are about to leave. The reason does not hang on a figure, but the figures had been seen.

**The choice**

- **One step more, for the winner alone and after the pairing: does a track that is not seen in a frame carry the shift that was elected there?** "No", as it is now, and "yes": the shift is added to its place in every frame in which it has no box of its own, and forgotten when it has one again. The rule was silent. The same cost decides, and a tie goes to "no". A candidate that breaks a property is not taken here either, nor in the step of the pairing.
- **Of two middle values the lower is taken.** The rule says "the middle one of the tied" for the least IoU, and with four tied values there are two. The code took the lower and nobody had said so. What the other gives is printed.
- **A tie is drawn against the best candidate that is left,** not against the best of all. That was changed at 16:36 UTC (`2373341`), with nothing of calibration counted, and stood in the log only.

**What is counted**

- **A box round two other parts is a box of another part.** The words said so, "a box round two parts may carry the number of either", and the code left such boxes out.
- **"No choice passes" gives threes to the defective parts first, then fours.** In fours for everybody it was no bound, and the rule's own choice passed it.
- **"Could have made it, by the truth"** asks the looks that the part truly still needs, three in all if it is defective, and not the four that the forecast has to assume. And it has been counted over the frames in which a part can be looked at, and not over those in which 0.9 of it is in view, since `0621dc5`: changed after calibration's first whole report had been read, and told in the log only.
- **The forecast gets the tolerance that change 10 gave the coasting time,** for a part that leaves exactly on a worked frame.
- **A schedule that is missing among the picture's shifts is an error.** It was taken for "no picture".

**Two more properties,** each with a broken tracker, and property 4 asked on shaken belts too:

16. On a belt that is shaken anew in every frame each part keeps its number, those that come in among them.
17. A box on nothing that appears inside a part costs that part neither its number nor a view.

**What three of the properties ask, and what they do not.** Their words above promise more than was asked. Property 6 asks a part that has been seen before the gap, from the ninth worked frame of a film on: a part seen once at the edge and then missed can lose its number to the next one. Property 8 asks two parts that have both been seen alone for two worked frames before they come under one box. Property 15 asks a row that comes into an empty picture: a run that begins on a full belt of like parts may lose every number when the belt moves more than half the way from one part to the next between two worked frames.

**What no property holds.** Each change was taken out of the tracker that was frozen second, one at a time, and all 17 properties were asked again. Without 1, 2, 3, 4, 5, 6, 8, 10, 11, 12 or 14 one of them breaks. **None breaks without 7, 9, 13 or 15, without the word "better" taken strictly, without the second try that leaves the common shift out, without the picture's shift, without the shift that a track carries, or with the best pair first.** What holds them was counted later, on the tracker that was taken. Change 15, the picture's shift and the shift that a track carries rest on the count on calibration: without them the cost is 0.012, 0.004 and 0.014 higher, and none is a tie. "Better" taken strictly moves no count there, and the two pairings are a tie. **7, 9, 13 and the second try rest on no count either** ([Known and not taken](#known-and-not-taken)).

**Which of the changes above were changes of the words.** The page said of changes 5 to 10 that the code had not done what the words say. That is true of 5, 6, 10 and the first half of 8. Changes 7 and 9 and the end of 8 ("a track that finds no box costs no point") changed the rule, after 200 boards and cashews of calibration had been looked at. And the purpose given above for the veto, to keep gains at 6 frames a second from being paid for elsewhere, was not in the pushed rule: it was given afterwards.

**"Centre" is left as the plain tracker it is.** Changes 1 to 10 are said above to hold for every candidate alike; for "centre" they never did. It has no limit but its reach, no tolerance in its coasting time, and ends a track by that time alone.

**What came up while this was written into the code,** before the choice was made again:

- **"Better" in change 5 means better.** Where the other track's place lies wholly inside the box, the outline of both is the one place, and the last bit of a floating number decided whether it fitted better. On one shaken belt of 400 that gave other numbers upside down. An equal fit is no better fit now. This was not among what had been decided. Counted alone on calibration it moves one capsule of 1,833 in one cell of the 96.
- **Property 16 asks whole views, on belts shaken by up to 15 px on each axis anew in every frame,** with parts 60 px and more apart. A sliver that shows at the edge, is gone in the next frame and then comes as a part cannot be told from two parts, and a last sliver that a shake brings back gets a number of its own. By whole views the mended tracker keeps every part on 200 such belts at all three rates; the frozen one lost some on 91 of them at 7.5 frames a second and on 121 at 6.
- **An axis without a known speed sets no limit to the forecast,** as a track without a speed never did.
- With the numbers of the old choice, changes 12 to 15 cost 0.135 on calibration. That had been seen before the choice was made again.

**The whole choice is then made once more,** by the same grids, the same cost and the same two reasons to drop a candidate, over the same shifts of calibration.

**What it gave,** run 53048471524, 22:46 UTC: "always by both" again, with a least IoU of 0.3, 500 ms, the first box and 533 ms. The greatest sum of IoU is better by 0.0009 and no tie, so it is taken, and the pairing moves from the evaluation into the core as it was counted. Carrying the elected shift is better by 0.015 and is taken. The cost is 0.107, where the tracker that was frozen first had 0.170. After that one more thing was changed in the code of the choice, and it moves no figure: `choice.json` names the cells in which the tracker at the end lies under a simple one, and no longer those of its form before the last two steps. Run 53052500674 then made the whole choice again with the files as they were frozen then.

### One step more, after the second reading

1 January 2027, 00:40 UTC. Three readers who had not seen the design read the head `ffc99ab`, a fourth tried to refute what they had found, and the coordinator decided what follows. They found no fault against the words of this rule. They found the cause of the worst figures on the page.

**The cause.** A part that has just been found for the second time reads its speed over one interval, and the whole throw of the camera goes into it. For capsules under severe shake at 6 frames a second on right boxes that speed lies 40 px a worked frame (median) from the speed of those that have been found five times or more, 21 px at the third find, 4 at the fourth and 2 at the fifth; on a clean belt it is 1 px at the second and less after that. So the parts disagree with each other, and no one shift fits them all. Nothing in the rule said that such a speed is worth less than one that was read over half a second.

**The step: from when on does a track go by its own speed?** It is asked for the winner alone, after the form and before the pairing: first what a track expects, then who gets which box, then what a track without a box carries. Three values, the simplest first:

1. **at once,** as until now;
2. **once it was read over half the window** of the chosen time, or over the longest time that any track has, if nobody has half;
3. **once it was read over the longest time that any track has.**

Until then the track goes by the median of those that are so far, for each axis by itself. Somebody always is, for the longest time is one of theirs; where nobody else is, that one is the track itself, and it goes by its own. The same cost decides, a tie with the best goes to the simpler value, and a value that breaks a property is not taken. Then the pairing and the carried shift are asked as before, of what this step gave.

Four readings that the words leave open, settled here:

- **"Read over"** is the time between the two sights from which the speed on that axis was last read. It is asked anew in every frame, so a track can go back to the median. An axis that a side tells nothing of keeps its speed and that time.
- **"Goes by"** holds for everything that a track expects: where it is looked for, which free side of a box is believed (change 7), and the median itself, which a track without a speed and the belt as a whole take in the election. It is then the median of those alone that are so far.
- **The choice of crops** is still told the track's own speed, as its rule says.
- **The step is asked of a form that knows the others' speeds,** for the other three have no median to go by.

**This is a new rule and no mend, and its figures had been seen.** The readers counted it with the numbers that were frozen: the cost goes from 0.1068 to 0.0937 with the second value and to 0.0923 with the third. Of the capsules under severe shake on right boxes 0.87 and 0.84 keep their number at 7.5 and 6 frames a second as frozen, 0.95 and 0.95 with the second, 0.97 and 0.97 with the third; on bent boxes 0.63 and 0.61, 0.73 and 0.74, 0.77 and 0.78. Those that share a number at 6 on right boxes go from 154 to 32 and to 17. It had been seen too that with the third value the greatest sum of IoU becomes a tie with the best pair first (0.0001), so that the pairing may go back.

**What speaks against it had been seen as well.** On drawn belts a part that runs at 1.6 times the belt's speed, with one box in ten missed, is lost on 67 of 200 as frozen, on 69 with the second value and on 79 with the third. And it buys right numbers and hardly any looks: at the phone's sum under severe shake 0.210 of the capsules get enough as frozen and 0.212 with the third. Two parts under one number is what this rule calls the worse mistake, and that is the reason to ask.

**A test goes with it,** on a belt that is shaken harder than that of property 16, by 25 px and more, with a tracker without the step as the broken one. It is not among the properties that drop a form, for the forms are asked before the step. If nothing holds there for certain, the page says so.

**The whole choice is then made once more,** by the same grids, the same cost and the same reasons to drop a candidate, and this time the picture's shift of calibration is read anew in the same run, for that way will be gone on test.

**This is the last change of the rule before the look at test.** Calibration has been looked at so often by now that its figures are those of a tracker fitted to it. After this freeze the tracker is opened again only for a fault against the rule's own words. Whatever else is found, by whomever, is a limit on the page.

**What it gave,** run 53066679804, 01:41 UTC: the picture's shift read anew is byte for byte the old one in all 1,600 sequences, and every round up to the form gives what it gave before: "always by both" with a least IoU of 0.3, 500 ms, the first box and 533 ms. Then, by the cost:

| The last steps, in their order           | Cost   | More than the best left           |
| ---------------------------------------- | ------ | --------------------------------- |
| its own speed at once                    | 0.1228 | 0.0167 (0.0119 to 0.0212)         |
| its own speed after half the window      | 0.1107 | 0.0046 (0.0030 to 0.0062)         |
| **its own speed after the longest time** | 0.1061 | –                                 |
| **the best pair first**                  | 0.1061 | –                                 |
| the greatest sum of IoU                  | 0.1062 | 0.0000 (-0.0009 to 0.0010), a tie |
| a track without a box carries no shift   | 0.1061 | 0.0140 (0.0094 to 0.0188)         |
| **it carries the elected shift**         | 0.0921 | –                                 |

So the greatest sum leaves the core again. No value broke a property. With the numbers of the second freeze the step gives 0.0933 and 0.0916 here, where the readers had 0.0937 and 0.0923: they had kept one time for each track and not one for each axis, and had asked the step only of the place where a track is looked for. Run 53071123091 made the whole choice again with the files as they are frozen, and gave the same choice byte for byte.

**What speaks against it, counted again:** on 800 drawn belts of its own this page finds the part at 1.6 times the belt's speed lost at 7.5 frames a second on 268 at once, 289 after half the window and 300 after the longest time, and at 6 on 401, 417 and 428. At 1.3 times the speed it is 40, 43 and 52, and 99, 109 and 123. On a reader's 800 belts it went from 170 to 223 at 7.5 and from 275 to 353 at 6. So the price is up to about one belt in ten at either rate, and how large it is rests on how the belts are drawn. At the phone's sum under severe shake 0.210 of the capsules got enough looks at once and 0.219 do now.

**The test on a harder shake asks for a count.** Drawn belts shaken by up to 25 px on each axis lose a number here and there even with the step, so nothing holds for every one of them. The test shakes 100 belts by up to 40 px, and at 7.5 and 6 frames a second at most 5 may lose a number. The tracker that was frozen second loses one on 25 at 7.5. At 30 frames a second a shake of 40 px takes a number on about a third of the belts with the step and without it, and the test does not ask there.

**How hard the drawn shakes are.** What the camera throws between two worked frames, median and 90th percentile: under severe shake on calibration's capsules 14 and 27 px at 30 frames a second, 41 and 71 at 7.5, 44 and 75 at 6, and up to 123. Property 16 shakes by up to 15 px on each axis: 15 and 26 px at every rate and never more than 42, about a third of severe shake at 7.5 and 6 frames a second. So it holds for a mild shake only. Of 200 drawn belts at 30, 7.5 and 6 frames a second a number is lost on:

| Drawn belts of 200 that lose a number, shaken by up to | The tracker frozen second | The one that is taken | The same from two other seeds |
| ------------------------------------------------------ | ------------------------- | --------------------- | ----------------------------- |
| 15 px on each axis                                     | 0, 0, 0                   | 0, 0, 0               | 0, 0, 0 and 0, 0, 0           |
| 25 px on each axis                                     | 1, 7, 8                   | 0, 1, 0               | 0, 1, 1 and 0, 0, 1           |
| 30 px on each axis                                     | 3, 18, 32                 | 3, 0, 2               | 4, 2, 2 and 3, 1, 1           |
| 40 px on each axis                                     | 62, 53, 75                | 61, 1, 4              | 66, 4, 4 and 63, 4, 6         |

**Property 17 holds on boxes that are exactly right.** When the parts' edges breathe by 5 px, a box of 70 by 60 px on nothing that appears inside a part for two frames costs the part a view on 30, 16 and 23 of 193 drawn belts at 30, 7.5 and 6 frames a second, and never its number. A box of 0.9 of the part's sides costs it a view on 163, 98 and 103 and its number on 10, 11 and 6.

**What no property holds now.** Each change was taken out of this tracker, one at a time, and all 17 properties and the test on a harder shake were asked. Going by its own speed at once breaks the new test, and that alone. None breaks without 7, 9, 13 or 15, "better" taken strictly, the second try, the picture's shift or the carried shift, nor with half the window in place of the longest time.

### What is counted besides, after the third reading

1 January 2027, 03:17 UTC. Three readers who had not seen the design read the head `dd4348b`, a fourth tried to refute what they had found, and the coordinator counted all of calibration again and decided what follows. Written anew from these words the step gave the same answer in 985,464 questions on calibration. **The tracker, its numbers, the choice of crops, the candidates, the code that chose, the properties and what was chosen do not change by a byte.** What changes is what the report counts.

**What was missing.** This page says "a phone's rate" and means every fourth or fifth frame of the camera. A phone at its own sum does not play that. At 173 ms a frame the worked frames lie mostly five or six camera frames apart, at 223 ms six or seven, and three of them in a row take longer than the 500 ms of coasting in 0.50 and 0.99 of all cases. Who keeps the number there was told nowhere, and after the look nobody could have told it for test.

**So the numbers are counted at the phone's two sums as well,** 173 and 223 ms, by the schedules that the looks use already, for the tracker and the two simple ones beside it, under the same four conditions and on both kinds of boxes. Every row that the report has now stays as it is, its counts and its intervals. The new rows get a table of their own here, and on the page of test.

**These figures had been seen,** by the readers, by the coordinator and here, before this was written. Kept with bent boxes, at 6 frames a second as published, at 173 ms and at 223 ms: clean capsules 0.894, 0.848 and 0.848; capsules under severe shake 0.795, 0.724 and 0.692; clean candles 0.970, 0.948 and 0.813; candles under severe shake 0.943, 0.892 and 0.775. With right boxes clean belts keep 0.999 to 1.000, and capsules under severe shake 0.964 and 0.941 where it is 0.977 at 6. On clean belts with bent boxes 5 of 400 candles share a number at 173 ms and 63 at 223. Coasting for 750 ms had been counted there too: 0.1066 against 0.1157 at 173 ms, a tie, and 0.1846 against 0.2053 at 223 ms, 0.021 less (0.003 to 0.038). The rule does not ask the coasting time again, and the end was set before these figures were known, so 500 ms stays.

### How calibration and test are read beside each other

Written before the look, and in the plan's amendment too.

- **A row is called different when test and calibration lie more than three standard errors apart:** 0.77 times the root of the summed squares of the two printed widths. Otherwise the two agree within their spread. A row in which either has no spread is only reported.
- **What chance does.** Two sets drawn from calibration's own pairs, 10,000 times, each with its own intervals: in 3 of 100 tables at least one of the 23 rows is called different. About 15 rows have a spread, and of these one in six lies outside the other set's own interval; in 89 of 100 tables at least one does. That is no sign.
- **Answers 1 to 4 stay calibration's, and each number in them gets test's figure beside it,** whether it holds or not. What has no row among the 23 stands in a second table that was fixed with them: the lowest share at each rate, "still" and "centre", the bounds, 125 ms, and the largest gap to the bound. After the third reading it gets more, and the 23 rows and their odds stay as they are: for each of the phone's two sums the share kept of each category on clean belts with bent boxes, kept and shared for the capsules under severe shake on right and on bent boxes, and the candles that share a number on clean belts with bent boxes; the candles' gap under severe drops with the true numbers; and the capsules with enough looks at the phone's sum on bent boxes, with the tracker's numbers and with the true ones.
- **Two numbers of answer 2 get no figure of test:** the 0.74 and 0.85 of the pictures under severe shake that the quality gate lets through at 7.5 frames a second, for test was not read at that rate.
- **Eight of the 23 rows can never be called different,** whatever test shows, since calibration has no spread in them: the four of answer 1 with right boxes, where every part keeps its number, cashews and boards at the phone's sum, candles with the second crop, and fair turns. A loss there is told in words, with its count.
- **"Fewer than half get enough, so a phone does not inspect it"** is asked of both sets. If they disagree, both are told.
- All other tables of test are published as they come out, on a page of their own.

### Films that are drawn and not guessed

A photograph on a belt runs evenly on a straight path. These do not, and are made of boxes alone: a hand that brings one part, turns back and stops; a belt that stops for a second and runs on; a belt that goes by steps; two parts at different speeds, one overtaking the other; a part taken away and another laid on its place after 100 to 900 ms; a row of like parts whose shift the picture reads one place wrong and calls sure. No candidate is chosen by them. What they show stands on the page.

### Then

The tracker, the choice of crops, the numbers and every file that decides a figure are frozen by SHA-256 in an amendment of the plan and pushed. Somebody who has not seen the design reads them. Test is reported once, after the coordinator's word, on all 400 photographs under the same four conditions, and what it shows is published as it comes out. No figure of this page has a gate.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
