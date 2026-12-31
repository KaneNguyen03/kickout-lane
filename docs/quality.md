# The quality gate

Plan entry 10. The question: **does the inspector say "too dark" or "blurred" when a picture cannot be judged, without holding the good ones back?** A gate that holds everything looks careful and is useless.

No inspector exists yet. Behind the gate stands an oracle that is always right, so every figure here is about what the gate lets through, and none about finding a defect. The limits come from **calibration,** 400 photographs under each condition. **Test,** 400 others, was read once, after everything was frozen (run 52928802480 on `b98f82e`). Where a figure does not say which, it is calibration's.

## The answer

1. **Five of the seven severe kinds are held, on test as on calibration,** each with at most 0.20 of its 400 pictures covered: dim 0.04 on test (0.05 on calibration), defocus 0.04 (0.03), noise 0.09 (0.08), glare 0.12 (0.10) and motion 0.18 (0.18). At 30 frames a second every floor for clean, mild and moderate pictures is met, and no clean picture is held. **At a phone's rate one floor is missed:** of the pictures under moderate motion 0.31 are covered on calibration at 7.5 frames a second and 0.28 at 6, where 0.50 is asked. The plan now reckons about 6 for a phone.
2. **Severe shake is not held:** 0.34 covered on test (interval 0.278 to 0.403, 0.32 on calibration), and 0.74 on calibration at 7.5 frames a second. **Compression is not held at all:** 1.00 on both. Such a film is judged as if it were a good one, and nobody is warned. Both stood on the list of gates not met before test was read, and no other gate was missed.
3. **For a day this page said six.** Then, before test was opened, four readers who had not seen the design went through it, and two of them found that the code did not do what its rule says: it used shifts between two frames that it had itself thrown away as unsure, and that had held part of the severe shake and called 12 % of all clean frames "moving". The code was mended, the same rule was run once more on calibration, and what came out was frozen.
4. **Motion is held on average and not in each category.** Under severe motion 0.60 of the cashews are still judged on test, and under moderate motion only 0.17 of the candles and 0.45 of the capsules. Its gates are the narrowest that are met: 0.59 covered under moderate motion where 0.50 is asked, and an interval under severe (0.147 to 0.207) that reaches over the ceiling of 0.20.
5. **It may hold a good picture** when something bright stands still in it: a white rail beside the belt is taken for a lamp's reflection, 39 times of 40, and a light belt with dark parts on it can be too. The camera has to look at the belt alone, and the belt should be dark or grey.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## How it came about

The first rule for the limits was pushed before any figure existed (`fb6d6af`). It held three severe kinds of seven and took white candles in good light for glare (`evals/results/quality/calibration-first.json`). After seeing that, three measures were changed, the one for compression was dropped, and the second rule was pushed before it was fitted (`10811d1`). It is the last on calibration, and [quality-rule.md](quality-rule.md) holds it. Its first freeze (`ace3b09`) had the limits 12.1, 0.723, 11.3, 8.478 and 0.189. The mended code was pushed before it was run (`7ab006a`); no measure, bound, order, fold or seed was chosen anew.

So the measures were chosen by somebody who had seen calibration once. The column "left out of the fit" answers for the limits and not for that choice. Test does, and it agrees. That was not certain: had it been just like calibration, at least one gate beyond the list would still have been red about one time in three (0.36, drawn by pairs), nearly always for motion. The odds, and what would then happen, stood here and in the plan before the look (section 4, amendment of 30 December 2026).

**The words of the rule leave a second reading open, and it was not taken.** After an unsure shift the next sure one has no jerk here, since the rule compares a shift with the one before; it could also be compared with the last sure one, and on calibration that would hold severe shake (limit 9.22; 0.59 covered under moderate and 0.12 under severe). That it would is known only from calibration's figures, so it was not chosen by them. It is the first thing to try for the entry that next opens the gate.

**The first freeze looked better on shake:** 0.16 of the pictures under severe shake were covered on calibration and 0.55 under moderate, against 0.32 and 0.69 now. It was the unsure shifts that held the difference.

**Whoever opens the gate again needs other pictures.** Calibration has been fitted on, and test has been read and is read again every night. Of the four categories only normal photographs are left, the 2,706 on which the verifier will be fitted. The same archive, under the same licence (CC BY 4.0), holds eight categories that were never part of this gate or of any sequence: chewinggum, fryum, macaroni1, macaroni2, pcb2, pcb3, pcb4 and pipe_fryum, each with 100 anomalous photographs. This project has read their borders once, for the background probe ([data.md](data.md)). They have no part boxes, no split and no sequences yet.

## The measures and their limits

| Word           | Measure | Strictest limit that keeps the wanted coverage | Loosest that holds the severe as wanted | Alone, a limit meets | Limit, all together |
| -------------- | ------- | ---------------------------------------------- | --------------------------------------- | -------------------- | ------------------- |
| too dark       | light   | 16.2                                           | 12                                      | the wanted lines     | 12.1                |
| too much glare | lifted  | 0.547                                          | 0.722                                   | the wanted lines     | 0.721               |
| too noisy      | grain   | 8.93                                           | 11.3                                    | the wanted lines     | 11.3                |
| moving         | shaken  | 10.8                                           | 4                                       | coverage alone       | 10.8                |
| blurred        | steps   | 0.177                                          | 0.204                                   | entry 7's lines      | 0.189               |
| too compressed | none    | –                                              | –                                       | –                    | –                   |

A frame gets the first word in this order whose measure is over its limit, from cause to consequence. "Entry 7's lines" means that no limit kept the margin that the rule asks for, and the one in the middle between the gates was taken. "Coverage alone" means that no limit meets even those: the strictest that keeps the wanted coverage was taken, and the kind is **not separated.** The wanted lines ask something of each category too, and that is what sets the limits for dark, noise and shake.

Three things that the rule's page does not say: grain and blur are read on every fourth block of the picture in each direction, one in 16; the search for a shift goes an eighth of the height downwards, 90 px of 720; and a picture with almost no texture has no word on blur.

What the measures read on calibration's clean sequences, 5th percentile, median and 95th of the frames. One limit serves all four categories:

| Measure, clean sequences | candle                   | capsules                 | cashew                   | pcb1                     |
| ------------------------ | ------------------------ | ------------------------ | ------------------------ | ------------------------ |
| light (too dark)         | 71 / 79.7 / 85.4         | 72.1 / 90.8 / 109        | 64.5 / 69 / 72.1         | 72.1 / 90.2 / 107        |
| lifted (too much glare)  | 0.000674 / 0.129 / 0.204 | 0.000781 / 0.232 / 0.392 | 0.000677 / 0.135 / 0.169 | 0.000818 / 0.216 / 0.294 |
| grain (too noisy)        | 0.186 / 0.292 / 1.35     | 0.373 / 0.586 / 1.35     | 0.969 / 1.29 / 1.36      | 0.608 / 0.852 / 1.35     |
| shaken (moving)          | 0.0449 / 0.34 / 0.857    | 0.0379 / 0.248 / 0.733   | 0.0234 / 0.174 / 0.725   | 0.0276 / 0.228 / 0.674   |
| steps (blurred)          | 0.22 / 0.258 / 0.979     | 0.318 / 0.372 / 0.962    | 0.517 / 0.628 / 0.836    | 0.371 / 0.45 / 0.955     |

## What it holds and what it covers

Coverage: the share of pictures that get a verdict. The gates ask for at least 0.90 on clean pictures, 0.75 under each mild and 0.50 under each moderate kind and severe drops, and at most 0.20 under every other severe kind. 400 pictures a row, 100 in each category's column.

**On test,** beside calibration:

| Condition, on test        | Covered | Interval, by pairs | On calibration | candle | capsules | cashew | pcb1 | Held with the right word | Judged, glare not known |
| ------------------------- | ------- | ------------------ | -------------- | ------ | -------- | ------ | ---- | ------------------------ | ----------------------- |
| clean, on test            | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.14                    |
| dim-mild, on test         | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.45                    |
| dim-moderate, on test     | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.80                    |
| dim-severe, on test       | 0.043   | 0.020 to 0.070     | 0.050          | 0.00   | 0.13     | 0.00   | 0.04 | 1.00                     | 0.94                    |
| glare-mild, on test       | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.12                    |
| glare-moderate, on test   | 0.995   | 0.983 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 0.98 | 1.00                     | 0.12                    |
| glare-severe, on test     | 0.122   | 0.080 to 0.165     | 0.098          | 0.15   | 0.18     | 0.06   | 0.10 | 1.00                     | 0.20                    |
| noise-mild, on test       | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.38                    |
| noise-moderate, on test   | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.67                    |
| noise-severe, on test     | 0.090   | 0.055 to 0.128     | 0.077          | 0.17   | 0.00     | 0.19   | 0.00 | 1.00                     | 0.83                    |
| shake-mild, on test       | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.18                    |
| shake-moderate, on test   | 0.682   | 0.618 to 0.745     | 0.690          | 0.69   | 0.60     | 0.69   | 0.75 | 1.00                     | 0.18                    |
| shake-severe, on test     | 0.340   | 0.278 to 0.403     | 0.315          | 0.27   | 0.34     | 0.41   | 0.34 | 1.00                     | 0.30                    |
| motion-mild, on test      | 0.980   | 0.963 to 0.995     | 0.988          | 0.92   | 1.00     | 1.00   | 1.00 | 1.00                     | 0.06                    |
| motion-moderate, on test  | 0.588   | 0.540 to 0.632     | 0.517          | 0.17   | 0.45     | 0.99   | 0.74 | 1.00                     | 0.00                    |
| motion-severe, on test    | 0.177   | 0.147 to 0.207     | 0.185          | 0.04   | 0.02     | 0.60   | 0.05 | 1.00                     | 0.00                    |
| defocus-mild, on test     | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.07                    |
| defocus-moderate, on test | 0.810   | 0.782 to 0.838     | 0.800          | 0.31   | 0.93     | 1.00   | 1.00 | 1.00                     | 0.02                    |
| defocus-severe, on test   | 0.037   | 0.020 to 0.058     | 0.030          | 0.02   | 0.00     | 0.13   | 0.00 | 1.00                     | 0.00                    |
| jpeg-mild, on test        | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.12                    |
| jpeg-moderate, on test    | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.13                    |
| jpeg-severe, on test      | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.17                    |
| drops-mild, on test       | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.14                    |
| drops-moderate, on test   | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.13                    |
| drops-severe, on test     | 1.000   | 0.993 to 1.000     | 1.000          | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.19                    |

The intervals are drawn by pairs, 4,000 times, for the two photographs of a pair share their path and their fault. They are cut off at 1.000: each draw is divided by 400 pictures, and test has one pair of three and one of one, so where nearly all is covered they are up to 0.008 too wide, and elsewhere by less than 0.002.

**On calibration,** where the limits come from. Its figures were kept to four digits; with all of them moderate motion would cover 203 to 208 of 400, and no gate changes its side.

| Condition        | Covered | Left out of the fit | candle | capsules | cashew | pcb1 | Held with the right word | Judged, glare not known | Judged, movement not known |
| ---------------- | ------- | ------------------- | ------ | -------- | ------ | ---- | ------------------------ | ----------------------- | -------------------------- |
| clean            | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.14                    | 0.00                       |
| dim-mild         | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.45                    | 0.20                       |
| dim-moderate     | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.77                    | 0.63                       |
| dim-severe       | 0.05    | 0.05                | 0.00   | 0.17     | 0.00   | 0.03 | 1.00                     | 1.00                    | 1.00                       |
| glare-mild       | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.14                    | 0.01                       |
| glare-moderate   | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.13                    | 0.00                       |
| glare-severe     | 0.10    | 0.10                | 0.09   | 0.12     | 0.13   | 0.05 | 1.00                     | 0.21                    | 0.03                       |
| noise-mild       | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.39                    | 0.09                       |
| noise-moderate   | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.67                    | 0.41                       |
| noise-severe     | 0.08    | 0.07                | 0.19   | 0.00     | 0.12   | 0.00 | 1.00                     | 0.87                    | 0.77                       |
| shake-mild       | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.16                    | 0.00                       |
| shake-moderate   | 0.69    | 0.68                | 0.51   | 0.79     | 0.72   | 0.74 | 1.00                     | 0.16                    | 0.00                       |
| shake-severe     | 0.32    | 0.31                | 0.15   | 0.36     | 0.56   | 0.19 | 1.00                     | 0.25                    | 0.11                       |
| motion-mild      | 0.99    | 0.99                | 0.95   | 1.00     | 1.00   | 1.00 | 1.00                     | 0.06                    | 0.00                       |
| motion-moderate  | 0.52    | 0.53                | 0.12   | 0.40     | 0.98   | 0.57 | 1.00                     | 0.01                    | 0.00                       |
| motion-severe    | 0.18    | 0.18                | 0.01   | 0.03     | 0.63   | 0.07 | 1.00                     | 0.00                    | 0.00                       |
| defocus-mild     | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.07                    | 0.00                       |
| defocus-moderate | 0.80    | 0.80                | 0.30   | 0.91     | 1.00   | 0.99 | 1.00                     | 0.00                    | 0.00                       |
| defocus-severe   | 0.03    | 0.03                | 0.00   | 0.00     | 0.12   | 0.00 | 1.00                     | 0.00                    | 0.00                       |
| jpeg-mild        | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.12                    | 0.00                       |
| jpeg-moderate    | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.13                    | 0.01                       |
| jpeg-severe      | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.22                    | 0.04                       |
| drops-mild       | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.14                    | 0.00                       |
| drops-moderate   | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.12                    | 0.01                       |
| drops-severe     | 1.00    | 1.00                | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.20                    | 0.01                       |

- **Left out of the fit:** the whole fit made five times without a fifth of the photographs, and read on that fifth. Over all 400 motion still meets both sides (0.53 and 0.18), but in none of the five by itself: moderate runs from 0.38 to 0.70 and severe from 0.11 to 0.27.
- **One limit does not suit the categories alike.** A cashew's detail is fine to begin with (0.63 on clean frames, a candle's 0.26), so it often stays above the limit when it is smeared. A candle falls under it early. On test the four stand in the order of their detail on clean frames: under moderate motion 17 candles, 45 capsules, 74 boards and 99 cashews of 100 each are covered. Under severe motion 60 cashews are, and 11 of the 300 others, in no such order (4 candles, 2 capsules, 5 boards).
- **"Not known" passes: such a frame counts as a view.** The last two columns say how many of the judged pictures have a part whose deciding frames all passed so. In moderate dim light 0.63 were judged with nothing known of a movement and 0.77 with nothing known of glare, under moderate noise 0.41 and 0.67. On clean pictures it is 0.00 and 0.14, since the picture must first travel a fifth of its width before glare is known. For glare test says the same (0.80, 0.67 and 0.14); for movement the share is known for calibration and was not kept for test.
- **One dark frame blinds the word on glare** for the rest of a second: after it a severe lamp passed in 19 of 19 frames of a drawn film. The false "moving" had covered most of that before the mend. A lamp that went out in every tenth frame was never named.
- **Severe noise is held more strictly than its readers would.** In nine of 16 judgements (two agents, eight pictures) the defect was still plain in it; the round before said one of eight. The ceiling of entry 7 stays.
- **Severe drops are covered:** the gate judges a picture. A gap between two is the matter of entries 11 and 12.
- **It delays no clean verdict:** the oracle's comes after 5 frames in the middle and 7 at the 95th percentile, as it does without the gate.
- Entry 7's scorer counts one photograph of the 400 as held that the rule counts as covered: a single capsule lies inside the box of a touching pair, and the scorer gives it to the pair. On test the two agree on every gate.

**At 7.5 frames a second,** with the same limits: every fourth frame is worked, which was the plan's rate for a phone (8) when this was read. No gate is read at this rate, and test was not read at it. Entry 7's floors are for every frame; set beside them, moderate motion misses its own here, 0.31 for 0.50. Every condition that is not in the table covers 1.00 in each category (`evals/results/quality/calibration.json` has them all).

| Condition, at 7.5 frames a second | Covered | candle | capsules | cashew | pcb1 | Judged, glare not known | Judged, movement not known |
| --------------------------------- | ------- | ------ | -------- | ------ | ---- | ----------------------- | -------------------------- |
| dim-severe, at 7.5 a second       | 0.04    | 0.00   | 0.14     | 0.00   | 0.00 | 1.00                    | 1.00                       |
| glare-moderate, at 7.5 a second   | 0.99    | 0.99   | 1.00     | 1.00   | 0.98 | 0.02                    | 0.01                       |
| glare-severe, at 7.5 a second     | 0.08    | 0.10   | 0.11     | 0.09   | 0.02 | 0.38                    | 0.16                       |
| noise-severe, at 7.5 a second     | 0.04    | 0.10   | 0.00     | 0.06   | 0.00 | 0.81                    | 0.69                       |
| shake-moderate, at 7.5 a second   | 0.88    | 0.87   | 0.89     | 1.00   | 0.76 | 0.14                    | 0.10                       |
| shake-severe, at 7.5 a second     | 0.74    | 0.59   | 0.85     | 0.95   | 0.57 | 0.56                    | 0.76                       |
| motion-mild, at 7.5 a second      | 0.86    | 0.50   | 0.96     | 1.00   | 1.00 | 0.01                    | 0.00                       |
| motion-moderate, at 7.5 a second  | 0.31    | 0.02   | 0.14     | 0.85   | 0.24 | 0.00                    | 0.00                       |
| motion-severe, at 7.5 a second    | 0.06    | 0.00   | 0.00     | 0.22   | 0.01 | 0.00                    | 0.00                       |
| defocus-mild, at 7.5 a second     | 0.98    | 0.92   | 1.00     | 1.00   | 1.00 | 0.02                    | 0.01                       |
| defocus-moderate, at 7.5 a second | 0.58    | 0.05   | 0.51     | 0.99   | 0.78 | 0.00                    | 0.00                       |
| defocus-severe, at 7.5 a second   | 0.00    | 0.00   | 0.00     | 0.01   | 0.00 | 0.00                    | 0.00                       |
| drops-severe, at 7.5 a second     | 0.99    | 1.00   | 1.00     | 1.00   | 0.97 | 0.28                    | 0.10                       |

A part is then seen whole in few frames, and more blur is held. **Shake is hardly seen:** of the three or four frames on which a verdict rests under severe shake, 0.87 have no movement known. Of all the frames that show such a part whole it is 0.52: the gate holds the shaken ones, and the ones it knows nothing of pass. If they were no views, severe shake would cover 0.14 and not 0.74, and moderate dim light 0.71 and not 1.00.

**The plan now reckons 173 ms a frame for a phone, about 6 a second.** Under motion and defocus nothing but blur holds a frame, and blur is read in the single frame, so these two can be counted at any rate from the letters that calibration left. Each figure is the mean over all starting frames, 400 pictures a row; the table above counts the first starting frame alone, and so has 0.31 where this one has 0.32:

| Condition, by frames a second | 30   | 7.5  | 6    | 5    | Candles alone, at 6 | Asked         |
| ----------------------------- | ---- | ---- | ---- | ---- | ------------------- | ------------- |
| motion-mild, by rate          | 0.99 | 0.87 | 0.84 | 0.80 | 0.42                | at least 0.75 |
| motion-moderate, by rate      | 0.52 | 0.32 | 0.28 | 0.24 | 0.01                | at least 0.50 |
| motion-severe, by rate        | 0.18 | 0.06 | 0.05 | 0.04 | 0.00                | at most 0.20  |
| defocus-mild, by rate         | 1.00 | 0.98 | 0.96 | 0.93 | 0.84                | at least 0.75 |
| defocus-moderate, by rate     | 0.80 | 0.59 | 0.54 | 0.49 | 0.02                | at least 0.50 |
| defocus-severe, by rate       | 0.03 | 0.00 | 0.00 | 0.00 | 0.00                | at most 0.20  |

**Moderate motion misses its floor at every rate below the camera's in this table, and moderate defocus at 5 a second.** The figures at 6 and 5 are upper ends: they rest on letters read at 30 frames a second, and another word can only hold more. At 7.5, where the runners read every fourth frame anew, ten of 69,444 frames were "moving" as well, all of capsules under defocus, and no picture changed its side. Of shake at 6 frames a second nobody knows: a shift has to be read between the frames that were worked, and that takes the pictures again. The same goes for glare.

## Does it hold the defective ones back?

The cloth tells the two labels apart on VisA, and the trivial reader gets 0.70 to 0.89 (AUROC, by category) from the frame's border alone. A gate that reads the whole picture could hold one label more than the other and flatter every later error rate. So, with pairs of one anomalous and one normal photograph on the same path, the first three columns on calibration:

| Condition        | Held, normal | Held, anomalous | Anomalous less normal, on pairs   | The same on test                  |
| ---------------- | ------------ | --------------- | --------------------------------- | --------------------------------- |
| dim-severe       | 0.94         | 0.95            | 0.01 (-0.01 to 0.03), 200 pairs   | -0.02 (-0.03 to 0.00), 199 pairs  |
| glare-moderate   | 0.00         | 0.00            | 0.00 (0.00 to 0.00), 200 pairs    | 0.00 (0.00 to 0.00), 199 pairs    |
| glare-severe     | 0.93         | 0.88            | -0.06 (-0.09 to -0.02), 200 pairs | -0.05 (-0.08 to -0.01), 199 pairs |
| noise-severe     | 0.92         | 0.93            | 0.01 (-0.01 to 0.04), 200 pairs   | 0.02 (-0.00 to 0.03), 199 pairs   |
| shake-moderate   | 0.33         | 0.29            | -0.03 (-0.05 to -0.01), 200 pairs | -0.03 (-0.05 to 0.00), 199 pairs  |
| shake-severe     | 0.69         | 0.69            | 0.00 (-0.03 to 0.03), 200 pairs   | -0.06 (-0.09 to -0.02), 199 pairs |
| motion-mild      | 0.01         | 0.01            | -0.01 (-0.02 to 0.01), 200 pairs  | -0.01 (-0.03 to 0.01), 199 pairs  |
| motion-moderate  | 0.53         | 0.44            | -0.09 (-0.14 to -0.03), 200 pairs | -0.08 (-0.13 to -0.03), 199 pairs |
| motion-severe    | 0.83         | 0.80            | -0.04 (-0.09 to 0.01), 200 pairs  | -0.05 (-0.10 to 0.01), 199 pairs  |
| defocus-moderate | 0.23         | 0.17            | -0.06 (-0.11 to -0.01), 200 pairs | -0.05 (-0.10 to -0.00), 199 pairs |
| defocus-severe   | 0.96         | 0.97            | 0.01 (-0.02 to 0.04), 200 pairs   | -0.01 (-0.04 to 0.03), 199 pairs  |

It does not hold the anomalous ones back more, on either set. Where a difference is seen it goes the other way, and mostly for a plain reason: a FAIL needs one part with three good frames, a PASS every part with four.

## Does it know the fault, or only our kit?

The same faults made in another way, on 40 photographs of calibration, without a gate of its own and not repeated on test. "Without our belt" the photograph goes on, mirrored, to the edge of the frame.

| Made in another way, 40 pictures each          | Held     | With the right word | Words             |
| ---------------------------------------------- | -------- | ------------------- | ----------------- |
| a lamp's reflection that wanders a little      | 39 of 40 | 1.00                | too much glare 39 |
| blurred downwards, across the belt's travel    | 34 of 40 | 1.00                | blurred 34        |
| blurred softly, not by a disc                  | 40 of 40 | 1.00                | blurred 40        |
| clean, with a white rail beside the belt       | 39 of 40 | –                   | too much glare 39 |
| compressed at 1920 px, then reduced            | 0 of 40  | –                   | –                 |
| compressed at 960 px, then enlarged            | 0 of 40  | –                   | –                 |
| noise, then smeared as a phone's cleaning does | 0 of 40  | –                   | –                 |
| without our belt: clean                        | 0 of 40  | –                   | –                 |
| without our belt: defocus-severe               | 39 of 40 | 1.00                | blurred 39        |
| without our belt: dim-severe                   | 20 of 40 | 1.00                | too dark 20       |
| without our belt: glare-severe                 | 36 of 40 | 1.00                | too much glare 36 |
| without our belt: jpeg-severe                  | 0 of 40  | –                   | –                 |
| without our belt: motion-severe                | 34 of 40 | 1.00                | blurred 34        |
| without our belt: noise-severe                 | 28 of 40 | 1.00                | too noisy 28      |
| without our belt: shake-severe                 | 20 of 40 | 1.00                | moving 20         |

- **Blur and a lamp are held when they are made in another way too:** in another direction, in another shape, and with a lamp that wanders.
- **Without our belt three kinds pass that ceiling of 0.20:** dim 0.50, shake 0.50 and noise 0.30 covered; with it, on the same 40 photographs, 0.05, 0.33 and 0.05. Dark is the picture's mean, and all 20 bright photographs of capsules and boards stay above its limit. Noise is read in the quietest places, and our belt is the quietest of all. No clean picture is held for want of it.
- **Noise is known only as our kit makes it.** Once a phone's cleaning has smeared it, none is held. Nobody knows yet about a camera's.
- **Compression:** neither measure of the first round met the wanted lines at the picture's own size (0.84 and 0.23 of the severe ones covered), and neither survived a change of size.

## The shift between two frames

| At 7.5 frames a second, clean | Shifts | Moved, median px | Not known | Wrong by over 8 px though sure |
| ----------------------------- | ------ | ---------------- | --------- | ------------------------------ |
| candle                        | 2654   | 79.3             | 0.11      | 0.0000                         |
| capsules                      | 3128   | 74.4             | 0.10      | 0.0018                         |
| cashew                        | 2562   | 80.6             | 0.10      | 0.0000                         |
| pcb1                          | 2830   | 77.2             | 0.10      | 0.0000                         |

The true shift is known here. A shift that fits another place as well is "not known": it counts for no jerk, on either side of it, and for no travel.

## How a useless gate is seen

- **Always shut:** fails all 18 floors. **Always open:** fails all seven ceilings. **Without any one of its five measures** the severe kinds of that measure go through. `npm test` holds these on every run, from the letters that calibration's frames left (`data/quality-calibration.json`), without a picture.
- **The gates that are not met stand in a list by name** (`evals/src/quality/not-met.json`), each with the worst value that it excuses, and the list's hash in the plan. The nightly run prints its two as not met. A run is red for a gate that is not on the list, and for one on it that comes out worse: above 0.3725 for severe shake, the upper end of its interval on calibration, drawn by pairs. Compression has no worst value.
- **The pull request sees 14 severe pictures of test in one pool,** always the same, two of each kind, and nothing excuses that pool. It meets its ceiling of 0.20 with 0.14 covered on test, the two compressed ones. A gate that loses any one of its measures is red there: 0.29 of the 14 are then covered, and 0.43 without the one for blur. `npm test` holds that on the letters that these pictures left when test was read (`data/quality-pull-request.json`). **This check was made stricter after the reading,** on 31 December: until then the pool stood on the list up to 0.50, and that hid just such a loss. It moves no figure, no limit and no gate.
- **The result of a run names what gave it:** the commit, the limits and the hash of every frozen file. The reading of test refuses to start when one of them is not the plan's.
- **Four changes of the core are seen by the hash alone,** and by no test of what the gate says: a lamp remembered for three seconds and not for one, the least texture that blur is read from at 20 and not at 1, a grid half as fine for grain and blur, and travel counted across only. Whoever opens the gate and renews its hashes has nothing that holds these.

## What it costs

Milliseconds a frame of 1280 × 720 in Chrome on each of eight GitHub runners, 200 frames, with the memory of a second in it. "4×" is S1's throttle: a slowed runner, and no phone. Timed on the frozen gate.

| Runner | Processor                       | Gate, p50 / p95 | Gate at 4×, p50 / p95 | Reading the pixels at 4×, p50 / p95 |
| ------ | ------------------------------- | --------------- | --------------------- | ----------------------------------- |
| a      | Intel(R) Xeon(R) 6975P-C        | 2.9 / 3.5       | 11.5 / 13.3           | 9.9 / 10.8                          |
| b      | Intel(R) Xeon(R) 6975P-C        | 2.8 / 3.5       | 11.2 / 14.4           | 9.5 / 11.9                          |
| c      | AMD EPYC 9V45 96-Core Processor | 2.1 / 2.5       | 8.4 / 13.6            | 8.2 / 10.7                          |
| d      | AMD EPYC 7763 64-Core Processor | 4.0 / 6.9       | 18.0 / 20.8           | 19.5 / 21.5                         |
| e      | Intel(R) Xeon(R) 6975P-C        | 3.0 / 3.7       | 11.6 / 14.3           | 10.2 / 11.8                         |
| f      | AMD EPYC 9V74 80-Core Processor | 3.8 / 4.4       | 16.2 / 22.5           | 17.1 / 22.1                         |
| g      | AMD EPYC 7763 64-Core Processor | 3.9 / 4.6       | 17.3 / 26.6           | 18.4 / 24.4                         |
| h      | AMD EPYC 9V45 96-Core Processor | 1.9 / 2.4       | 7.5 / 8.6             | 7.4 / 8.1                           |

**This is more than the plan first allowed,** which was 2 ms on a laptop and 4 on a phone for three measures on 160 × 120 cells. At the 95th percentile the gate takes 2 to 7 ms without a throttle and 9 to 27 at 4×. Reading the frame's pixels takes another 2 to 6 and 8 to 24; it may hold some of the drawing of the made picture. That reading serves the gate alone: S1's locator reads a smaller picture of its own, and its figure holds that. The plan's table now has a row for each, at the worst runner's figure: 7 and 27 ms for the gate, 6 and 24 for the reading. Eight other runners had given 6 and 27, and 5 and 22, before the mend: that is the runners and not the gate, for like processors take alike. With them its columns add up to 81 of 120 and 187 of 220 ms, and the worker's own rows to 74 and 173 ms a frame: about 14 and 6 frames a second, where the plan asks for 15 and 8. Nothing was cut.

## What later entries must know

- **Entries 11 to 13.** The gate sees the whole picture. **A shadow or a reflection on one part alone passes it,** and a part's own word is theirs to find. A held part gets the word that most of its whole frames had.
- **Entry 11.** `numbers.dx` and `dy` are the picture's whole shift in px since the frame worked before, and mean something only where `sure` is at least 1.2.
- **Entry 12.** Ask `gateOf(QUALITY_LIMITS)` for each worked frame, with `task.at`. `word` is null for a frame that may count as a view. **`notKnown` names what the gate could not tell:** decide whether a verdict may rest on frames of which movement or glare is not known, which is most of them in a dim room (movement is not known in 0.74 of the frames that a verdict rests on under moderate dim light, and in 0.79 at 7.5 frames a second; that is an average of candles 0.90, capsules 0.76, cashews 0.83 and boards 0.00, and at 7.5 of 0.92, 0.82, 0.88 and 0.01), and 0.87 under severe shake at 7.5 frames a second. The oracle takes any three or four frames. If a view counts only after a quarter of the part's width, moderate motion covers 0.49 on calibration at 30 frames a second (0.52 without that rule), under its floor, and moderate shake 0.64; unlike crops, the plan's other way to a view, can only add to that.
- **Entries 13 and 16.** Normal capsules are held more often than anomalous ones, and the average over the categories hides it: by 0.12 on calibration and 0.22 on test under moderate motion, and by 0.16 on both under severe glare (50 pictures of each label). So they are under moderate defocus, by 0.14 on both. Boards do so under moderate motion on calibration (0.18) and hardly on test (0.04), and cashews under severe shake on test (0.14) and hardly on calibration (0.04). It is mostly that a PASS needs every part with four frames: with four asked of every part for both labels the average goes from 0.09 to 0.02 on calibration and from 0.08 to 0.02 on test, but for the capsules of test it only goes from 0.22 to 0.12.
- **Entry 16.** The oracle here has the right boxes. With a locator the coverage can only fall. Under moderate motion there is room for 0.09 of it at 30 frames a second, by test, and none at a phone's rate. **A whole category can be lost while the nightly run stays green:** with every candle held under every fault none of its 25 coverage gates turns red (counted on test's letters: 0.75 under the mild kinds, where 0.75 is asked, 0.545 under moderate motion and 0.51 under moderate shake). Print coverage by category beside every gate.
- **Entry 17.** At 6 frames a second, the plan's sum for a phone, moderate motion covers 0.28 on calibration and misses its floor of 0.50; at 5 moderate defocus misses it too (0.49). Of shake nobody knows.
  - Make the gate inside the inspector that is made anew for each run: its memory of a second ends there. It reads a canvas's `getImageData` as it is.
  - **Its limits are for a long side of 1,280 px.** At 960 px severe noise passes and at 640 severe defocus begins to.
  - **It needs true time stamps,** for a jerk is a difference of speeds. Off by up to 6 ms at 30 frames a second covers about 0.9 of the clean pictures and by up to 8 ms about 0.55; one frame in 15 stamped a tick of the screen late covers 0.84 when it falls at random and 0.02 when it is exactly every 15th. At 7.5 frames a second none is lost. **Give a film's frames their own time, in a field of its own and not in `at`:** the line reckons the age of a picture from `at`, and with the film's own time there all 90 pictures of a try were "too old" and none was shown.
  - **Time it again together with the locator:** only that figure may lead to a cut. What goes first changes no number: read the frame's pixels once for the gate and the locator, and share the half-size picture, whose making costs the gate most. After that comes a thinner grid of blocks for grain and blur, or a gate that skips frames. Both change what the gate says, and so does leaving a measure out: **none of them is done to save time without the ceilings being read again.** No test but the hash sees the thinner grid.
- **Entry 18.** The words are "too dark", "too much glare", "too noisy", "moving" and "blurred". Nothing says "too compressed" yet: say beside an uploaded film that a bad compression is not noticed, and that a shaken one may not be.
- **Entry 19.** Ask for a view of the belt alone, for a dark or grey ground, and for 1,280 px. On a drawn belt of 215 of 255 or lighter with many dark parts 32 of 45 clean frames were "too much glare", all but those before anything was known. How many parts it takes rests on where they lie: one drawn film with few was held longer than one with many, another not at all, and a single part never was. The belt has to run evenly: one that stops at once is "moving" for half a second, and one that goes by steps nearly always. A picture that stands still gets no word on glare at all.
- **Entries 19 and 25: a belt of nearly like parts lying close, and a gap.** The rule's page expects such a row to be "not known". On drawn films of an evenly running belt, with parts 1 px and 1 % apart in size and shade and 150 to 200 px from one to the next, some shifts came out a whole place wrong and were called sure. One such shift is enough: 13 to 18 of 29 frames were then "moving" in the review's films, and 16 of 29 in the one of our four where it happened. With parts 4 px and 3 % apart it was 0 to 7 in the review's and none in ours. And after a gap longer than the memory, 0.7 s in the film, a belt that now runs at another speed is "moving" for half a second.
- **Entries 24 and 25.** At a phone's rate moderate motion misses its floor (entry 17 above), and a clip in which the part moves fast may end as HOLD for that alone. **Without our belt three of the five severe kinds are left:** glare, motion and defocus. Dim covers 0.50 and noise 0.30 there, and shake 0.50 (40 photographs of calibration), and a clip has no such belt. **Entry 25 films cashews only, and for them it is another three:** of the ten cashew photographs motion covers 0.60 and is not held, while dim covers none and is; noise covers 0.50, shake 0.80, glare and defocus 0.10 each. Look first at noise that a phone has smeared, at a dim room that the phone lifts, so that it arrives bright, and at a dim room that is noisy too: severe dark and severe noise together pass without a word (12 of 12 drawn frames), for the noise lifts the mean and the darkness cuts the grain. For the light belt see entry 19.

## What was not tried

- **A real camera, a phone, a film from one.** Every fault is made by this project.
- **Compression by a video codec,** and a camera that changes its exposure or its focus while it runs.
- **More than one fault at a time,** but for the pair above. **Uneven time stamps,** but for the reckoning above, from calibration's own shifts.

The tables come from `node evals/src/quality/main.ts tables`, and a test holds this page to them.
