# The tracker

Plan entry 11. The question: **does a part keep its number from the first frame it is seen in until it leaves, and do the crops go to the parts that can still get a verdict?** Entry 12 builds its evidence on these numbers. A part that is lost and found again needs three or four new views; two parts under one number give a verdict on a part that nobody saw.

No locator and no verifier exist yet. The boxes come from the truth, as they are and bent on purpose, and the eye behind the crops is always right. Every figure is from **calibration** unless it says that it is drawn, 400 photographs: 400 candles, 1,837 capsules, 100 cashews and 100 boards. **Test has not been looked at.** [The rule](#the-rule) below was pushed before there was a tracker. It was changed after that, eleven times in what a tracker does and twice in how one is chosen; each change stands there with what had been seen by then.

## The answer

1. **On an evenly running belt with right boxes every one of the 2,437 parts keeps its number,** at 30, 7.5 and 6 frames a second. With boxes bent in four ways it is 0.87 (capsules at 6 frames a second) to 0.99 of a category's parts. The two simple trackers beside it, IoU without prediction and the nearest centre, keep 0.01 and 0.05 of the capsules at 6 frames a second on right boxes, and 0.00 and 0.01 on bent ones.
2. **Under severe shake at a phone's rate it does not hold for capsules.** Of 1,837 capsules 0.55 keep their number at 7.5 frames a second with right boxes and 0.53 at 6; with bent boxes 0.23 and 0.21. **0.33 to 0.58 of them then share a number with another part.** The quality gate does not stop such a film: at 7.5 frames a second it lets 0.74 of the pictures under severe shake through ([quality.md](quality.md)). Entry 12 has to.
3. **A phone does not inspect capsules.** At its sum of 173 ms a frame and one crop, 0.24 of the capsules get enough looks for a verdict. Shared out in fours, the crops would do for 0.24 of them, so no other choice does much better. With a second crop it is 0.35 of 0.38. Of the candles 0.79 get enough with one crop and 1.00 with two; cashews and boards all do. The plan's 35 % for capsules at 8 frames a second is 0.34 here.
4. **By fair turns a phone would inspect no capsule at all** (0 of 1,837). The rule stays within 0.04 of what the crops would do for, in every category and at every rate.
5. **A part laid in the place of another within about a third of a second takes over its number,** and nothing here can tell. From half a second on it gets its own.
6. **It takes 0.94 ms a frame with 18 parts on the belt and 1.23 at 4× throttle,** the crops included, at the 95th percentile on the slowest of eight runners; the plan allows 1 and 2. With 40 parts it is 1.99 and 5.00, over both.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## How it works

For each worked frame (`core/src/track.ts`, numbers in `core/src/tracking.ts`):

1. **Where each track should be:** its last box, moved on by its own speed for the time that has passed; a new track takes the median of the others' speeds.
2. **An election:** do all parts together lie elsewhere than expected, because the camera shook or because nobody has a speed yet? The boxes propose shifts, and so does the picture's own shift where the quality gate is sure of it. Each track that should be in view votes for a shift by how well a box fits there; boxes out of nowhere vote against it.
3. **The best pair first:** the track and the box with the greatest IoU, then the next, down to 0.2.
4. **What is left over:** a box without a track begins one, at once. A track without a box coasts for 500 ms, then ends; it ends at once when less than an eighth of its place is still in the frame.

| Chosen                        | Value                                                                        | What was tied with it                     |
| ----------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------- |
| the form                      | "always by both": an election in every frame, from the boxes and the picture | nothing                                   |
| the least IoU                 | 0.2                                                                          | 0.1, 0.2, 0.3, 0.4 with 500 ms and longer |
| how long a track coasts       | 500 ms                                                                       | the same                                  |
| when a track begins           | at its first box                                                             | nothing                                   |
| over how long a speed is read | the last 267 ms                                                              | the same                                  |
| the pairing                   | the best pair first                                                          | the greatest sum of IoU                   |

## What it was chosen over

The cost of the rule, a lost part 1 and a shared part 3, the mean over four categories, four conditions, three rates, and boxes true and bent. All 400 photographs.

| Form, at its own best numbers                                     | Cost  | More than the best     |         |
| ----------------------------------------------------------------- | ----- | ---------------------- | ------- |
| centre, reach 150, coast 200, begins 2                            | 1.013 | 0.843 (0.819 to 0.869) | dropped |
| still, least 0.4, coast 200, begins 2                             | 0.733 | 0.563 (0.540 to 0.586) | dropped |
| own, least 0.1, coast 500, begins 2, speed over 533               | 0.425 | 0.255 (0.235 to 0.274) | dropped |
| others, least 0.1, coast 500, begins 2, speed over 267            | 0.394 | 0.224 (0.200 to 0.246) | dropped |
| first by boxes, least 0.1, coast 500, begins 1, speed over 267    | 0.251 | 0.081 (0.069 to 0.093) |         |
| always by boxes, least 0.2, coast 500, begins 1, speed over 267   | 0.175 | 0.005 (0.004 to 0.007) |         |
| first by picture, least 0.1, coast 500, begins 1, speed over 267  | 0.265 | 0.094 (0.080 to 0.109) | dropped |
| always by picture, least 0.1, coast 500, begins 1, speed over 267 | 0.227 | 0.057 (0.046 to 0.068) | dropped |
| always by both, least 0.2, coast 500, begins 1, speed over 267    | 0.170 | –                      | taken   |

- **What the picture adds is small:** 0.005 of a part's cost, against the same election by the boxes alone. By itself the picture is worse than the boxes: under severe shake at 6 frames a second it is sure of its shift in 0.38 of the frames (0.88 on clean belts), so it is silent where it would be needed most.
- **The two simple trackers were not beaten everywhere.** Before change 5 of the rule both kept more boards and cashews than every form that looks ahead, on bent boxes at 30 frames a second. Where a part is much larger than its way between two frames, a prediction adds little, and under severe shake "centre" keeps 0.98 of the boards there where the chosen one keeps 0.93. They were dropped for what they break: on drawn belts they give a part a second number without any gap, and a new part the number of the one that has just left.
- **The pairing by the greatest sum was a tie,** and so the simpler one was taken. At first it had won by 0.001, with other numbers.

## Who keeps their number

**Kept:** every whole view of the part carries one number, and that number never was another part's or nothing's. **Shared:** it was. **Lost:** the rest. Intervals by pairs of photographs, 2,000 draws. Two figures in a cell are right boxes and bent ones; "still" and "centre" are the two simple trackers.

| Part, condition, frames a second | Parts       | Kept, true boxes       | Kept, bent boxes       | Shared     | Lost      | Exchanged | Found again | Two under one number | Tracks on nothing | Still, kept | Centre, kept |
| -------------------------------- | ----------- | ---------------------- | ---------------------- | ---------- | --------- | --------- | ----------- | -------------------- | ----------------- | ----------- | ------------ |
| candle, clean, 30                | 400 / 400   | 1.000 (1.000 to 1.000) | 0.980 (0.965 to 0.993) | 0 / 7      | 0 / 1     | 0 / 0     | 0 / 6       | 0 / 0                | 238 of 643        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, clean, 7.5               | 400 / 400   | 1.000 (1.000 to 1.000) | 0.973 (0.955 to 0.988) | 0 / 8      | 0 / 3     | 0 / 0     | 0 / 11      | 0 / 0                | 189 of 600        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, clean, 6                 | 400 / 400   | 1.000 (1.000 to 1.000) | 0.968 (0.948 to 0.985) | 0 / 6      | 0 / 7     | 0 / 0     | 0 / 9       | 0 / 0                | 187 of 596        | 0.36 / 0.09 | 0.91 / 0.25  |
| candle, severe drops, 30         | 400 / 400   | 1.000 (1.000 to 1.000) | 0.960 (0.932 to 0.983) | 0 / 12     | 0 / 4     | 0 / 3     | 0 / 17      | 0 / 3                | 215 of 630        | 0.13 / 0.10 | 0.35 / 0.27  |
| candle, severe drops, 7.5        | 400 / 400   | 0.963 (0.905 to 1.000) | 0.828 (0.757 to 0.887) | 0 / 31     | 15 / 38   | 0 / 13    | 16 / 81     | 0 / 13               | 171 of 640        | 0.02 / 0.01 | 0.11 / 0.03  |
| candle, severe drops, 6          | 400 / 400   | 0.955 (0.897 to 1.000) | 0.745 (0.667 to 0.810) | 0 / 57     | 18 / 45   | 0 / 44    | 20 / 125    | 0 / 44               | 158 of 684        | 0.01 / 0.00 | 0.07 / 0.03  |
| candle, severe shake, 30         | 400 / 400   | 1.000 (1.000 to 1.000) | 0.960 (0.938 to 0.980) | 0 / 15     | 0 / 1     | 0 / 1     | 2 / 16      | 0 / 1                | 231 of 643        | 0.88 / 0.57 | 1.00 / 0.92  |
| candle, severe shake, 7.5        | 400 / 400   | 1.000 (1.000 to 1.000) | 0.835 (0.785 to 0.880) | 0 / 30     | 0 / 36    | 0 / 10    | 15 / 94     | 0 / 11               | 183 of 673        | 0.00 / 0.00 | 0.54 / 0.10  |
| candle, severe shake, 6          | 400 / 400   | 0.973 (0.940 to 0.998) | 0.615 (0.547 to 0.675) | 5 / 85     | 6 / 69    | 5 / 59    | 53 / 184    | 5 / 62               | 167 of 762        | 0.00 / 0.00 | 0.22 / 0.06  |
| candle, severe motion, 30        | 400 / 400   | 1.000 (1.000 to 1.000) | 0.980 (0.965 to 0.993) | 0 / 7      | 0 / 1     | 0 / 0     | 0 / 6       | 0 / 0                | 238 of 643        | 0.93 / 0.90 | 1.00 / 0.96  |
| candle, severe motion, 7.5       | 400 / 400   | 1.000 (1.000 to 1.000) | 0.973 (0.955 to 0.988) | 0 / 8      | 0 / 3     | 0 / 0     | 0 / 11      | 0 / 0                | 189 of 600        | 0.89 / 0.14 | 1.00 / 0.20  |
| candle, severe motion, 6         | 400 / 400   | 1.000 (1.000 to 1.000) | 0.968 (0.948 to 0.985) | 0 / 6      | 0 / 7     | 0 / 0     | 0 / 9       | 0 / 0                | 187 of 596        | 0.36 / 0.09 | 0.91 / 0.25  |
| capsules, clean, 30              | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.913 (0.900 to 0.925) | 0 / 117    | 0 / 43    | 0 / 61    | 0 / 144     | 0 / 79               | 240 of 2154       | 0.66 / 0.31 | 0.90 / 0.49  |
| capsules, clean, 7.5             | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.875 (0.848 to 0.899) | 0 / 152    | 0 / 77    | 0 / 93    | 0 / 232     | 0 / 105              | 225 of 2230       | 0.05 / 0.00 | 0.16 / 0.02  |
| capsules, clean, 6               | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.872 (0.849 to 0.893) | 0 / 165    | 0 / 70    | 0 / 118   | 0 / 250     | 0 / 117              | 192 of 2172       | 0.01 / 0.00 | 0.05 / 0.01  |
| capsules, severe drops, 30       | 1837 / 1833 | 0.969 (0.930 to 1.000) | 0.884 (0.852 to 0.911) | 0 / 110    | 57 / 102  | 0 / 57    | 64 / 215    | 0 / 72               | 212 of 2209       | 0.01 / 0.00 | 0.04 / 0.02  |
| capsules, severe drops, 7.5      | 1837 / 1831 | 0.968 (0.930 to 0.997) | 0.814 (0.779 to 0.844) | 0 / 146    | 59 / 195  | 0 / 97    | 71 / 372    | 0 / 103              | 195 of 2343       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe drops, 6        | 1837 / 1832 | 0.960 (0.921 to 0.992) | 0.752 (0.712 to 0.786) | 0 / 138    | 73 / 317  | 0 / 88    | 90 / 512    | 0 / 92               | 177 of 2507       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 30       | 1837 / 1834 | 0.990 (0.983 to 0.996) | 0.727 (0.699 to 0.755) | 3 / 328    | 15 / 172  | 2 / 212   | 43 / 530    | 3 / 232              | 222 of 2513       | 0.18 / 0.01 | 0.67 / 0.30  |
| capsules, severe shake, 7.5      | 1837 / 1833 | 0.549 (0.506 to 0.593) | 0.228 (0.201 to 0.256) | 606 / 993  | 223 / 422 | 534 / 925 | 868 / 1456  | 432 / 774            | 190 of 3844       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe shake, 6        | 1837 / 1832 | 0.526 (0.484 to 0.567) | 0.214 (0.182 to 0.245) | 654 / 1055 | 216 / 385 | 567 / 980 | 919 / 1489  | 479 / 840            | 170 of 3760       | 0.00 / 0.00 | 0.00 / 0.00  |
| capsules, severe motion, 30      | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.913 (0.900 to 0.925) | 0 / 117    | 0 / 43    | 0 / 61    | 0 / 144     | 0 / 79               | 240 of 2154       | 0.66 / 0.31 | 0.90 / 0.49  |
| capsules, severe motion, 7.5     | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.876 (0.849 to 0.900) | 0 / 151    | 0 / 76    | 0 / 93    | 0 / 231     | 0 / 104              | 225 of 2229       | 0.05 / 0.00 | 0.16 / 0.02  |
| capsules, severe motion, 6       | 1837 / 1833 | 1.000 (1.000 to 1.000) | 0.872 (0.850 to 0.894) | 0 / 166    | 0 / 68    | 0 / 120   | 0 / 248     | 0 / 118              | 192 of 2170       | 0.01 / 0.00 | 0.05 / 0.01  |
| cashew, clean, 30                | 100 / 100   | 1.000 (1.000 to 1.000) | 0.970 (0.930 to 1.000) | 0 / 1      | 0 / 2     | 0 / 0     | 0 / 1       | 0 / 0                | 203 of 304        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, clean, 7.5               | 100 / 100   | 1.000 (1.000 to 1.000) | 0.990 (0.970 to 1.000) | 0 / 0      | 0 / 1     | 0 / 0     | 0 / 2       | 0 / 0                | 171 of 273        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, clean, 6                 | 100 / 100   | 1.000 (1.000 to 1.000) | 0.960 (0.920 to 0.990) | 0 / 4      | 0 / 0     | 0 / 0     | 0 / 5       | 0 / 0                | 153 of 258        | 1.00 / 0.35 | 1.00 / 0.35  |
| cashew, severe drops, 30         | 100 / 100   | 1.000 (1.000 to 1.000) | 0.960 (0.920 to 0.990) | 0 / 2      | 0 / 2     | 0 / 0     | 0 / 2       | 0 / 0                | 172 of 274        | 0.30 / 0.20 | 0.30 / 0.20  |
| cashew, severe drops, 7.5        | 100 / 100   | 1.000 (1.000 to 1.000) | 0.900 (0.840 to 0.950) | 0 / 5      | 0 / 5     | 0 / 0     | 0 / 13      | 0 / 0                | 139 of 258        | 0.09 / 0.02 | 0.09 / 0.02  |
| cashew, severe drops, 6          | 100 / 100   | 1.000 (1.000 to 1.000) | 0.810 (0.730 to 0.880) | 0 / 8      | 0 / 11    | 0 / 0     | 4 / 28      | 0 / 0                | 126 of 257        | 0.04 / 0.02 | 0.06 / 0.03  |
| cashew, severe shake, 30         | 100 / 100   | 1.000 (1.000 to 1.000) | 0.890 (0.830 to 0.950) | 0 / 6      | 0 / 5     | 0 / 0     | 0 / 10      | 0 / 0                | 198 of 306        | 1.00 / 0.88 | 1.00 / 0.94  |
| cashew, severe shake, 7.5        | 100 / 100   | 1.000 (1.000 to 1.000) | 0.830 (0.760 to 0.900) | 0 / 10     | 0 / 7     | 0 / 0     | 2 / 27      | 0 / 0                | 161 of 286        | 0.23 / 0.10 | 0.68 / 0.21  |
| cashew, severe shake, 6          | 100 / 100   | 0.970 (0.920 to 1.000) | 0.840 (0.750 to 0.910) | 0 / 11     | 3 / 5     | 0 / 0     | 12 / 23     | 0 / 0                | 149 of 279        | 0.02 / 0.01 | 0.24 / 0.08  |
| cashew, severe motion, 30        | 100 / 100   | 1.000 (1.000 to 1.000) | 0.970 (0.930 to 1.000) | 0 / 1      | 0 / 2     | 0 / 0     | 0 / 1       | 0 / 0                | 203 of 304        | 1.00 / 0.96 | 1.00 / 0.96  |
| cashew, severe motion, 7.5       | 100 / 100   | 1.000 (1.000 to 1.000) | 0.990 (0.970 to 1.000) | 0 / 0      | 0 / 1     | 0 / 0     | 0 / 2       | 0 / 0                | 171 of 273        | 1.00 / 0.34 | 1.00 / 0.31  |
| cashew, severe motion, 6         | 100 / 100   | 1.000 (1.000 to 1.000) | 0.960 (0.920 to 0.990) | 0 / 4      | 0 / 0     | 0 / 0     | 0 / 5       | 0 / 0                | 153 of 258        | 1.00 / 0.35 | 1.00 / 0.35  |
| pcb1, clean, 30                  | 100 / 100   | 1.000 (1.000 to 1.000) | 0.960 (0.920 to 0.990) | 0 / 3      | 0 / 1     | 0 / 0     | 0 / 4       | 0 / 0                | 218 of 322        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, clean, 7.5                 | 100 / 100   | 1.000 (1.000 to 1.000) | 0.970 (0.930 to 1.000) | 0 / 2      | 0 / 1     | 0 / 0     | 0 / 4       | 0 / 0                | 175 of 279        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, clean, 6                   | 100 / 100   | 1.000 (1.000 to 1.000) | 0.930 (0.880 to 0.970) | 0 / 6      | 0 / 1     | 0 / 0     | 0 / 8       | 0 / 0                | 166 of 274        | 1.00 / 0.36 | 1.00 / 0.33  |
| pcb1, severe drops, 30           | 100 / 100   | 1.000 (1.000 to 1.000) | 0.930 (0.880 to 0.970) | 0 / 7      | 0 / 0     | 0 / 0     | 2 / 13      | 0 / 0                | 198 of 309        | 0.51 / 0.43 | 0.51 / 0.40  |
| pcb1, severe drops, 7.5          | 100 / 100   | 1.000 (1.000 to 1.000) | 0.900 (0.830 to 0.960) | 0 / 9      | 0 / 1     | 0 / 0     | 6 / 20      | 0 / 0                | 163 of 287        | 0.22 / 0.10 | 0.19 / 0.07  |
| pcb1, severe drops, 6            | 100 / 100   | 1.000 (1.000 to 1.000) | 0.910 (0.850 to 0.960) | 0 / 6      | 0 / 3     | 0 / 0     | 8 / 27      | 0 / 0                | 147 of 275        | 0.12 / 0.05 | 0.12 / 0.05  |
| pcb1, severe shake, 30           | 100 / 100   | 1.000 (1.000 to 1.000) | 0.930 (0.880 to 0.970) | 0 / 6      | 0 / 1     | 0 / 0     | 0 / 8       | 0 / 0                | 218 of 325        | 1.00 / 0.94 | 1.00 / 0.98  |
| pcb1, severe shake, 7.5          | 100 / 100   | 1.000 (1.000 to 1.000) | 0.930 (0.880 to 0.970) | 0 / 6      | 0 / 1     | 0 / 0     | 1 / 9       | 0 / 0                | 172 of 279        | 0.99 / 0.28 | 0.75 / 0.22  |
| pcb1, severe shake, 6            | 100 / 100   | 1.000 (1.000 to 1.000) | 0.870 (0.800 to 0.940) | 0 / 12     | 0 / 1     | 0 / 0     | 1 / 19      | 0 / 0                | 159 of 276        | 0.94 / 0.32 | 0.54 / 0.17  |
| pcb1, severe motion, 30          | 100 / 100   | 1.000 (1.000 to 1.000) | 0.960 (0.920 to 0.990) | 0 / 3      | 0 / 1     | 0 / 0     | 0 / 4       | 0 / 0                | 218 of 322        | 1.00 / 1.00 | 1.00 / 0.98  |
| pcb1, severe motion, 7.5         | 100 / 100   | 1.000 (1.000 to 1.000) | 0.970 (0.930 to 1.000) | 0 / 2      | 0 / 1     | 0 / 0     | 0 / 4       | 0 / 0                | 175 of 279        | 1.00 / 0.30 | 1.00 / 0.29  |
| pcb1, severe motion, 6           | 100 / 100   | 1.000 (1.000 to 1.000) | 0.930 (0.880 to 0.970) | 0 / 6      | 0 / 1     | 0 / 0     | 0 / 8       | 0 / 0                | 166 of 274        | 1.00 / 0.36 | 1.00 / 0.33  |

- **What costs the numbers on bent boxes is two parts under one box.** Each bend alone, on clean belts: edges that breathe by 5 px cost nothing; one box in ten missing costs capsules 0.04 at 6 frames a second; boxes on nothing cost boards 0.03; two capsules under one box cost 0.07 to 0.08 of all capsules at every rate.
- **Most tracks on a belt with one part on it are on nothing** when boxes appear out of nowhere once in fifty frames: about two of three with cashews and boards. They take no crop from anybody there, but each ends with a word, and a track on nothing that says FAIL is a false alarm.
- **Severe motion is as clean here,** for blur moves no box; only the picture's shift is read worse.

## Who gets enough looks

One look is a crop of a part that is wholly in view, under a number that is its own. "Enough" is three for a defective part and four for a good one, as the harness asks. "No choice passes" shares out every crop of every frame in fours and forgets that parts leave.

| Part, worked frames and crops, clean                        | Enough for its verdict | Three looks | Four looks | On bent boxes, enough | With the true numbers | Fair turns | No choice passes |
| ----------------------------------------------------------- | ---------------------- | ----------- | ---------- | --------------------- | --------------------- | ---------- | ---------------- |
| candle, 30 a second, one crop, clean                        | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 30 a second, two crops, clean                       | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 74 ms, two crops: the laptop's sum, clean           | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 125 ms, one crop: as the plan counted, clean        | 0.98 (0.97 to 0.99)    | 0.99        | 0.84       | 0.95                  | 0.98                  | 0.95       | 0.99             |
| candle, 173 ms, one crop: the phone's sum, clean            | 0.79 (0.76 to 0.83)    | 0.84        | 0.69       | 0.74                  | 0.80                  | 0.52       | 0.79             |
| candle, 223 ms, two crops: the phone with a second, clean   | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.81                  | 1.00                  | 1.00       | 1.00             |
| capsules, 30 a second, one crop, clean                      | 0.96 (0.95 to 0.97)    | 0.96        | 0.94       | 0.91                  | 0.96                  | 0.94       | 1.00             |
| capsules, 30 a second, two crops, clean                     | 0.97 (0.95 to 0.98)    | 0.97        | 0.94       | 0.93                  | 0.97                  | 0.97       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, clean         | 0.95 (0.93 to 0.96)    | 0.95        | 0.92       | 0.87                  | 0.95                  | 0.87       | 0.98             |
| capsules, 125 ms, one crop: as the plan counted, clean      | 0.34 (0.32 to 0.36)    | 0.34        | 0.33       | 0.28                  | 0.34                  | 0.00       | 0.35             |
| capsules, 173 ms, one crop: the phone's sum, clean          | 0.24 (0.22 to 0.25)    | 0.24        | 0.23       | 0.19                  | 0.24                  | 0.00       | 0.24             |
| capsules, 223 ms, two crops: the phone with a second, clean | 0.35 (0.33 to 0.38)    | 0.36        | 0.35       | 0.28                  | 0.35                  | 0.00       | 0.38             |
| cashew, 30 a second, one crop, clean                        | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, clean                       | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, clean           | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, clean        | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.96                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, clean            | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.97                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, clean   | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.94                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, clean                          | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, clean                         | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 74 ms, two crops: the laptop's sum, clean             | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 125 ms, one crop: as the plan counted, clean          | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 173 ms, one crop: the phone's sum, clean              | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 223 ms, two crops: the phone with a second, clean     | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.86                  | 1.00                  | 1.00       | 1.00             |

**A phone does not inspect capsules: fewer than half of them get enough looks at its sum,** with one crop or with two, and so they go by as HOLD with the words "not enough looks". The laptop's sum gives 0.95 of them enough.

Under severe drops:

| Part, worked frames and crops, severe drops                        | Enough for its verdict | Three looks | Four looks | On bent boxes, enough | With the true numbers | Fair turns | No choice passes |
| ------------------------------------------------------------------ | ---------------------- | ----------- | ---------- | --------------------- | --------------------- | ---------- | ---------------- |
| candle, 30 a second, one crop, severe drops                        | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 30 a second, two crops, severe drops                       | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (1.00 to 1.00)    | 1.00        | 0.86       | 0.99                  | 1.00                  | 1.00       | 1.00             |
| candle, 125 ms, one crop: as the plan counted, severe drops        | 0.94 (0.92 to 0.97)    | 0.98        | 0.81       | 0.89                  | 0.94                  | 0.88       | 0.94             |
| candle, 173 ms, one crop: the phone's sum, severe drops            | 0.76 (0.72 to 0.80)    | 0.81        | 0.65       | 0.67                  | 0.76                  | 0.46       | 0.77             |
| candle, 223 ms, two crops: the phone with a second, severe drops   | 0.99 (0.98 to 1.00)    | 1.00        | 0.85       | 0.79                  | 0.99                  | 0.99       | 1.00             |
| capsules, 30 a second, one crop, severe drops                      | 0.80 (0.76 to 0.84)    | 0.81        | 0.78       | 0.72                  | 0.80                  | 0.50       | 0.84             |
| capsules, 30 a second, two crops, severe drops                     | 0.96 (0.95 to 0.98)    | 0.96        | 0.94       | 0.92                  | 0.96                  | 0.95       | 1.00             |
| capsules, 74 ms, two crops: the laptop's sum, severe drops         | 0.86 (0.82 to 0.90)    | 0.88        | 0.84       | 0.77                  | 0.86                  | 0.65       | 0.91             |
| capsules, 125 ms, one crop: as the plan counted, severe drops      | 0.29 (0.27 to 0.32)    | 0.31        | 0.29       | 0.24                  | 0.30                  | 0.00       | 0.32             |
| capsules, 173 ms, one crop: the phone's sum, severe drops          | 0.22 (0.20 to 0.23)    | 0.23        | 0.21       | 0.18                  | 0.22                  | 0.00       | 0.24             |
| capsules, 223 ms, two crops: the phone with a second, severe drops | 0.34 (0.31 to 0.36)    | 0.35        | 0.33       | 0.27                  | 0.33                  | 0.00       | 0.38             |
| cashew, 30 a second, one crop, severe drops                        | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 30 a second, two crops, severe drops                       | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 74 ms, two crops: the laptop's sum, severe drops           | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 1.00                  | 1.00                  | 1.00       | 1.00             |
| cashew, 125 ms, one crop: as the plan counted, severe drops        | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| cashew, 173 ms, one crop: the phone's sum, severe drops            | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.92                  | 1.00                  | 1.00       | 1.00             |
| cashew, 223 ms, two crops: the phone with a second, severe drops   | 1.00 (1.00 to 1.00)    | 1.00        | 0.50       | 0.88                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, one crop, severe drops                          | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 30 a second, two crops, severe drops                         | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 74 ms, two crops: the laptop's sum, severe drops             | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.98                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 125 ms, one crop: as the plan counted, severe drops          | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.94                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 173 ms, one crop: the phone's sum, severe drops              | 1.00 (1.00 to 1.00)    | 1.00        | 0.51       | 0.93                  | 1.00                  | 1.00       | 1.00             |
| pcb1, 223 ms, two crops: the phone with a second, severe drops     | 0.99 (0.97 to 1.00)    | 1.00        | 0.50       | 0.81                  | 0.99                  | 0.99       | 1.00             |

By the readings of the plan that were not taken:

| Enough looks, clean, by the other readings                   | As above | Narrow parts too | A look only after a quarter of the width |
| ------------------------------------------------------------ | -------- | ---------------- | ---------------------------------------- |
| candle, 30 a second, one crop, read otherwise                | 1.00     | –                | 1.00                                     |
| candle, 30 a second, two crops, read otherwise               | 1.00     | –                | 1.00                                     |
| candle, 74 ms, two crops: the laptop's sum, read otherwise   | 1.00     | 1.00             | 1.00                                     |
| candle, 173 ms, one crop: the phone's sum, read otherwise    | 0.79     | 0.79             | 0.79                                     |
| capsules, 30 a second, one crop, read otherwise              | 0.96     | –                | 0.96                                     |
| capsules, 30 a second, two crops, read otherwise             | 0.97     | –                | 0.97                                     |
| capsules, 74 ms, two crops: the laptop's sum, read otherwise | 0.95     | 0.97             | 0.95                                     |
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

| The forecast, clean                                            | Crops, true / bent | Spent on parts that then left without enough | Spent on nothing or on two parts | Parts given up that could have made it |
| -------------------------------------------------------------- | ------------------ | -------------------------------------------- | -------------------------------- | -------------------------------------- |
| candle, 30 a second, one crop, forecast                        | 1544 / 2283        | 0.00 / 0.01                                  | 0.00 / 0.32                      | 0 of 400 / 0 of 400                    |
| candle, 30 a second, two crops, forecast                       | 1544 / 2329        | 0.00 / 0.00                                  | 0.00 / 0.33                      | 0 of 400 / 0 of 400                    |
| candle, 74 ms, two crops: the laptop's sum, forecast           | 1544 / 2056        | 0.00 / 0.01                                  | 0.00 / 0.24                      | 0 of 400 / 0 of 400                    |
| candle, 125 ms, one crop: as the plan counted, forecast        | 1535 / 1692        | 0.01 / 0.03                                  | 0.00 / 0.10                      | 0 of 400 / 0 of 400                    |
| candle, 173 ms, one crop: the phone's sum, forecast            | 1324 / 1404        | 0.07 / 0.10                                  | 0.00 / 0.08                      | 1 of 400 / 4 of 400                    |
| candle, 223 ms, two crops: the phone with a second, forecast   | 1544 / 1688        | 0.00 / 0.18                                  | 0.00 / 0.07                      | 0 of 400 / 12 of 400                   |
| capsules, 30 a second, one crop, forecast                      | 7028 / 7677        | 0.00 / 0.03                                  | 0.00 / 0.10                      | 0 of 1837 / 3 of 1837                  |
| capsules, 30 a second, two crops, forecast                     | 7052 / 8120        | 0.00 / 0.02                                  | 0.00 / 0.12                      | 0 of 1837 / 0 of 1837                  |
| capsules, 74 ms, two crops: the laptop's sum, forecast         | 6943 / 7288        | 0.01 / 0.05                                  | 0.00 / 0.07                      | 9 of 1837 / 7 of 1837                  |
| capsules, 125 ms, one crop: as the plan counted, forecast      | 2653 / 2698        | 0.06 / 0.17                                  | 0.00 / 0.06                      | 118 of 1837 / 108 of 1837              |
| capsules, 173 ms, one crop: the phone's sum, forecast          | 1912 / 1953        | 0.09 / 0.24                                  | 0.00 / 0.06                      | 96 of 1837 / 113 of 1837               |
| capsules, 223 ms, two crops: the phone with a second, forecast | 2906 / 2922        | 0.11 / 0.25                                  | 0.00 / 0.05                      | 61 of 1837 / 87 of 1837                |
| cashew, 30 a second, one crop, forecast                        | 350 / 986          | 0.00 / 0.00                                  | 0.00 / 0.65                      | 0 of 100 / 0 of 100                    |
| cashew, 30 a second, two crops, forecast                       | 350 / 1003         | 0.00 / 0.00                                  | 0.00 / 0.65                      | 0 of 100 / 0 of 100                    |
| cashew, 74 ms, two crops: the laptop's sum, forecast           | 350 / 800          | 0.00 / 0.00                                  | 0.00 / 0.56                      | 0 of 100 / 0 of 100                    |
| cashew, 125 ms, one crop: as the plan counted, forecast        | 350 / 601          | 0.00 / 0.02                                  | 0.00 / 0.41                      | 0 of 100 / 0 of 100                    |
| cashew, 173 ms, one crop: the phone's sum, forecast            | 350 / 525          | 0.00 / 0.02                                  | 0.00 / 0.32                      | 0 of 100 / 0 of 100                    |
| cashew, 223 ms, two crops: the phone with a second, forecast   | 350 / 518          | 0.00 / 0.03                                  | 0.00 / 0.33                      | 0 of 100 / 0 of 100                    |
| pcb1, 30 a second, one crop, forecast                          | 351 / 1057         | 0.00 / 0.00                                  | 0.00 / 0.67                      | 0 of 100 / 0 of 100                    |
| pcb1, 30 a second, two crops, forecast                         | 351 / 1066         | 0.00 / 0.00                                  | 0.00 / 0.67                      | 0 of 100 / 0 of 100                    |
| pcb1, 74 ms, two crops: the laptop's sum, forecast             | 351 / 869          | 0.00 / 0.00                                  | 0.00 / 0.60                      | 0 of 100 / 0 of 100                    |
| pcb1, 125 ms, one crop: as the plan counted, forecast          | 351 / 636          | 0.00 / 0.00                                  | 0.00 / 0.45                      | 0 of 100 / 0 of 100                    |
| pcb1, 173 ms, one crop: the phone's sum, forecast              | 351 / 538          | 0.00 / 0.01                                  | 0.00 / 0.35                      | 0 of 100 / 0 of 100                    |
| pcb1, 223 ms, two crops: the phone with a second, forecast     | 351 / 529          | 0.00 / 0.08                                  | 0.00 / 0.35                      | 0 of 100 / 0 of 100                    |

- **In one direction** it gives crops to parts that then leave without enough: 0.09 of the crops at the phone's sum with capsules. With right boxes 171 of these 179 crops went to parts that had fewer frames left than the forecast had said; 8 went to parts that a neighbour overtook. That is the price of "the one that leaves first": among the parts that can just still make it, it takes the one for which an error of one frame is enough. With bent boxes it is 261 of 408, 92 were overtaken, and 55 lost their number or their box.
- **In the other** it passes over parts that could have made it. A part counts here when it was passed over once as too late, had as many frames left by the truth, and never got enough. With so many more parts than crops no choice could have served them all.

## What it costs

Milliseconds a frame in Chrome on each of eight GitHub runners, 200 frames at 6 a second, the tracker and the choice of crops together, on a drawn belt with a tenth of the boxes missing and edges that breathe. The slowest runner in each cell. "4×" is S1's throttle, and no phone.

| Parts on the belt | p50 / p95, ms   | At 4×, p50 / p95, ms | The runners' p95 at 4×                                         |
| ----------------- | --------------- | -------------------- | -------------------------------------------------------------- |
| 1 on the belt     | 0.04 / 0.46     | 0.02 / 0.66          | 0.66, 0.47, 0.35, 0.39, 0.04, 0.46, 0.06, 0.18                 |
| 4 on the belt     | 0.10 / 0.27     | 0.03 / 0.80          | 0.79, 0.66, 0.80, 0.68, 0.62, 0.67, 0.70, 0.65                 |
| 18 on the belt    | 0.30 / 0.94     | 0.80 / 1.23          | 1.23, 1.21, 1.21, 0.99, 0.96, 1.18, 1.05, 0.99                 |
| 40 on the belt    | 1.03 / 1.99     | 2.79 / 5.00          | 4.67, 3.87, 3.91, 3.38, 3.16, 4.21, 5.00, 3.30                 |
| 80 on the belt    | 3.52 / 4.70     | 16.39 / 20.72        | 20.72, 16.11, 16.39, 14.10, 13.61, 16.71, 13.95, 14.46         |
| 160 on the belt   | 17.08 / 21.32   | 78.45 / 96.66        | 96.66, 83.63, 84.22, 66.42, 65.48, 84.92, 68.61, 67.16         |
| 320 on the belt   | 110.48 / 138.87 | 521.28 / 661.53      | 661.53, 578.23, 577.53, 480.26, 496.69, 586.60, 504.92, 484.00 |

**The number of parts at which it leaves the budget lies between 18 and 40,** on a laptop and on a phone. The time grows with the square of the parts and faster, because every box may propose a shift and every track votes on it. At 80 parts a phone would spend an eighth of its 173 ms on it, at 160 more than half. VisA's fullest photograph here holds 20 parts.

## Belts that do not run evenly

Every photograph here runs evenly on a straight path. These films do not. They are made of boxes alone and were chosen by nobody's figure; the picture's shift is the belt's, or none where a hand moves the part.

| Drawn film                                                                       | Parts | Kept at 30, 7.5 and 6 a second | Kept, without the picture's shift | Numbers given | Parts that share a number |
| -------------------------------------------------------------------------------- | ----- | ------------------------------ | --------------------------------- | ------------- | ------------------------- |
| a hand that brings one part, turns back and stops                                | 1     | 1, 1, 1                        | 1, 1, 0                           | 1, 1, 1       | 0, 0, 0                   |
| a hand that waves one part about, up to 40 px a frame                            | 1     | 1, 1, 1                        | 1, 1, 1                           | 1, 1, 1       | 0, 0, 0                   |
| a belt that stops for a second and runs on                                       | 8     | 8, 8, 8                        | 8, 8, 8                           | 8, 8, 8       | 0, 0, 0                   |
| a belt that goes by steps, ten frames on and ten off                             | 8     | 8, 1, 0                        | 8, 1, 0                           | 8, 8, 17      | 0, 7, 8                   |
| two parts at 12 and 26 px a frame, one overtaking the other beside it            | 2     | 2, 2, 1                        | 2, 2, 1                           | 2, 2, 3       | 0, 0, 0                   |
| the same two, one passing over the other                                         | 2     | 2, 2, 1                        | 2, 2, 1                           | 2, 2, 3       | 0, 0, 0                   |
| a part taken away, another on its place after 100 ms                             | 2     | 0, 0, 0                        | 0, 0, 0                           | 1, 1, 1       | 2, 2, 2                   |
| a part taken away, another on its place after 300 ms                             | 2     | 0, 2, 0                        | 0, 2, 0                           | 1, 2, 1       | 2, 0, 2                   |
| a part taken away, another on its place after 500 ms                             | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| a part taken away, another on its place after 900 ms                             | 2     | 2, 2, 2                        | 2, 2, 2                           | 2, 2, 2       | 0, 0, 0                   |
| a row of like parts whose shift the picture reads one place wrong and calls sure | 9     | 9, 9, 9                        | 9, 9, 9                           | 9, 9, 9       | 0, 0, 0                   |

- **A hand** keeps its part's number, up to 40 px a frame, turning and stopping. Without the picture's shift the one that turns back loses it at 6 frames a second.
- **A belt that stops** costs nothing. **A belt that goes by steps** costs nearly every number at a phone's rate: its parts are alike and 190 px apart, and ten frames on and ten off are too quick for a speed to be learned.
- **Two parts at different speeds** keep their numbers at 30 and 7.5 frames a second. At 6 one of them loses its own once: the election expects all parts to move alike.
- **A part laid in the place of another** takes over its number when the gap is shorter than the coasting time. At 300 ms it rests on which frames were worked.
- **A shift that the picture reads one place wrong and calls sure** costs a row of like parts no number, for the picture has one vote among many: where the tracks' own speeds fit, no shift wins. Where the picture is not sure it has no vote, and the boxes elect alone.

## What later entries must know

- **Entry 12, evidence and the state machine.**
  - Evidence belongs to a number, so **a number that two parts share is the one mistake that this entry cannot see from inside.** With right boxes there is none on an even belt (0 of 2,437 parts); with bent ones 0.06 to 0.09 of the capsules share theirs even there, mostly after two came under one box. It is common for capsules under severe shake at a phone's rate. Hold when the gate says "moving"; where movement is not known, which is most of the frames that pass there, a verdict on capsules rests on numbers of which a third to more than half are shared.
  - `found` is false for a track that coasts, and its box is then a guess. A box that holds two tracks makes both coast: no view of either.
  - `looksOf` keeps who needs how many looks. Say after each crop how many the part needs in all (`looked(number, needed)`): four until you know better.
  - Each track ends with one word (`leave`). "enough looks" is no reason to hold; the others are.
  - No part here is whole for longer than 2.9 s, so the three seconds of the plan's section 2 end nothing on these belts.
  - **When a run ends,** the tracks that are still there get their words by `looks.leave(tracker.end())`. An `Inspect` is not told of the end today: the scheduler lets it go. Whoever counts the parts that went by has to ask before that.
  - A margin of one frame in the forecast was not tried. It would save some of the 0.09 of crops above and give up more parts too early.
- **Entry 15, the locator.** Do not hand two parts in as one box; that costs more numbers than everything else together. Edges that breathe by 5 px cost nothing, and a missing box costs little. A box on nothing gets a number, coasts for half a second and takes crops that nobody else wants. Boxes come in any order, cut to the frame, from a quarter in view on.
- **Entry 16, end to end.** Print the share of parts with enough looks at the phone's cost beside the coverage: the gates are read at no cost, where all of this is nearly invisible. By category; the average hides the capsules.
- **Entry 17, the browser runtime.** The tracker reckons speeds and coasting from `at`, as the gate does. A film needs its own time there and not in the line's `at` ([quality.md](quality.md), entry 17). Make tracker, looks and gate inside the inspector that is made anew for each run.
- **Entries 18 and 20.** Say on a phone that it does not inspect capsules. A part that leaves with "not enough looks" was not judged.
- **Entry 19, the live camera.** A visitor who takes one part away and lays another in its place within half a second gets the old number, and with it the old part's looks. Ask for a second between two parts, or begin a new run.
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
- **The 24 cells weighed otherwise.** Clean belts count as much as severe shake in the cost.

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

**Which of the changes above were changes of the words.** The page said of changes 5 to 10 that the code had not done what the words say. That is true of 5, 6, 10 and the first half of 8. Changes 7 and 9 and the end of 8 ("a track that finds no box costs no point") changed the rule, after 200 boards and cashews of calibration had been looked at. And the purpose given above for the veto, to keep gains at 6 frames a second from being paid for elsewhere, was not in the pushed rule: it was given afterwards.

**"Centre" is left as the plain tracker it is.** Changes 1 to 10 are said above to hold for every candidate alike; for "centre" they never did. It has no limit but its reach, no tolerance in its coasting time, and ends a track by that time alone.

**What came up while this was written into the code,** before the choice was made again:

- **"Better" in change 5 means better.** Where the other track's place lies wholly inside the box, the outline of both is the one place, and the last bit of a floating number decided whether it fitted better. On one shaken belt of 400 that gave other numbers upside down. An equal fit is no better fit now. This was not among what had been decided. Counted alone on calibration it moves one capsule of 1,833 in one cell of the 96.
- **Property 16 asks whole views, on belts shaken by up to 15 px on each axis anew in every frame,** with parts 60 px and more apart. A sliver that shows at the edge, is gone in the next frame and then comes as a part cannot be told from two parts, and a last sliver that a shake brings back gets a number of its own. By whole views the mended tracker keeps every part on 200 such belts at all three rates; the frozen one lost some on 91 of them at 7.5 frames a second and on 121 at 6.
- **An axis without a known speed sets no limit to the forecast,** as a track without a speed never did.
- With the numbers of the old choice, changes 12 to 15 cost 0.135 on calibration. That had been seen before the choice was made again.

**The whole choice is then made once more,** by the same grids, the same cost and the same two reasons to drop a candidate, over the same shifts of calibration.

### Films that are drawn and not guessed

A photograph on a belt runs evenly on a straight path. These do not, and are made of boxes alone: a hand that brings one part, turns back and stops; a belt that stops for a second and runs on; a belt that goes by steps; two parts at different speeds, one overtaking the other; a part taken away and another laid on its place after 100 to 900 ms; a row of like parts whose shift the picture reads one place wrong and calls sure. No candidate is chosen by them. What they show stands on the page.

### Then

The tracker, the choice of crops, the numbers and every file that decides a figure are frozen by SHA-256 in an amendment of the plan and pushed. Somebody who has not seen the design reads them. Test is reported once, after the coordinator's word, on all 400 photographs under the same four conditions, and what it shows is published as it comes out. No figure of this page has a gate.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
