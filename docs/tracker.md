# The tracker

Plan entry 11. The question: **does a part keep its number from the first frame it is seen in until it leaves, and do the crops go to the parts that can still get a verdict?** Entry 12 builds its evidence on these numbers. A part that is lost and found again needs three or four new views; two parts under one number give a verdict on a part that nobody saw.

No locator and no verifier exist yet. The boxes come from the truth, as they are and bent on purpose, and the eye behind the crops is always right. Every figure is from **calibration** unless it says that it is drawn, 400 photographs: 400 candles, 1,837 capsules, 100 cashews and 100 boards. **Test has not been looked at.** [The rule](#the-rule) below was pushed before there was a tracker. It was changed after that, 15 times in what a tracker does and besides in how one is chosen and in what is counted; each change stands there with what had been seen by then. A first tracker was frozen, read by others and found to have a fault; this page is of the second.

## The answer

1. **On an evenly running belt with right boxes every one of the 2,437 parts keeps its number,** at 30, 7.5 and 6 frames a second. With boxes bent in four ways it is 0.89 (capsules at 7.5 frames a second) to 0.99 of a category's parts. The two simple trackers beside it, IoU without prediction and the nearest centre, keep 0.01 and 0.05 of the capsules at 6 frames a second on right boxes, and 0.00 and 0.01 on bent ones.
2. **Under severe shake at a phone's rate it holds for most capsules on right boxes and for fewer than two in three on bent ones.** Of 1,837 capsules 0.87 keep their number at 7.5 frames a second with right boxes and 0.84 at 6; with bent boxes 0.63 and 0.61. On right boxes 0.05 and 0.08 of them share a number with another part, on bent ones 0.19 and 0.21, there seldom with nothing instead of a part. The quality gate does not stop such a film: at 7.5 frames a second it lets 0.74 of the pictures under severe shake through ([quality.md](quality.md)). Entry 12 has to.
3. **A phone does not inspect capsules.** At its sum of 173 ms a frame and one crop, 0.24 of the capsules get enough looks for a verdict. No choice of crops could give more than 0.25 of them enough. With a second crop it is 0.36 of at most 0.39. Of the candles 0.79 get enough with one crop and 1.00 with two; cashews and boards all do. The plan's 35 % for capsules at 8 frames a second is 0.34 here.
4. **By fair turns a phone would inspect no capsule at all** (0 of 1,837). On clean belts with right boxes the rule stays within 0.04 of what no choice can pass, in every category and at every rate; under severe drops within 0.05, and on bent boxes, where numbers get lost, within 0.21.
5. **A part laid in the place of another within half a second can take over its number,** and nothing here can tell. At the camera's rate it always does up to 467 ms; at a phone's it always does up to 267 ms at 7.5 frames a second and 333 at 6, and up to 367 and 467 it rests on which frames were worked. From 500 ms on it gets its own.
6. **It takes 0.70 ms a frame with 18 parts on the belt and 1.06 at 4× throttle,** the crops included, at the 95th percentile on the slowest of eight runners; on a belt that is shaken anew in every frame 0.23 and 1.42. The plan allows 1 and 2. With 40 parts it is 1.06 and 3.13, over both.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## How it works

For each worked frame (`core/src/track.ts`, numbers in `core/src/tracking.ts`):

1. **Where each track should be:** its last box, moved on by its own speed for the time that has passed. The speed is known for each axis by itself; on an axis that a track does not know yet it takes the median of the others.
2. **An election:** do all parts together lie elsewhere than expected, because the camera shook or because nobody has a speed yet? The boxes propose shifts, and so does the picture's own shift where the quality gate is sure of it. Each track that should be in view votes for a shift by how well a box fits there; boxes out of nowhere vote against it.
3. **The greatest sum:** the boxes go to the tracks so that the sum of their IoU is the greatest there is, and no pair counts under 0.3 (`core/src/greatest.ts`).
4. **What is left over:** a box without a track begins one, at once. A track without a box coasts for 500 ms, then ends; it ends at once when less than an eighth of its place is still in the frame. In a frame in which a track has no box of its own it carries the shift that was elected there, until it has a box again.

| Chosen                                             | Value                                                                        | What was tied with it                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| the form                                           | "always by both": an election in every frame, from the boxes and the picture | nothing                                                       |
| the least IoU                                      | 0.3                                                                          | 0.2 with 750 and 1,000 ms, 0.3 with 750, 0.4 with 500 and 750 |
| how long a track coasts                            | 500 ms                                                                       | the same                                                      |
| when a track begins                                | at its first box                                                             | nothing                                                       |
| over how long a speed is read                      | the last 533 ms                                                              | nothing                                                       |
| the pairing                                        | the greatest sum of IoU                                                      | nothing                                                       |
| does a track without a box carry the elected shift | yes                                                                          | nothing                                                       |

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
- **Two last steps for the winner alone.** The pairing by the greatest sum of IoU is better than the best pair first by 0.0009 (0.0001 to 0.0019), so little that it could be left out, but no tie, and the rule takes what is better. **A track without a box that carries the elected shift is better by 0.015 (0.011 to 0.019):** on bent boxes under severe shake 0.63 and 0.61 of the capsules keep their number at 7.5 and 6 frames a second with it, and 0.35 and 0.39 without.
- **The cost weighs right and bent boxes alike, and here they pull against each other.** A speed read over 533 ms instead of 267 steadies the tracker on bent boxes and makes it slower to learn on right ones: under severe shake at 6 frames a second 0.84 of the capsules keep their number on right boxes and 0.61 on bent ones; over 267 ms it would be 0.90 and 0.42.
- **By the rule as it was first pushed no tracker would have been taken.** Its veto dropped whatever keeps fewer parts than a simple tracker in any of the 96 cells and categories, and the taken one does so in two: under severe shake at 30 frames a second on bent boxes it keeps 0.88 of the boards where "centre" keeps 0.98, and 0.87 of the cashews where "centre" keeps 0.94. Where a part is much larger than its way between two frames, a prediction adds little. The simple two were dropped for what they break: on drawn belts they give a part a second number without any gap, and a new part the number of the one that has just left.
- **"Centre" is the plain thing it is.** The limits that the changes of the rule gave to all others (how far apart a pair may lie, the last bit of the coasting time, the early end of a part that leaves) it does not have.

## Who keeps their number

**Kept:** every whole view of the part carries one number, and that number never was another part's or nothing's. **Shared:** it was. **Lost:** the rest. Intervals by pairs of photographs, 2,000 draws. Two figures in a cell are right boxes and bent ones; "still" and "centre" are the two simple trackers. "Shared", "lost" and "found again" count parts; "exchanged" counts times, so one part can count more than once; the last two count numbers.

**Where nothing was lost there is no spread to draw, and that is no certainty.** Each category has 50 pairs of photographs here. If 7 pairs in 100 held a loss, 50 pairs without one would still come out once in 40 times.

| Part, condition, frames a second | Parts       | Kept, true boxes       | Kept, bent boxes       | Shared    | Lost      | Exchanged, times | Found again | Two under one number | Tracks on nothing | Still, kept | Centre, kept |
| -------------------------------- | ----------- | ---------------------- | ---------------------- | --------- | --------- | ---------------- | ----------- | -------------------- | ----------------- | ----------- | ------------ |
| candle, clean, 30                | 400 / 400   | 1.000 (no spread)      | 0.985 (0.970 to 0.998) | 0 / 6     | 0 / 0     | 0 / 0            | 0 / 6       | 0 / 0                | 239 of 644        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, clean, 7.5               | 400 / 400   | 1.000 (no spread)      | 0.975 (0.958 to 0.990) | 0 / 7     | 0 / 3     | 0 / 0            | 0 / 10      | 0 / 0                | 192 of 602        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, clean, 6                 | 400 / 400   | 1.000 (no spread)      | 0.968 (0.948 to 0.985) | 0 / 6     | 0 / 7     | 0 / 0            | 0 / 9       | 0 / 0                | 190 of 599        | 0.36 / 0.09 | 0.91 / 0.25  |
| candle, severe drops, 30         | 400 / 400   | 1.000 (no spread)      | 0.955 (0.922 to 0.983) | 0 / 12    | 0 / 6     | 0 / 3            | 0 / 19      | 0 / 3                | 217 of 634        | 0.13 / 0.10 | 0.35 / 0.27  |
| candle, severe drops, 7.5        | 400 / 400   | 0.963 (0.905 to 1.000) | 0.833 (0.765 to 0.892) | 0 / 30    | 15 / 37   | 0 / 13           | 16 / 78     | 0 / 13               | 173 of 642        | 0.02 / 0.01 | 0.11 / 0.03  |
| candle, severe drops, 6          | 400 / 400   | 0.955 (0.897 to 1.000) | 0.743 (0.665 to 0.810) | 0 / 58    | 18 / 45   | 0 / 45           | 20 / 123    | 0 / 45               | 159 of 681        | 0.01 / 0.00 | 0.07 / 0.03  |
| candle, severe shake, 30         | 400 / 400   | 1.000 (no spread)      | 0.968 (0.943 to 0.988) | 0 / 10    | 0 / 3     | 0 / 0            | 6 / 14      | 0 / 0                | 236 of 647        | 0.89 / 0.59 | 1.00 / 0.92  |
| candle, severe shake, 7.5        | 400 / 400   | 1.000 (no spread)      | 0.948 (0.917 to 0.973) | 0 / 12    | 0 / 9     | 0 / 5            | 14 / 39     | 0 / 5                | 189 of 623        | 0.00 / 0.00 | 0.54 / 0.10  |
| candle, severe shake, 6          | 400 / 400   | 0.990 (0.970 to 1.000) | 0.940 (0.915 to 0.963) | 4 / 18    | 0 / 6     | 4 / 7            | 8 / 32      | 4 / 7                | 186 of 609        | 0.00 / 0.00 | 0.22 / 0.06  |
| candle, severe motion, 30        | 400 / 400   | 1.000 (no spread)      | 0.985 (0.970 to 0.998) | 0 / 6     | 0 / 0     | 0 / 0            | 0 / 6       | 0 / 0                | 239 of 644        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, severe motion, 7.5       | 400 / 400   | 1.000 (no spread)      | 0.975 (0.958 to 0.990) | 0 / 7     | 0 / 3     | 0 / 0            | 0 / 10      | 0 / 0                | 192 of 602        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, severe motion, 6         | 400 / 400   | 1.000 (no spread)      | 0.968 (0.948 to 0.985) | 0 / 6     | 0 / 7     | 0 / 0            | 0 / 9       | 0 / 0                | 190 of 599        | 0.36 / 0.09 | 0.91 / 0.25  |
| capsules, clean, 30              | 1837 / 1833 | 1.000 (no spread)      | 0.914 (0.903 to 0.926) | 0 / 93    | 0 / 64    | 0 / 57           | 0 / 150     | 0 / 67               | 244 of 2200       | 0.75 / 0.33 | 0.90 / 0.49  |
| capsules, clean, 7.5             | 1837 / 1833 | 1.000 (no spread)      | 0.892 (0.876 to 0.907) | 0 / 97    | 0 / 101   | 0 / 55           | 0 / 216     | 0 / 69               | 243 of 2284       | 0.05 / 0.01 | 0.16 / 0.02  |
| capsules, clean, 6               | 1837 / 1833 | 1.000 (no spread)      | 0.894 (0.875 to 0.911) | 0 / 119   | 0 / 76    | 0 / 89           | 0 / 232     | 0 / 96               | 201 of 2214       | 0.01 / 0.00 | 0.05 / 0.01  |
| capsules, severe drops, 30       | 1837 / 1833 | 0.969 (0.930 to 1.000) | 0.882 (0.848 to 0.909) | 0 / 92    | 57 / 125  | 0 / 55           | 64 / 237    | 0 / 66               | 218 of 2273       | 0.01 / 0.00 | 0.04 / 0.02  |
| capsules, severe drops, 7.5      | 1837 / 1831 | 0.968 (0.930 to 0.997) | 0.819 (0.785 to 0.848) | 0 / 103   | 59 / 229  | 0 / 64           | 71 / 382    | 0 / 71               | 203 of 2408       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe drops, 6        | 1837 / 1832 | 0.960 (0.921 to 0.992) | 0.752 (0.711 to 0.787) | 0 / 117   | 73 / 337  | 0 / 71           | 90 / 513    | 0 / 80               | 182 of 2543       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 30       | 1837 / 1834 | 0.993 (0.984 to 0.998) | 0.852 (0.836 to 0.869) | 4 / 163   | 9 / 108   | 4 / 96           | 34 / 298    | 4 / 111              | 239 of 2366       | 0.22 / 0.02 | 0.67 / 0.30  |
| capsules, severe shake, 7.5      | 1837 / 1833 | 0.871 (0.841 to 0.898) | 0.633 (0.603 to 0.664) | 96 / 346  | 141 / 326 | 72 / 232         | 292 / 741   | 66 / 231             | 223 of 3003       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 6        | 1837 / 1832 | 0.839 (0.798 to 0.875) | 0.614 (0.579 to 0.650) | 154 / 385 | 141 / 323 | 137 / 273        | 330 / 762   | 110 / 270            | 191 of 3025       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe motion, 30      | 1837 / 1833 | 1.000 (no spread)      | 0.917 (0.904 to 0.929) | 0 / 87    | 0 / 66    | 0 / 54           | 0 / 148     | 0 / 64               | 244 of 2201       | 0.75 / 0.33 | 0.90 / 0.49  |
| capsules, severe motion, 7.5     | 1837 / 1833 | 1.000 (no spread)      | 0.893 (0.878 to 0.908) | 0 / 95    | 0 / 101   | 0 / 55           | 0 / 215     | 0 / 68               | 243 of 2283       | 0.05 / 0.01 | 0.16 / 0.02  |
| capsules, severe motion, 6       | 1837 / 1833 | 1.000 (no spread)      | 0.894 (0.875 to 0.911) | 0 / 119   | 0 / 76    | 0 / 88           | 0 / 231     | 0 / 95               | 201 of 2213       | 0.01 / 0.00 | 0.05 / 0.01  |
| cashew, clean, 30                | 100 / 100   | 1.000 (no spread)      | 0.960 (0.920 to 0.990) | 0 / 2     | 0 / 2     | 0 / 0            | 0 / 2       | 0 / 0                | 205 of 307        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, clean, 7.5               | 100 / 100   | 1.000 (no spread)      | 0.990 (0.970 to 1.000) | 0 / 0     | 0 / 1     | 0 / 0            | 0 / 2       | 0 / 0                | 169 of 271        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, clean, 6                 | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 3     | 0 / 0     | 0 / 0            | 0 / 4       | 0 / 0                | 156 of 260        | 1.00 / 0.35 | 1.00 / 0.35  |
| cashew, severe drops, 30         | 100 / 100   | 1.000 (no spread)      | 0.950 (0.910 to 0.990) | 0 / 3     | 0 / 2     | 0 / 0            | 0 / 3       | 0 / 0                | 173 of 276        | 0.30 / 0.20 | 0.30 / 0.20  |
| cashew, severe drops, 7.5        | 100 / 100   | 1.000 (no spread)      | 0.900 (0.840 to 0.950) | 0 / 5     | 0 / 5     | 0 / 0            | 0 / 13      | 0 / 0                | 140 of 259        | 0.09 / 0.02 | 0.09 / 0.02  |
| cashew, severe drops, 6          | 100 / 100   | 1.000 (no spread)      | 0.800 (0.720 to 0.880) | 0 / 8     | 0 / 12    | 0 / 0            | 4 / 27      | 0 / 0                | 125 of 257        | 0.04 / 0.02 | 0.06 / 0.03  |
| cashew, severe shake, 30         | 100 / 100   | 1.000 (no spread)      | 0.870 (0.810 to 0.930) | 0 / 8     | 0 / 5     | 0 / 0            | 0 / 14      | 0 / 0                | 201 of 310        | 1.00 / 0.88 | 1.00 / 0.94  |
| cashew, severe shake, 7.5        | 100 / 100   | 1.000 (no spread)      | 0.890 (0.830 to 0.950) | 0 / 9     | 0 / 2     | 0 / 0            | 2 / 17      | 0 / 0                | 159 of 276        | 0.23 / 0.10 | 0.68 / 0.21  |
| cashew, severe shake, 6          | 100 / 100   | 1.000 (no spread)      | 0.900 (0.830 to 0.950) | 0 / 9     | 0 / 1     | 0 / 0            | 4 / 14      | 0 / 0                | 151 of 266        | 0.02 / 0.01 | 0.24 / 0.08  |
| cashew, severe motion, 30        | 100 / 100   | 1.000 (no spread)      | 0.960 (0.920 to 0.990) | 0 / 2     | 0 / 2     | 0 / 0            | 0 / 2       | 0 / 0                | 205 of 307        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, severe motion, 7.5       | 100 / 100   | 1.000 (no spread)      | 0.990 (0.970 to 1.000) | 0 / 0     | 0 / 1     | 0 / 0            | 0 / 2       | 0 / 0                | 169 of 271        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, severe motion, 6         | 100 / 100   | 1.000 (no spread)      | 0.970 (0.930 to 1.000) | 0 / 3     | 0 / 0     | 0 / 0            | 0 / 4       | 0 / 0                | 156 of 260        | 1.00 / 0.35 | 1.00 / 0.35  |
| pcb1, clean, 30                  | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 2     | 0 / 0     | 0 / 0            | 0 / 3       | 0 / 0                | 223 of 326        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, clean, 7.5                 | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 1     | 0 / 1     | 0 / 0            | 0 / 4       | 0 / 0                | 179 of 283        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, clean, 6                   | 100 / 100   | 1.000 (no spread)      | 0.950 (0.910 to 0.990) | 0 / 4     | 0 / 1     | 0 / 0            | 0 / 7       | 0 / 0                | 168 of 275        | 1.00 / 0.36 | 1.00 / 0.33  |
| pcb1, severe drops, 30           | 100 / 100   | 1.000 (no spread)      | 0.940 (0.890 to 0.980) | 0 / 6     | 0 / 0     | 0 / 0            | 2 / 12      | 0 / 0                | 200 of 311        | 0.51 / 0.43 | 0.51 / 0.40  |
| pcb1, severe drops, 7.5          | 100 / 100   | 1.000 (no spread)      | 0.910 (0.840 to 0.970) | 0 / 8     | 0 / 1     | 0 / 0            | 6 / 21      | 0 / 0                | 165 of 290        | 0.22 / 0.10 | 0.19 / 0.07  |
| pcb1, severe drops, 6            | 100 / 100   | 1.000 (no spread)      | 0.910 (0.850 to 0.960) | 0 / 6     | 0 / 3     | 0 / 0            | 8 / 27      | 0 / 0                | 148 of 276        | 0.12 / 0.05 | 0.12 / 0.05  |
| pcb1, severe shake, 30           | 100 / 100   | 1.000 (no spread)      | 0.880 (0.820 to 0.940) | 0 / 7     | 0 / 5     | 0 / 0            | 0 / 9       | 0 / 0                | 222 of 328        | 1.00 / 0.94 | 1.00 / 0.98  |
| pcb1, severe shake, 7.5          | 100 / 100   | 1.000 (no spread)      | 0.910 (0.860 to 0.960) | 0 / 8     | 0 / 1     | 0 / 0            | 0 / 13      | 0 / 0                | 175 of 285        | 0.99 / 0.28 | 0.75 / 0.22  |
| pcb1, severe shake, 6            | 100 / 100   | 1.000 (no spread)      | 0.890 (0.810 to 0.950) | 0 / 9     | 0 / 2     | 0 / 0            | 0 / 15      | 0 / 0                | 162 of 275        | 0.94 / 0.32 | 0.54 / 0.17  |
| pcb1, severe motion, 30          | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 2     | 0 / 0     | 0 / 0            | 0 / 3       | 0 / 0                | 223 of 326        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, severe motion, 7.5         | 100 / 100   | 1.000 (no spread)      | 0.980 (0.950 to 1.000) | 0 / 1     | 0 / 1     | 0 / 0            | 0 / 4       | 0 / 0                | 179 of 283        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, severe motion, 6           | 100 / 100   | 1.000 (no spread)      | 0.950 (0.910 to 0.990) | 0 / 4     | 0 / 1     | 0 / 0            | 0 / 7       | 0 / 0                | 168 of 275        | 1.00 / 0.36 | 1.00 / 0.33  |

- **What costs capsules their numbers on bent boxes is two parts under one box.** Each bend alone, on clean belts: two capsules under one box cost 0.07 to 0.09 of all capsules at every rate; the other three bends together 0.01 to 0.03. **For candles, cashews and boards it is the other way round:** two under one box cost none of them, for they do not lie that close, and the other three bends together 0.01 to 0.05.
- **Most tracks on a belt with one part on it are on nothing** when boxes appear out of nowhere once in fifty frames: about two of three with cashews and boards. Each ends with a word, and a track on nothing that says FAIL is a false alarm.
- **Severe drops cost numbers too,** above all on bent boxes: at 6 frames a second 0.74 of the candles and 0.75 of the capsules keep theirs, against 0.96 and 0.96 on right boxes.
- **A row can still be wrong as a whole.** A track's speed has no limit, so one wrong first match can give a belt a speed that no shift brings back. Many more numbers than parts are the sign of it.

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
| candle, 223 ms, two crops: the phone with a second, clean   | 1.00 (no spread)       | 1.00        | 0.86       | 0.82                  | 1.00                  | 1.00       | 1.00             |
| capsules, 30 a second, one crop, clean                      | 0.96 (0.95 to 0.97)    | 0.96        | 0.94       | 0.92                  | 0.96                  | 0.94       | 1.00             |
| capsules, 30 a second, two crops, clean                     | 0.97 (0.95 to 0.98)    | 0.97        | 0.94       | 0.94                  | 0.97                  | 0.97       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, clean         | 0.94 (0.92 to 0.96)    | 0.95        | 0.92       | 0.87                  | 0.95                  | 0.87       | 0.98             |
| capsules, 125 ms, one crop: as the plan counted, clean      | 0.34 (0.32 to 0.36)    | 0.34        | 0.33       | 0.29                  | 0.34                  | 0.00       | 0.36             |
| capsules, 173 ms, one crop: the phone's sum, clean          | 0.24 (0.22 to 0.25)    | 0.24        | 0.23       | 0.19                  | 0.24                  | 0.00       | 0.25             |
| capsules, 223 ms, two crops: the phone with a second, clean | 0.36 (0.33 to 0.38)    | 0.36        | 0.35       | 0.29                  | 0.35                  | 0.00       | 0.39             |
| cashew, 30 a second, one crop, clean                        | 1.00 (no spread)       | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, clean                       | 1.00 (no spread)       | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, clean           | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, clean        | 1.00 (no spread)       | 1.00        | 0.50       | 0.96                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, clean            | 1.00 (no spread)       | 1.00        | 0.50       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, clean   | 1.00 (no spread)       | 1.00        | 0.50       | 0.95                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, clean                          | 1.00 (no spread)       | 1.00        | 0.51       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, clean                         | 1.00 (no spread)       | 1.00        | 0.51       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 74 ms, two crops: the laptop's sum, clean             | 1.00 (no spread)       | 1.00        | 0.51       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 125 ms, one crop: as the plan counted, clean          | 1.00 (no spread)       | 1.00        | 0.51       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 173 ms, one crop: the phone's sum, clean              | 1.00 (no spread)       | 1.00        | 0.51       | 0.97                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 223 ms, two crops: the phone with a second, clean     | 1.00 (no spread)       | 1.00        | 0.51       | 0.86                  | 1.00                  | 1.00       | 1.00             |

**A phone does not inspect capsules: fewer than half of them get enough looks at its sum,** with one crop or with two. They go by as HOLD, nearly all with the words "not enough looks": with one crop 436 of the 1,837 end with enough looks, 1,334 with "not enough looks" and 67 with "too small". The laptop's sum gives 0.94 of them enough.

Under severe drops:

| Part, worked frames and crops, severe drops                        | Enough for its verdict | Three looks | Four looks | On bent boxes, enough | With the true numbers | Fair turns | No choice passes |
| ------------------------------------------------------------------ | ---------------------- | ----------- | ---------- | --------------------- | --------------------- | ---------- | ---------------- |
| candle, 30 a second, one crop, severe drops                        | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 30 a second, two crops, severe drops                       | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (no spread)       | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 125 ms, one crop: as the plan counted, severe drops        | 0.94 (0.92 to 0.97)    | 0.98        | 0.81       | 0.89                  | 0.94                  | 0.88       | 0.96             |
| candle, 173 ms, one crop: the phone's sum, severe drops            | 0.76 (0.72 to 0.80)    | 0.81        | 0.65       | 0.70                  | 0.76                  | 0.46       | 0.80             |
| candle, 223 ms, two crops: the phone with a second, severe drops   | 0.99 (0.98 to 1.00)    | 1.00        | 0.85       | 0.79                  | 0.99                  | 0.99       | 1.00             |
| capsules, 30 a second, one crop, severe drops                      | 0.80 (0.76 to 0.84)    | 0.81        | 0.78       | 0.73                  | 0.80                  | 0.50       | 0.84             |
| capsules, 30 a second, two crops, severe drops                     | 0.96 (0.95 to 0.98)    | 0.96        | 0.94       | 0.92                  | 0.96                  | 0.95       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, severe drops         | 0.86 (0.82 to 0.90)    | 0.88        | 0.84       | 0.78                  | 0.86                  | 0.65       | 0.91             |
| capsules, 125 ms, one crop: as the plan counted, severe drops      | 0.29 (0.27 to 0.32)    | 0.31        | 0.29       | 0.24                  | 0.30                  | 0.00       | 0.33             |
| capsules, 173 ms, one crop: the phone's sum, severe drops          | 0.22 (0.20 to 0.23)    | 0.23        | 0.21       | 0.18                  | 0.22                  | 0.00       | 0.24             |
| capsules, 223 ms, two crops: the phone with a second, severe drops | 0.34 (0.31 to 0.36)    | 0.35        | 0.33       | 0.27                  | 0.33                  | 0.00       | 0.39             |
| cashew, 30 a second, one crop, severe drops                        | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, severe drops                       | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (no spread)       | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, severe drops        | 1.00 (no spread)       | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, severe drops            | 1.00 (no spread)       | 1.00        | 0.50       | 0.94                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, severe drops   | 1.00 (no spread)       | 1.00        | 0.50       | 0.86                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, severe drops                          | 1.00 (no spread)       | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, severe drops                         | 1.00 (no spread)       | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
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
| candle, 30 a second, one crop, forecast, clean                        | 1544 / 2288        | 0 / 16                                  | 0 / 3                                              | 0 / 1                                    | 0 / 728                    | 0 / 0                                  |
| candle, 30 a second, two crops, forecast, clean                       | 1544 / 2333        | 0 / 9                                   | 0 / 0                                              | 0 / 1                                    | 0 / 772                    | 0 / 0                                  |
| candle, 74 ms, two crops: the laptop's sum, forecast, clean           | 1544 / 2054        | 0 / 19                                  | 0 / 0                                              | 0 / 0                                    | 0 / 503                    | 0 / 0                                  |
| candle, 125 ms, one crop: as the plan counted, forecast, clean        | 1535 / 1682        | 18 / 50                                 | 16 / 33                                            | 2 / 3                                    | 0 / 162                    | 0 / 0                                  |
| candle, 173 ms, one crop: the phone's sum, forecast, clean            | 1324 / 1405        | 99 / 138                                | 98 / 81                                            | 1 / 1                                    | 0 / 114                    | 14 / 15                                |
| candle, 223 ms, two crops: the phone with a second, forecast, clean   | 1544 / 1678        | 0 / 274                                 | 0 / 51                                             | 0 / 43                                   | 0 / 124                    | 0 / 11                                 |
| capsules, 30 a second, one crop, forecast, clean                      | 7028 / 7716        | 10 / 207                                | 10 / 11                                            | 0 / 0                                    | 0 / 747                    | 0 / 5                                  |
| capsules, 30 a second, two crops, forecast, clean                     | 7052 / 8214        | 2 / 128                                 | 2 / 4                                              | 0 / 2                                    | 0 / 1053                   | 0 / 0                                  |
| capsules, 74 ms, two crops: the laptop's sum, forecast, clean         | 6942 / 7303        | 52 / 361                                | 35 / 50                                            | 8 / 13                                   | 0 / 540                    | 10 / 9                                 |
| capsules, 125 ms, one crop: as the plan counted, forecast, clean      | 2653 / 2698        | 176 / 443                               | 149 / 150                                          | 20 / 19                                  | 0 / 158                    | 149 / 122                              |
| capsules, 173 ms, one crop: the phone's sum, forecast, clean          | 1913 / 1952        | 176 / 446                               | 154 / 153                                          | 15 / 26                                  | 0 / 110                    | 129 / 111                              |
| capsules, 223 ms, two crops: the phone with a second, forecast, clean | 2907 / 2925        | 310 / 680                               | 295 / 266                                          | 8 / 41                                   | 0 / 145                    | 91 / 89                                |
| cashew, 30 a second, one crop, forecast, clean                        | 350 / 993          | 0 / 3                                   | 0 / 0                                              | 0 / 0                                    | 0 / 643                    | 0 / 0                                  |
| cashew, 30 a second, two crops, forecast, clean                       | 350 / 1011         | 0 / 3                                   | 0 / 0                                              | 0 / 0                                    | 0 / 661                    | 0 / 0                                  |
| cashew, 74 ms, two crops: the laptop's sum, forecast, clean           | 350 / 804          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 447                    | 0 / 0                                  |
| cashew, 125 ms, one crop: as the plan counted, forecast, clean        | 350 / 600          | 0 / 13                                  | 0 / 0                                              | 0 / 0                                    | 0 / 246                    | 0 / 0                                  |
| cashew, 173 ms, one crop: the phone's sum, forecast, clean            | 350 / 525          | 0 / 3                                   | 0 / 0                                              | 0 / 0                                    | 0 / 169                    | 0 / 0                                  |
| cashew, 223 ms, two crops: the phone with a second, forecast, clean   | 350 / 520          | 0 / 14                                  | 0 / 2                                              | 0 / 1                                    | 0 / 171                    | 0 / 0                                  |
| pcb1, 30 a second, one crop, forecast, clean                          | 351 / 1066         | 0 / 4                                   | 0 / 0                                              | 0 / 0                                    | 0 / 715                    | 0 / 0                                  |
| pcb1, 30 a second, two crops, forecast, clean                         | 351 / 1075         | 0 / 4                                   | 0 / 0                                              | 0 / 0                                    | 0 / 724                    | 0 / 0                                  |
| pcb1, 74 ms, two crops: the laptop's sum, forecast, clean             | 351 / 878          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 527                    | 0 / 0                                  |
| pcb1, 125 ms, one crop: as the plan counted, forecast, clean          | 351 / 638          | 0 / 0                                   | 0 / 0                                              | 0 / 0                                    | 0 / 287                    | 0 / 0                                  |
| pcb1, 173 ms, one crop: the phone's sum, forecast, clean              | 351 / 537          | 0 / 9                                   | 0 / 0                                              | 0 / 0                                    | 0 / 188                    | 0 / 0                                  |
| pcb1, 223 ms, two crops: the phone with a second, forecast, clean     | 351 / 529          | 0 / 41                                  | 0 / 2                                              | 0 / 2                                    | 0 / 187                    | 0 / 0                                  |

Under severe drops, where the time between two frames is hardest to foretell:

| The forecast, severe drops                                                   | Crops, true / bent | For parts that then left without enough | Of these spare: the forecast had given the part up | Of these on a forecast that was too long | On nothing or on two parts | Parts given up that could have made it |
| ---------------------------------------------------------------------------- | ------------------ | --------------------------------------- | -------------------------------------------------- | ---------------------------------------- | -------------------------- | -------------------------------------- |
| candle, 30 a second, one crop, forecast, severe drops                        | 1544 / 2094        | 0 / 19                                  | 0 / 3                                              | 0 / 0                                    | 0 / 516                    | 0 / 2                                  |
| candle, 30 a second, two crops, forecast, severe drops                       | 1544 / 2179        | 0 / 11                                  | 0 / 2                                              | 0 / 0                                    | 0 / 598                    | 0 / 1                                  |
| candle, 74 ms, two crops: the laptop's sum, forecast, severe drops           | 1544 / 1988        | 0 / 26                                  | 0 / 2                                              | 0 / 2                                    | 0 / 408                    | 0 / 1                                  |
| candle, 125 ms, one crop: as the plan counted, forecast, severe drops        | 1511 / 1640        | 52 / 96                                 | 47 / 51                                            | 5 / 11                                   | 0 / 161                    | 7 / 11                                 |
| candle, 173 ms, one crop: the phone's sum, forecast, severe drops            | 1280 / 1358        | 110 / 165                               | 96 / 88                                            | 14 / 15                                  | 0 / 115                    | 18 / 24                                |
| candle, 223 ms, two crops: the phone with a second, forecast, severe drops   | 1541 / 1694        | 9 / 314                                 | 3 / 75                                             | 6 / 58                                   | 0 / 127                    | 0 / 18                                 |
| capsules, 30 a second, one crop, forecast, severe drops                      | 6027 / 6220        | 165 / 414                               | 71 / 82                                            | 82 / 73                                  | 0 / 468                    | 105 / 110                              |
| capsules, 30 a second, two crops, forecast, severe drops                     | 7145 / 7930        | 2 / 231                                 | 0 / 14                                             | 0 / 7                                    | 0 / 752                    | 0 / 3                                  |
| capsules, 74 ms, two crops: the laptop's sum, forecast, severe drops         | 6491 / 6692        | 215 / 512                               | 135 / 129                                          | 65 / 57                                  | 0 / 447                    | 69 / 64                                |
| capsules, 125 ms, one crop: as the plan counted, forecast, severe drops      | 2469 / 2524        | 321 / 564                               | 189 / 194                                          | 97 / 103                                 | 0 / 168                    | 409 / 330                              |
| capsules, 173 ms, one crop: the phone's sum, forecast, severe drops          | 1855 / 1892        | 254 / 464                               | 184 / 165                                          | 54 / 84                                  | 0 / 123                    | 375 / 319                              |
| capsules, 223 ms, two crops: the phone with a second, forecast, severe drops | 2858 / 2893        | 388 / 740                               | 293 / 288                                          | 76 / 89                                  | 0 / 154                    | 253 / 214                              |

- **"Spare" are crops that nobody else could use.** By the rule a part that the forecast has given up gets a crop only when no other part asks for one that can still make it. At the phone's sum with capsules on right boxes 154 of the 176 crops spent on parts without enough looks were such; 15 went where the forecast was too long, and the other 7 to parts that a neighbour then overtook. So on an even belt the forecast is wrong in fewer than one crop of a hundred.
- **In the other direction** it passes over parts that could have made it. A part counts here when it was passed over once as too late, had as many frames left as it truly needed, and never got enough. Under severe drops these are 375 of 1,837 capsules at the phone's sum, on clean belts 129. With so many more parts than crops no choice could have served them all.
- **Some crops on nothing are taken from a part that asks.** At the phone's sum with bent boxes 57 of the 110 crops that went to nothing or to two parts at once were given while a capsule with looks still to get stood in the same frame unserved.

## What it costs

Milliseconds a frame in Chrome on each of eight GitHub runners, 200 frames at 6 a second, the tracker and the choice of crops together, on a drawn belt with a tenth of the boxes missing and edges that breathe, with the picture's shift told. The slowest runner in each cell. "4×" is S1's throttle, and no phone. Measured at `f34eb9a`, which has the frozen tracker.

| Parts on the belt | Even belt, p50 / p95 | Even belt, at 4× | Shaken by up to 25 px, p50 / p95 | Shaken by up to 25 px, at 4× |
| ----------------- | -------------------- | ---------------- | -------------------------------- | ---------------------------- |
| 1 on the belt     | 0.04 / 0.20          | 0.01 / 0.30      | 0.01 / 0.03                      | 0.01 / 0.26                  |
| 4 on the belt     | 0.06 / 0.17          | 0.03 / 0.63      | 0.03 / 0.04                      | 0.04 / 0.70                  |
| 18 on the belt    | 0.28 / 0.70          | 0.60 / 1.06      | 0.14 / 0.23                      | 0.83 / 1.42                  |
| 40 on the belt    | 0.64 / 1.06          | 1.90 / 3.13      | 0.45 / 0.79                      | 1.95 / 2.63                  |
| 80 on the belt    | 1.49 / 2.08          | 6.21 / 9.38      | 1.71 / 2.25                      | 7.71 / 11.26                 |
| 160 on the belt   | 5.49 / 7.25          | 24.36 / 38.35    | 7.07 / 9.71                      | 30.74 / 51.24                |

**With 18 parts it stays in the plan's budget, and with 40 parts it is over it, 1.06 ms and 3.13 at 4×.** VisA's fullest photograph here holds 20 parts. A belt that is shaken anew in every frame took longer at 4× with 18, 80 and 160 parts and less with 40; without a throttle it took less with up to 40. The belts were measured one after the other, the even one first, so some of that may be the browser warming up. At 80 parts a phone would spend 11 ms of its 173 on the tracker, at 160 parts 51.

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

- **A hand** keeps its part's number, up to 40 px a frame, turning and stopping. Without the picture's shift the one that turns back loses it at 7.5 and 6 frames a second.
- **A belt that stops** costs nothing. **A belt that goes by steps** costs every number at 6 frames a second and none at 7.5: its parts are alike and 190 px apart, and there it moves up to 120 px between two worked frames, more than half the way to the next part.
- **Two parts at different speeds** keep their numbers at all three rates. With the tracker that was frozen first one of them lost its own at 6; the cause was the speed that was taken for nought, and not the election.
- **A part laid in the place of another** takes over its number when the gap is shorter than the coasting time. Which gaps are long enough rests on the frames that were worked; from 500 ms on all are.
- **A shift that the picture reads one place wrong and calls sure** costs a row of like parts no number, for the picture only puts up one shift among many and the tracks alone vote. Where the picture is not sure it puts up none.

## What later entries must know

- **Entry 12, evidence and the state machine.**
  - Evidence belongs to a number, so **a number that two parts share is the one mistake that this entry cannot see from inside.** With right boxes there is none on an even belt (0 of 2,437 parts); with bent ones 0.05 to 0.06 of the capsules share theirs even there, mostly after two came under one box. Under severe shake at a phone's rate it is 0.05 to 0.08 of the capsules with right boxes and 0.19 to 0.21 with bent ones. Hold when the gate says "moving"; where movement is not known, which is most of the frames that pass there, a verdict on capsules rests on such numbers.
  - `found` is false for a track that coasts, and its box is then a guess. A box that holds two tracks makes both coast: no view of either. **That holds for as long as the other one coasts, 500 ms.** After that a box round two parts looks like one part, counts as found and can get a crop.
  - `looksOf` keeps who needs how many looks. Say after each crop how many the part needs in all (`looked(number, needed)`): four until you know better.
  - Each track ends with one word (`leave`). **A verdict that has been reached stands, whatever the word is;** ask for the word only of a track without one. "Too small" can come with all looks done, for a part that crosses 64 px on its way: 2 of the 1,837 capsules at the laptop's sum with right boxes, 33 tracks with bent ones.
  - No part here is whole for longer than 2.9 s, so the three seconds of the plan's section 2 end nothing on these belts.
  - **When a run ends,** the tracks that are still there get their words by `looks.leave(tracker.end())`. An `Inspect` is not told of the end today: the scheduler lets it go. Whoever counts the parts that went by has to ask before that.
  - **Many more numbers than parts** mean that the belt began with a wrong speed. Then only a new run helps.
  - A margin of one frame in the forecast does not help: a reader tried it on the tracker that was frozen first, and more crops went in vain (234 instead of 179) and fewer capsules got enough looks (420 instead of 435).
- **Entry 15, the locator.** Do not hand two capsules in as one box; that costs capsules more numbers than everything else together. For the other three categories it is the missing box, the box on nothing and the breathing edge together that cost 0.01 to 0.05. A box on nothing gets a number, coasts for half a second and takes crops, some of them from a part that asks. Boxes come in any order, cut to the frame, from a quarter in view on. **Never hand in a box whose numbers are not finite:** one of them hides the boxes beside it, and most numbers are lost.
- **Entry 16, end to end.** Print the share of parts with enough looks at the phone's cost beside the coverage: the gates are read at no cost, where all of this is nearly invisible. By category; the average hides the capsules.
- **Entry 17, the browser runtime.** The tracker reckons speeds and coasting from `at`, as the gate does. A film needs its own time there and not in the line's `at` ([quality.md](quality.md), entry 17). Make tracker, looks and gate inside the inspector that is made anew for each run.
- **Entries 18 and 20.** Say on a phone that it does not inspect capsules. A part that leaves with "not enough looks" was not judged.
- **Entry 19, the live camera.** A visitor who takes one part away and lays another in its place within half a second can get the old number, and with it the old part's looks. Ask for a second between two parts, or begin a new run. Begin one too when there are many more numbers than parts.
- **Entry 25.** One cashew a clip: every one keeps its number and gets its looks at the phone's sum, if the locator finds it.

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

The tables come from `node evals/src/tracker/main.ts tables`, and a test holds this page to them.

## What was not tried

- **A real locator.** The four bends are ours. S1's locator also splits what the truth holds as one, which only a pair that comes and goes stands for here.
- **A real camera, a real belt, a hand.** The films are drawn.
- **Parts that turn, overlap or lie on each other,** and a belt that runs up or down the picture.
- **More than 20 parts from a photograph;** the times beyond that are of a drawn belt.
- **The 24 cells weighed otherwise.** An even belt counts twice as much as severe shake in the cost.
- **A limit on a track's speed.** A shift is limited to 45 px a frame and a speed is not, so one wrong first match can give a belt a speed that no shift brings back.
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

**What no property holds.** Each change was taken out of the tracker that is frozen, one at a time, and all 17 properties were asked again. Without 1, 2, 3, 4, 5, 6, 8, 10, 11, 12 or 14 one of them breaks. **None breaks without 7, 9, 13 or 15, without the word "better" taken strictly, without the second try that leaves the common shift out, without the picture's shift, without the shift that a track carries, or with the best pair first.** Those rest on the count on calibration alone, or on a drawn belt that is not among the tests.

**Which of the changes above were changes of the words.** The page said of changes 5 to 10 that the code had not done what the words say. That is true of 5, 6, 10 and the first half of 8. Changes 7 and 9 and the end of 8 ("a track that finds no box costs no point") changed the rule, after 200 boards and cashews of calibration had been looked at. And the purpose given above for the veto, to keep gains at 6 frames a second from being paid for elsewhere, was not in the pushed rule: it was given afterwards.

**"Centre" is left as the plain tracker it is.** Changes 1 to 10 are said above to hold for every candidate alike; for "centre" they never did. It has no limit but its reach, no tolerance in its coasting time, and ends a track by that time alone.

**What came up while this was written into the code,** before the choice was made again:

- **"Better" in change 5 means better.** Where the other track's place lies wholly inside the box, the outline of both is the one place, and the last bit of a floating number decided whether it fitted better. On one shaken belt of 400 that gave other numbers upside down. An equal fit is no better fit now. This was not among what had been decided. Counted alone on calibration it moves one capsule of 1,833 in one cell of the 96.
- **Property 16 asks whole views, on belts shaken by up to 15 px on each axis anew in every frame,** with parts 60 px and more apart. A sliver that shows at the edge, is gone in the next frame and then comes as a part cannot be told from two parts, and a last sliver that a shake brings back gets a number of its own. By whole views the mended tracker keeps every part on 200 such belts at all three rates; the frozen one lost some on 91 of them at 7.5 frames a second and on 121 at 6.
- **An axis without a known speed sets no limit to the forecast,** as a track without a speed never did.
- With the numbers of the old choice, changes 12 to 15 cost 0.135 on calibration. That had been seen before the choice was made again.

**The whole choice is then made once more,** by the same grids, the same cost and the same two reasons to drop a candidate, over the same shifts of calibration.

**What it gave,** run 53048471524, 22:46 UTC: "always by both" again, with a least IoU of 0.3, 500 ms, the first box and 533 ms. The greatest sum of IoU is better by 0.0009 and no tie, so it is taken, and the pairing moves from the evaluation into the core as it was counted. Carrying the elected shift is better by 0.015 and is taken. The cost is 0.107, where the tracker that was frozen first had 0.170. After that one more thing was changed in the code of the choice, and it moves no figure: `choice.json` names the cells in which the tracker at the end lies under a simple one, and no longer those of its form before the last two steps. Run 53052500674 then made the whole choice again with the files as they are frozen.

### One step more, after the second reading

1 January 2027, 00:45 UTC. Three readers who had not seen the design read the head `ffc99ab`, a fourth tried to refute what they had found, and the coordinator decided what follows. They found no fault against the words of this rule. They found the cause of the worst figures on the page.

**The cause.** A part that has just been found for the second time reads its speed over one interval, and the whole throw of the camera goes into it. For capsules under severe shake at 6 frames a second on right boxes that speed lies 40 px a worked frame (median) from the speed of those that have been found five times or more, 21 px at the third find, 4 at the fourth and 2 at the fifth; on a clean belt it is 1 px at the second and less after that. So the parts disagree with each other, and no one shift fits them all. Nothing in the rule said that such a speed is worth less than one that was read over half a second.

**The step: from when on does a track go by its own speed?** It is asked for the winner alone, after the form and before the pairing: first what a track expects, then who gets which box, then what a track without a box carries. Three values, the simplest first:

1. **at once,** as until now;
2. **once it was read over half the window** of the chosen time, or over the longest time that any track has, if nobody has half;
3. **once it was read over the longest time that any track has.**

Until then the track goes by the median of those that are so far, for each axis by itself. Somebody always is, for the longest time is one of theirs; where nobody else is, that one is the track itself, and it goes by its own. The same cost decides, a tie with the best goes to the simpler value, and a value that breaks a property is not taken. Then the pairing and the carried shift are asked as before, of what this step gave.

Four readings that the words leave open, settled here:

- **"Read over"** is the time between the two sights from which the speed on that axis was last read. An axis that a side tells nothing of keeps its speed and that time.
- **"Goes by"** holds for everything that a track expects: where it is looked for, which free side of a box is believed (change 7), and the median itself, which a track without a speed and the belt as a whole take in the election. It is then the median of those alone that are so far.
- **The choice of crops** is still told the track's own speed, as its rule says.
- **The step is asked of a form that knows the others' speeds,** for the other three have no median to go by.

**This is a new rule and no mend, and its figures had been seen.** The readers counted it with the numbers that were frozen: the cost goes from 0.1068 to 0.0937 with the second value and to 0.0923 with the third. Of the capsules under severe shake on right boxes 0.87 and 0.84 keep their number at 7.5 and 6 frames a second as frozen, 0.95 and 0.95 with the second, 0.97 and 0.97 with the third; on bent boxes 0.63 and 0.61, 0.73 and 0.74, 0.77 and 0.78. Those that share a number at 6 on right boxes go from 154 to 32 and to 17. It had been seen too that with the third value the greatest sum of IoU becomes a tie with the best pair first (0.0001), so that the pairing may go back.

**What speaks against it had been seen as well.** On drawn belts a part that runs at 1.6 times the belt's speed, with one box in ten missed, is lost on 67 of 200 as frozen, on 69 with the second value and on 79 with the third. And it buys right numbers and hardly any looks: at the phone's sum under severe shake 0.210 of the capsules get enough as frozen and 0.212 with the third. Two parts under one number is what this rule calls the worse mistake, and that is the reason to ask.

**A test goes with it,** on a belt that is shaken harder than that of property 16, by 25 px and more, with a tracker without the step as the broken one. It is not among the properties that drop a form, for the forms are asked before the step. If nothing holds there for certain, the page says so.

**The whole choice is then made once more,** by the same grids, the same cost and the same reasons to drop a candidate, and this time the picture's shift of calibration is read anew in the same run, for that way will be gone on test.

**This is the last change of the rule before the look at test.** Calibration has been looked at so often by now that its figures are those of a tracker fitted to it. After this freeze the tracker is opened again only for a fault against the rule's own words. Whatever else is found, by whomever, is a limit on the page.

### Films that are drawn and not guessed

A photograph on a belt runs evenly on a straight path. These do not, and are made of boxes alone: a hand that brings one part, turns back and stops; a belt that stops for a second and runs on; a belt that goes by steps; two parts at different speeds, one overtaking the other; a part taken away and another laid on its place after 100 to 900 ms; a row of like parts whose shift the picture reads one place wrong and calls sure. No candidate is chosen by them. What they show stands on the page.

### Then

The tracker, the choice of crops, the numbers and every file that decides a figure are frozen by SHA-256 in an amendment of the plan and pushed. Somebody who has not seen the design reads them. Test is reported once, after the coordinator's word, on all 400 photographs under the same four conditions, and what it shows is published as it comes out. No figure of this page has a gate.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
