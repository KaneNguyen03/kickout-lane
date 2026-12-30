# The quality gate

Plan entry 10. The question: **does the inspector say "too dark" or "blurred" when a picture cannot be judged, without holding the good ones back?** A gate that holds everything looks careful and is useless.

No inspector exists yet. Behind the gate stands an oracle that is always right, so every figure here is about what the gate lets through, and none about finding a defect. The figures are of **calibration,** 400 photographs under each condition. Test has not been read. The rule counts a picture's coverage a little more simply than entry 7's scorer does; the two differ in one clean picture of 400 (touching capsules).

## The answer

1. **Six of the seven severe kinds are held,** each with at most 0.20 of its pictures covered: dim 0.05, defocus 0.03, noise 0.08, glare 0.09, shake 0.16, motion 0.18. Every floor for clean, mild and moderate pictures is met, and every picture held for one of these faults carries a word that fits it.
2. **Compression is not held at all** (1.00 covered). A badly compressed film is judged as if it were a good one, and nobody is warned.
3. **Shake and motion lie at the edge.** On photographs that were left out of the fit they still meet both sides (shake 0.54 and 0.16, motion 0.53 and 0.18, against 0.50 and 0.20). If test were like calibration, each of motion's two gates would still miss by chance about one time in four, and shake's about one in fifty. What happens then was written into the plan before the look (section 4, amendment of 30 December 2026).
4. **It may hold a good picture** when something bright stands still beside the belt: a white rail is taken for a lamp's reflection, 40 times of 40. The camera has to look at the belt alone.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## How it came about

The first rule for the limits was pushed before any figure existed (`fb6d6af`). It held three severe kinds of seven and took white candles in good light for glare (`evals/results/quality/calibration-first.json`). After seeing that, three measures were changed, the one for compression was dropped, and the second rule was pushed before it was fitted (`10811d1`); it is the last on calibration, and [quality-rule.md](quality-rule.md) holds it.

So the measures were chosen by somebody who had seen calibration once. The column "left out of the fit" answers for the limits and not for that choice. Only test can.

## The measures and their limits

| Word           | Measure | Strictest limit that keeps the wanted coverage | Loosest that holds the severe as wanted | Alone, a limit meets | Limit, all together |
| -------------- | ------- | ---------------------------------------------- | --------------------------------------- | -------------------- | ------------------- |
| too dark       | light   | 16.2                                           | 12                                      | the wanted lines     | 12.1                |
| too much glare | lifted  | 0.547                                          | 0.723                                   | the wanted lines     | 0.723               |
| too noisy      | grain   | 8.93                                           | 11.3                                    | the wanted lines     | 11.3                |
| moving         | shaken  | 10.8                                           | 6.95                                    | entry 7's lines      | 8.48                |
| blurred        | steps   | 0.177                                          | 0.204                                   | entry 7's lines      | 0.189               |
| too compressed | none    | –                                              | –                                       | –                    | –                   |

A frame gets the first word in this order whose measure is over its limit, from cause to consequence. "Entry 7's lines" means that no limit kept the margin that the rule asks for, and the one in the middle between the gates was taken.

What the measures read on clean sequences, 5th percentile, median and 95th of the frames. One limit serves all four categories:

| Measure, clean sequences | candle                  | capsules                 | cashew                   | pcb1                     |
| ------------------------ | ----------------------- | ------------------------ | ------------------------ | ------------------------ |
| light (too dark)         | 71 / 79.7 / 85.4        | 72.1 / 90.8 / 109        | 64.5 / 69 / 72.1         | 72.1 / 90.2 / 107        |
| lifted (too much glare)  | 0.00066 / 0.123 / 0.203 | 0.000768 / 0.227 / 0.389 | 0.000669 / 0.133 / 0.169 | 0.000808 / 0.216 / 0.294 |
| grain (too noisy)        | 0.186 / 0.292 / 1.35    | 0.373 / 0.586 / 1.35     | 0.969 / 1.29 / 1.36      | 0.608 / 0.852 / 1.35     |
| shaken (moving)          | 0.0561 / 0.405 / 119    | 0.0431 / 0.277 / 119     | 0.0238 / 0.213 / 117     | 0.0311 / 0.265 / 125     |
| steps (blurred)          | 0.22 / 0.258 / 0.979    | 0.318 / 0.372 / 0.962    | 0.517 / 0.628 / 0.836    | 0.371 / 0.45 / 0.955     |

## What it holds and what it covers

Coverage: the share of pictures that get a verdict. The gates ask for at least 0.90 on clean pictures, 0.75 under each mild and 0.50 under each moderate kind and severe drops, and at most 0.20 under every other severe kind. 400 pictures a row, 100 in each category's column.

| Condition        | Covered | Left out of the fit | At 8 frames a second | candle | capsules | cashew | pcb1 | Held with the right word | Judged without a word on glare |
| ---------------- | ------- | ------------------- | -------------------- | ------ | -------- | ------ | ---- | ------------------------ | ------------------------------ |
| clean            | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.05                           |
| dim-mild         | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.05                           |
| dim-moderate     | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.10                           |
| dim-severe       | 0.05    | 0.05                | 0.04                 | 0.00   | 0.17     | 0.00   | 0.03 | 1.00                     | 0.10                           |
| glare-mild       | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.04                           |
| glare-moderate   | 1.00    | 1.00                | 0.99                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.04                           |
| glare-severe     | 0.09    | 0.09                | 0.06                 | 0.09   | 0.09     | 0.13   | 0.05 | 1.00                     | 0.08                           |
| noise-mild       | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.04                           |
| noise-moderate   | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.06                           |
| noise-severe     | 0.08    | 0.07                | 0.04                 | 0.19   | 0.00     | 0.12   | 0.00 | 1.00                     | 0.00                           |
| shake-mild       | 1.00    | 0.99                | 1.00                 | 1.00   | 0.99     | 1.00   | 1.00 | 1.00                     | 0.02                           |
| shake-moderate   | 0.55    | 0.54                | 0.55                 | 0.40   | 0.63     | 0.63   | 0.55 | 1.00                     | 0.03                           |
| shake-severe     | 0.16    | 0.16                | 0.27                 | 0.12   | 0.18     | 0.21   | 0.12 | 1.00                     | 0.03                           |
| motion-mild      | 0.99    | 0.99                | 0.86                 | 0.95   | 1.00     | 1.00   | 1.00 | 1.00                     | 0.05                           |
| motion-moderate  | 0.52    | 0.53                | 0.31                 | 0.12   | 0.40     | 0.98   | 0.57 | 1.00                     | 0.01                           |
| motion-severe    | 0.18    | 0.18                | 0.06                 | 0.01   | 0.03     | 0.63   | 0.07 | 1.00                     | 0.00                           |
| defocus-mild     | 1.00    | 1.00                | 0.98                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.06                           |
| defocus-moderate | 0.80    | 0.80                | 0.58                 | 0.30   | 0.91     | 1.00   | 0.99 | 1.00                     | 0.00                           |
| defocus-severe   | 0.03    | 0.03                | 0.00                 | 0.00   | 0.00     | 0.12   | 0.00 | 1.00                     | 0.00                           |
| jpeg-mild        | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.07                           |
| jpeg-moderate    | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.07                           |
| jpeg-severe      | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.08                           |
| drops-mild       | 1.00    | 1.00                | 1.00                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.04                           |
| drops-moderate   | 1.00    | 1.00                | 0.98                 | 1.00   | 1.00     | 1.00   | 1.00 | –                        | 0.03                           |
| drops-severe     | 0.98    | 0.98                | 0.72                 | 0.99   | 0.99     | 1.00   | 0.94 | –                        | 0.02                           |

- **Left out of the fit:** the whole fit made five times without a fifth of the photographs, and read on that fifth.
- **At 8 frames a second,** the phone's rate, with the same limits, every fourth frame is worked. A part is then seen whole in few frames, and more is held: moderate motion covers 0.31 and moderate defocus 0.58. Severe shake covers 0.27, over its ceiling: half a second holds four frames there, and the largest jerk among them says less. No gate is read at this rate.
- **One limit does not suit the categories alike.** Under moderate motion 0.12 of the candle pictures are covered and 0.98 of the cashews. A cashew keeps its coarse detail when it is smeared, and 0.63 of its pictures are still covered under severe motion.
- **Severe noise is held more strictly than an eye would.** Nine of 16 readers of entry 6 still saw the defect plainly in it. The ceiling of entry 7 stays.
- **Severe drops are covered:** the gate judges a picture. A gap between two is the matter of entries 11 and 12. Eight of 400 are held there as "moving", which is wrong: a gap spoils the shift.
- **"Not known" neither holds nor passes.** In 0.05 of the clean pictures a part had its verdict before the gate could say anything about glare, since the picture must first travel a fifth of its width.
- **"Moving" is said wrongly while the photograph comes in and goes out,** when there is little to measure a shift by: in 12 % of all clean frames, and in 3 % of those that show a part whole. No clean picture loses its verdict by that, but views are lost. The oracle's verdict on a clean picture comes after 6 frames in the middle and 12 at the 95th percentile, against 5 and 7 without the gate; entry 7 allows 15 and 45.

## Does it hold the defective ones back?

The cloth tells the two labels apart on VisA, and the trivial reader gets 0.70 to 0.89 (AUROC, by category) from the frame's border alone. A gate that reads the whole picture could hold one label more than the other and flatter every later error rate. So, with pairs of one anomalous and one normal photograph on the same path:

| Condition        | Held, normal | Held, anomalous | Anomalous less normal, on pairs   |
| ---------------- | ------------ | --------------- | --------------------------------- |
| dim-severe       | 0.94         | 0.95            | 0.01 (-0.01 to 0.03), 200 pairs   |
| glare-severe     | 0.93         | 0.89            | -0.04 (-0.07 to -0.01), 200 pairs |
| noise-severe     | 0.92         | 0.93            | 0.01 (-0.01 to 0.04), 200 pairs   |
| shake-mild       | 0.01         | 0.00            | -0.01 (-0.01 to 0.00), 200 pairs  |
| shake-moderate   | 0.46         | 0.44            | -0.01 (-0.03 to 0.00), 200 pairs  |
| shake-severe     | 0.85         | 0.83            | -0.03 (-0.05 to -0.00), 200 pairs |
| motion-mild      | 0.01         | 0.01            | -0.01 (-0.02 to 0.01), 200 pairs  |
| motion-moderate  | 0.53         | 0.44            | -0.09 (-0.14 to -0.03), 200 pairs |
| motion-severe    | 0.83         | 0.80            | -0.04 (-0.09 to 0.01), 200 pairs  |
| defocus-moderate | 0.23         | 0.17            | -0.06 (-0.11 to -0.01), 200 pairs |
| defocus-severe   | 0.96         | 0.97            | 0.01 (-0.02 to 0.04), 200 pairs   |
| drops-severe     | 0.02         | 0.02            | 0.00 (-0.01 to 0.01), 200 pairs   |

It does not hold the anomalous ones back more. Where a difference is seen it goes the other way, and mostly for a plain reason: a FAIL needs one part with three good frames, a PASS every part with four.

## Does it know the fault, or only our kit?

The same faults made in another way, on 40 photographs of calibration, without a gate of its own. "Without our belt" the photograph goes on, mirrored, to the edge of the frame.

| Made in another way, 40 pictures each          | Held     | With the right word | Words             |
| ---------------------------------------------- | -------- | ------------------- | ----------------- |
| a lamp's reflection that wanders a little      | 40 of 40 | 1.00                | too much glare 40 |
| blurred downwards, across the belt's travel    | 34 of 40 | 1.00                | blurred 34        |
| blurred softly, not by a disc                  | 40 of 40 | 1.00                | blurred 40        |
| clean, with a white rail beside the belt       | 40 of 40 | –                   | too much glare 40 |
| compressed at 1920 px, then reduced            | 0 of 40  | –                   | –                 |
| compressed at 960 px, then enlarged            | 0 of 40  | –                   | –                 |
| noise, then smeared as a phone's cleaning does | 0 of 40  | –                   | –                 |
| without our belt: clean                        | 0 of 40  | –                   | –                 |
| without our belt: defocus-severe               | 39 of 40 | 1.00                | blurred 39        |
| without our belt: dim-severe                   | 20 of 40 | 1.00                | too dark 20       |
| without our belt: glare-severe                 | 34 of 40 | 1.00                | too much glare 34 |
| without our belt: jpeg-severe                  | 0 of 40  | –                   | –                 |
| without our belt: motion-severe                | 34 of 40 | 1.00                | blurred 34        |
| without our belt: noise-severe                 | 28 of 40 | 1.00                | too noisy 28      |
| without our belt: shake-severe                 | 31 of 40 | 1.00                | moving 31         |

- **Blur and a lamp are held when they are made in another way too:** in another direction, in another shape, and with a lamp that wanders.
- **Noise is known only as our kit makes it.** Once a phone's cleaning has smeared it, none is held. Nobody knows yet about a camera's.
- **Compression:** the two measures of the first round failed when the picture changed its size afterwards, and were dropped.
- **Dark is judged by the picture's mean.** Bright photographs of capsules and boards without our grey belt stay above the limit under severe dim light, so half of those pictures pass.
- **No clean picture is held for want of our belt.** With the first round's measure every clean candle picture was.

## The shift between two frames

| At 8 frames a second, clean | Shifts | Moved, median px | Not known | Wrong by over 8 px though sure |
| --------------------------- | ------ | ---------------- | --------- | ------------------------------ |
| candle                      | 2654   | 79.3             | 0.11      | 0.0000                         |
| capsules                    | 3128   | 74.4             | 0.10      | 0.0018                         |
| cashew                      | 2562   | 80.6             | 0.10      | 0.0000                         |
| pcb1                        | 2830   | 77.2             | 0.10      | 0.0000                         |

The true shift is known here. A shift that fits another place as well is "not known" and counts for nothing.

## How a useless gate is seen

- **Always shut:** fails all 18 floors. **Always open:** fails all seven ceilings.
- **Without any one of its five measures** the severe kinds of that measure go through.
- `npm test` holds these three on every run, from the letters that calibration's frames left (`data/quality-calibration.json`), without a picture.
- **The gates that are not met stand in a list by name** (`evals/src/quality/not-met.json`), and the list's hash in the plan. `npm run evals` prints them as not met on every run. Any other that is missed is red.

## What it costs

Milliseconds a frame of 1280 × 720 in Chrome on each of eight GitHub runners, 200 frames, with the memory of a second in it. "4×" is S1's throttle: a slowed runner, and no phone.

| Runner | Processor                       | Gate, p50 / p95 | Gate at 4×, p50 / p95 | Reading the pixels at 4×, p50 / p95 |
| ------ | ------------------------------- | --------------- | --------------------- | ----------------------------------- |
| a      | AMD EPYC 9V45 96-Core Processor | 2.2 / 2.6       | 8.3 / 10.2            | 8.1 / 9.1                           |
| b      | INTEL(R) XEON(R) PLATINUM 8573C | 4.4 / 6.1       | 16.2 / 26.6           | 17.5 / 21.6                         |
| c      | AMD EPYC 9V74 80-Core Processor | 3.1 / 3.6       | 13.4 / 23.1           | 12.3 / 15.8                         |
| d      | AMD EPYC 9V45 96-Core Processor | 2.1 / 2.5       | 8.3 / 10.8            | 8.4 / 9.9                           |
| e      | AMD EPYC 9V74 80-Core Processor | 2.9 / 3.4       | 11.5 / 13.3           | 10.7 / 11.7                         |
| f      | AMD EPYC 9V45 96-Core Processor | 2.2 / 2.7       | 8.5 / 10.0            | 8.5 / 9.3                           |
| g      | AMD EPYC 9V45 96-Core Processor | 2.2 / 2.8       | 8.8 / 10.6            | 9.0 / 10.2                          |
| h      | AMD EPYC 7763 64-Core Processor | 3.7 / 4.6       | 15.5 / 20.1           | 15.9 / 19.2                         |

**This is more than the plan first allowed,** which was 2 ms on a laptop and 4 on a phone for three measures on 160 × 120 cells. At the 95th percentile the gate takes 3 to 6 ms without a throttle and 10 to 27 at 4×. Reading the frame's pixels takes another 2 to 5 and 9 to 22; it may hold some of the drawing of the made picture. That reading serves the gate alone: S1's locator reads a smaller picture of its own, and its figure holds that. The plan's table now has a row for each, at the worst runner's figure: 6 and 27 ms for the gate, 5 and 22 for the reading. With them its columns add up to 79 of 120 and 185 of 220 ms, and the worker's own rows to 72 and 171 ms a frame: about 14 and 6 frames a second, where the plan asks for 15 and 8. Nothing was cut.

## What later entries must know

- **Entries 11 to 13.** The gate sees the whole picture. **A shadow or a reflection on one part alone passes it,** and a part's own word is theirs to find. A held part gets the word that most of its whole frames had.
- **Entry 12.** Ask `gateOf(QUALITY_LIMITS)` for each worked frame, with `task.at`. `word` is null for a frame that may count as a view.
- **Entry 16.** The oracle here has the right boxes. With a locator the coverage can only fall, and shake and motion have no room for that.
- **Entry 17.** Make the gate inside the inspector that is made anew for each run: its memory of a second ends there. It reads a canvas's `getImageData` as it is. **Time it again together with the locator:** only that figure may lead to a cut. What goes first changes no number: read the frame's pixels once for the gate and the locator, and share the half-size picture, whose making costs the gate most. After that comes a thinner grid of blocks for grain and blur, or a gate that skips frames. Both change what the gate says, and so does leaving a measure out: **none of them is done to save time without the ceilings being read again.**
- **Entry 18.** The words are "too dark", "too much glare", "too noisy", "moving" and "blurred". Nothing says "too compressed" yet: say beside an uploaded film that a bad compression is not noticed.
- **Entry 19.** Ask for a view of the belt alone. A bright thing that stands still beside it is held as glare, and a picture that stands still gets no word on glare at all.
- **Entries 24 and 25.** Look first at noise that a phone has smeared, and at a dim room that the phone lifts: it arrives bright.

## What was not tried

- **A real camera, a phone, a film from one.** Every fault is made by this project.
- **Compression by a video codec,** and a camera that changes its exposure or its focus while it runs.
- **More than one fault at a time.**
- **Test.**

The tables come from `node evals/src/quality/main.ts tables`, and a test holds this page to them.
