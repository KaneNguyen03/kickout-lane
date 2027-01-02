# The verifier

Plan entry 13. The question: **what does a crop of a part say about the part, and has whoever says it learned the defect or the photograph?** Two mistakes matter: a ratio that has learned the photograph and not the defect, and one that claims more than it knows.

**For candles, cashews and boards the verifier is no neural network.** It is a map of five numbers of light and colour, and statistics of what these numbers are on good parts. For capsules it is the same kind of statistics on the features of a small network that was trained on other pictures, timm's `mobilenetv3_small_100.lamb_in1k` with the weights that S1 pinned. Nothing here is trained by gradient. It answers a crop with a **ratio** and the place that it takes for the defect, or with **"not a known part"**; entry 12's machine ([evidence.md](evidence.md)) makes the verdict of several such answers.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The answer

**Test took one claim away: that the verifier points at the defect of a cashew. Candles keep both of theirs, that it points at the defect and that it tells the defective part from its neighbours. Boards and capsules have none. No category may say PASS.**

**How to read it.** A photograph slides past on a moving _belt,_ clean or spoiled in one of eight ways. The _three levels_ are clean belts, the eight mild conditions and the eight moderate ones; "over the three levels" each of them weighs the same. In each defective picture the verifier names one point, the place least like a good part: the _peak._ It is a hit when it lies on the defect. Hits are counted "whatever the word" of the machine, and are no claim. "Light" is the map of light and colour, "the network" the small network. The machine **passes** a part, **fails** it or gives it no verdict, and its words are counted at three paces: a frame every 173 ms with one part looked at, every 223 ms with two, and 30 frames a second with two. The first two are what a phone is reckoned at. A claim needs a **gate,** fixed in entry 7 before any inspector existed and read on clean belts at 30 frames a second. Each asks that the low end of a 95% interval lies above a bar. The gate of the peak counts the pictures in which the point lies on the defect and the machine fails that part as well; its bar is 0.30. The gate within the photograph takes the share of the good parts beside it that the defective part is ranked above; its bar is 0.85. Cashews and boards lie alone in their photographs and have only the first. The boxes round the parts are the true ones, for no locator exists yet, and the belts are clean where nothing else is said.

**Test** was read once, on 2 January 2027, by run 53240257768 at `2d95719`, after the rule below was written and every file was frozen: 50 defective and 50 normal pictures a category, from which nothing was learned or chosen. On the belts they are 400 candles, 1,855 capsules, 100 cashews and 100 boards, of which 52, 51, 50 and 48 are defective: some pictures of candles and capsules hold more than one, and in two pictures of boards the manifest lays the defect on no part. **Calibration** is the pictures on which all of it was chosen; its counts stand in square brackets behind test's, and in full [further down](#on-calibration). After a difference, two numbers in square brackets are its 95% interval. No interval was drawn between the two sets, so nothing is said of a difference between them.

**Why no category may say PASS.** At most 0.10 of the defective parts that get a verdict may be passed. On clean belts at 30 frames a second 16 of 51 candles, 17 of 41 cashews, 16 of 23 capsules and 4 of 18 boards were.

- **Cashews: light runs, and no claim is left.** In moderately dim light 20 of the 22 defective cashews that got a verdict were passed, at 30 frames a second. On clean belts it was 17 of 41, and 15 of 39 at 173 ms. Of the good ones with a verdict 6 of 46 are failed on clean belts at 30 frames a second. The gate of the peak is missed with 21 of 50 pictures, 0.42 with a low end of 0.29, and 22 of 50 would have met it. Its one point lies on the defect in 31 of 50 pictures, whatever the word. Over clean, mild and moderate belts together no difference to the network was shown: the network's share of hits less light's is -0.045 [-0.133, +0.047].
- **Boards: light runs, and there is no claim.** In moderately dim light all 33 defective boards that got a verdict were passed, at 30 frames a second. On clean belts 16 of 100 boards get a verdict at all at 173 ms, and at 30 frames a second 14 of 48 defective ones are failed, and 4 of 21 good ones with a verdict. The gate of the peak is missed with 11 of 50 (0.22, low end 0.13), as it was on calibration. Its one point lies on the defect in 31 of 50 pictures, whatever the word. Over clean, mild and moderate belts together no difference to the network was shown: -0.028 [-0.154, +0.103].
- **Capsules: the network runs, and there is no claim.** Its one point lies on the defect in 4 of 50 pictures, whatever the word, and light's in 6. Both gates are missed: the peak's with 3 of 50 (0.06, low end 0.02), and the one within the photograph with 0.72 (low end 0.63) in 44 pictures. At 173 ms on clean belts none of 51 defective capsules gets a verdict, and 5 good ones are failed. At 30 frames a second 16 of the 23 defective ones with a verdict are passed and 38 of 882 good ones are failed, and under moderate noise all 958 good ones with a verdict are failed. **One sentence may be said of this network by the rule:** over clean, mild and moderate belts together it ranks the defective part higher among its neighbours than light does, 0.663 against 0.581, +0.081 [+0.015, +0.148]. A part stands there with its highest look, and at the gate with the mean of its looks ([limits](#limits-of-the-count)). Two may not: that it points at more defects than light (-0.053 [-0.141, +0.022]), and that it knows more than light and colour. To rank higher than light is not to find the defective capsule; that is the gate within the photograph, and it is missed.
- **Candles: light runs, and both claims stand.** In moderately dim light 21 of the 24 defective candles that got a verdict were passed, at 30 frames a second. On clean belts it was 16 of 51, and 9 of 33 at 173 ms. Of the good ones with a verdict 26 of 343 are failed on clean belts at 30 frames a second. **It points at the defect:** 26 of 50 at the gate, 0.52 with a low end of 0.39. **It tells the defective part from its neighbours:** 0.92 with a low end of 0.86, in 50 pictures. Its one point lies on the defect in 31 of 50 pictures, whatever the word. On clean belts the network's does in 38, and the interval of that difference lies above nought (+0.140 [+0.020, +0.280]), but the rule, which was written before test was read, decides over clean, mild and moderate belts together, and there no difference was shown (+0.087 [-0.013, +0.197]).

Candles, cashews and boards are counted apart, each on 50 pictures of its own, and happen to have the same 31. A point thrown at random would hit 1.4 candles, 1.5 capsules, 5.8 cashews and 3.0 boards of 50.

**The AUROC of whole pictures, the number by which papers compare on VisA, is no proof that a defect was found.** Each picture stands there by its highest part. The background's figure beside it reads the cloth and the part's own colour, outside the defect's box ([data.md](data.md), "The background"). On test the AUROC is 0.77 for candles, 0.62 for capsules and 0.70 for cashews, under the background's own 0.86, 0.79 and 0.83, and for boards 0.74, above the background's 0.72. On calibration candles stood above it, 0.85 and 0.71, and the three others under it, 0.53 and 0.83, 0.78 and 0.85, 0.76 and 0.86. No gate rests on it.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

### What calibration had said, held against test

A _look_ is one crop of a part in one frame. It gives a number, above nought for defective and below it for good, and claims at most 1.5 either way, which stands for being right in 0.82. The machine adds the numbers up, and the _sum_ has the right sign when it says what the part is.

1. **More looks do not make the word surer: borne out on clean belts.** For candles, cashews and boards as many sums have the right sign after six looks as after two, give or take one: 322 and 321 of 348 good candles and 36 and 36 of 52 defective ones; 42 and 42 of 50 good cashews and 25 and 25 of 49 defective ones; 41 and 40 of 50 good boards and 21 and 21 of 46 defective ones. Of the capsules it is 1,521 and 1,543 of 1,719 good ones and 20 and 19 of 50 defective ones. Under the moderate conditions, where a part stands up to eight times, it is 326 and 338 of 400 good cashews.
2. **No category may say PASS: borne out.** The bar of 0.10 is held against 51 counts: the three paces, each on clean belts and under the 16 conditions. A count in which no defective part gets a verdict says nothing. That leaves 47 for candles, 20 for capsules, 51 for cashews and 51 for boards [47, 29, 51 and 51], and over the bar are 41, 15, 49 and 28 of them [41, 14, 49 and 16]. The worst share is 21 of 24 candles, 2 of 2 capsules, 11 of 12 cashews and 33 of 33 boards [19 of 31, 16 of 25, 5 of 5 and 21 of 21]; of equal shares the one with the most parts stands here.
3. **At 173 ms the word FAIL falls on good capsules alone: borne out on clean belts,** on 5 good ones and no defective one [24 and none].
4. **The quality gate lets mildly and moderately dim frames through, and the words change: borne out.** The gate stops severe dim light: with an eye behind it that is always right 0.04 of test's pictures are covered there, and all of them in mildly and moderately dim light ([quality.md](quality.md)). At 30 frames a second 28 of 48 defective candles with a verdict are passed in mildly dim light [27 of 54], and all 33 boards in moderately dim light [21]. Without a verdict are, on clean belts, in mildly and in moderately dim light, 6, 5 and 198 of 400 candles, 950, 1,778 and 1,788 of 1,855 capsules, 13, 10 and 47 of 100 cashews, and 61, 38 and 16 of 100 boards. So in dim light more capsules are without a verdict than on clean belts, and fewer boards. Under moderate compression 253 of 295 good candles with a verdict are failed [206 of 269], and under moderate noise 958 of 958 good capsules [591 of 601].
5. **How often a look is right that claims 1.5: borne out on clean belts for candles, cashews and capsules, not for boards.** At least 0.82 was asked for; calibration had it for candles and cashews and not for capsules and boards. The share weighs the defective and the good side alike, and every picture within a side, so it is no plain count, and where few looks claim 1.5 the two lie far apart. On clean belts it is 0.97 for candles, where 516 of 551 looks are right [0.97], 0.85 for cashews, 160 of 182 [0.90], and 0.48 for capsules, 1 of 13 [0.00, 0 of 159]. For boards it is 0.94, 33 of 35 [0.64, 66 of 107]. It gives them no claim. **Under the 16 conditions it is not borne out for cashews:** calibration had none below 0.82, and test has four, mildly dim light, moderate motion, moderate defocus and moderate glare (0.80, 0.81, 0.80 and 0.815). Below it are also candles under moderate compression, 0.74, 295 of 602 [0.80, 365 of 615], boards in mild glare, 0.81, 9 of 11, and capsules in 11 of the 12 conditions in which any look claims 1.5 [in all 16].
6. **"Not a known part" costs broken cashews: borne out.** On clean belts 42 of 465 looks at defective ones are thrown out [27 of 450], and 8 of 471 at good ones [1 of 445]. It costs boards some too: 7 of 351 looks at defective ones [0 of 345], and 0 of 377 at good ones.
7. **No comparison without a defect is over 0.6: borne out.** It is 0.48 for candles and 0.57 for capsules, 0.52 and 0.44 for cashews and 0.49 for boards. 0.5 would be no difference at all, and the interval of the capsules lies above it, 0.57 [0.51, 0.62]. So what calibration let this page say, that none of these comparisons shows that the score knows the session, does not hold for capsules on test.
8. **Smaller parts cost light at most two hits of 50, down to 80 px: borne out.** From their own size down to 80 px it hits 31, 31, 32 and 29 candles, 31, 33, 35 and 33 cashews and 31, 34, 35 and 33 boards.

**Test has no row for these, and they stay statements about calibration:** what a turned part does, and which way a board is taken to lie; what bare belt, bare cloth, fingers and another category's part are called, and capsules on a ground of one colour; what the hole in a picture does by itself, and the defect painted over; where the points lie on VisA's masks; how much of the ratio's spread lies between parts, how many parts are called good in every look, and whether the places of three looks agree; how often the machine is right by the number of looks that it came to ask for.

**What had been expected.** Capsules would miss the gate within the photograph: they do, with 0.72. Cashews and boards would miss the bar for PASS: they do, and so do the two others. Test "may well come out lower" than calibration, this page said before. The counts beside each other: the one point, whatever the word, on 31 candles, 4 capsules, 31 cashews and 31 boards [38, 5, 35 and 35]; the gate of the peak with 26, 3, 21 and 11 of 50 [31, 2, 22 and 12]; the gate within the photograph with 0.92 and 0.72 for candles and capsules [0.92 and 0.73]. The network that test read is the frozen one, and whatever the word it hits 38, 4, 32 and 34 on clean belts. The same setting hits 36, 6, 31 and 33 of calibration's pictures, each read with its own fold left out.

### Test beside calibration

| Clean belts, right boxes                                      | set         | candle                         | capsules                          | cashew                            | pcb1                              |
| ------------------------------------------------------------- | ----------- | ------------------------------ | --------------------------------- | --------------------------------- | --------------------------------- |
| gate of the peak, with the machine's word: low end above 0.30 | test        | 0.52 (low end 0.39) of 50, met | 0.06 (low end 0.02) of 50, missed | 0.42 (low end 0.29) of 50, missed | 0.22 (low end 0.13) of 50, missed |
| gate of the peak, with the machine's word: low end above 0.30 | calibration | 0.62 (low end 0.48) of 50, met | 0.04 (low end 0.01) of 50, missed | 0.44 (low end 0.31) of 50, met    | 0.24 (low end 0.14) of 50, missed |
| gate within the photograph: low end above 0.85                | test        | 0.92 (low end 0.86) of 50, met | 0.72 (low end 0.63) of 44, missed | –                                 | –                                 |
| gate within the photograph: low end above 0.85                | calibration | 0.92 (low end 0.87) of 50, met | 0.73 (low end 0.66) of 41, missed | –                                 | –                                 |
| its one point lies on the defect, whatever the word, of 50    | test        | 31                             | 4                                 | 31                                | 31                                |
| its one point lies on the defect, whatever the word, of 50    | calibration | 38                             | 5                                 | 35                                | 35                                |
| the same with the part at 160 px                              | test        | 31                             | 5                                 | 33                                | 34                                |
| the same with the part at 160 px                              | calibration | 39                             | 5                                 | 34                                | 35                                |
| the same with the part at 115 px                              | test        | 32                             | 7                                 | 35                                | 35                                |
| the same with the part at 115 px                              | calibration | 39                             | 5                                 | 33                                | 36                                |
| the same with the part at 80 px                               | test        | 29                             | 6                                 | 33                                | 33                                |
| the same with the part at 80 px                               | calibration | 39                             | 6                                 | 33                                | 34                                |
| a look that claims 1.5 is right, both sides weighed alike     | test        | 0.97                           | 0.48                              | 0.85                              | 0.94                              |
| a look that claims 1.5 is right, both sides weighed alike     | calibration | 0.97                           | 0.00                              | 0.90                              | 0.64                              |
| under the bar for PASS in all of 51 counts                    | test        | no                             | no                                | no                                | no                                |
| under the bar for PASS in all of 51 counts                    | calibration | no                             | no                                | no                                | no                                |

| Pointing alone, 173 ms: the backbone / light                         | set         | candle                  | capsules                | cashew                  | pcb1                    |
| -------------------------------------------------------------------- | ----------- | ----------------------- | ----------------------- | ----------------------- | ----------------------- |
| hits of 50, clean                                                    | test        | 38.0 / 31.0             | 4.0 / 6.0               | 32.0 / 31.0             | 34.0 / 31.0             |
| hits of 50, clean                                                    | calibration | 36.0 / 38.0             | 5.0 / 4.0               | 28.0 / 35.0             | 32.0 / 35.0             |
| hits, the backbone's share less light's [95%], clean                 | test        | +0.140 [+0.020, +0.280] | -0.040 [-0.140, +0.060] | +0.020 [-0.080, +0.120] | +0.060 [-0.080, +0.220] |
| hits, the backbone's share less light's [95%], clean                 | calibration | -0.040 [-0.180, +0.100] | +0.020 [-0.040, +0.080] | -0.140 [-0.280, 0.000]  | -0.060 [-0.220, +0.100] |
| within the photograph, clean                                         | test        | 0.960 / 0.908           | 0.702 / 0.580           | –                       | –                       |
| within the photograph, clean                                         | calibration | 0.947 / 0.908           | 0.714 / 0.574           | –                       | –                       |
| within the photograph, the difference [95%], clean                   | test        | +0.052 [-0.002, +0.117] | +0.122 [+0.048, +0.200] | –                       | –                       |
| within the photograph, the difference [95%], clean                   | calibration | +0.038 [-0.010, +0.092] | +0.140 [+0.070, +0.217] | –                       | –                       |
| hits of 50, over the three levels                                    | test        | 34.3 / 29.9             | 4.0 / 6.6               | 29.4 / 31.6             | 28.2 / 29.6             |
| hits of 50, over the three levels                                    | calibration | 32.9 / 36.6             | 4.0 / 4.0               | 28.4 / 34.0             | 29.4 / 32.4             |
| hits, the backbone's share less light's [95%], over the three levels | test        | +0.087 [-0.013, +0.197] | -0.053 [-0.141, +0.022] | -0.045 [-0.133, +0.047] | -0.028 [-0.154, +0.103] |
| hits, the backbone's share less light's [95%], over the three levels | calibration | -0.074 [-0.192, +0.041] | 0.000 [-0.058, +0.055]  | -0.111 [-0.224, +0.007] | -0.061 [-0.205, +0.092] |
| within the photograph, over the three levels                         | test        | 0.915 / 0.880           | 0.663 / 0.581           | –                       | –                       |
| within the photograph, over the three levels                         | calibration | 0.914 / 0.887           | 0.690 / 0.585           | –                       | –                       |
| within the photograph, the difference [95%], over the three levels   | test        | +0.035 [-0.010, +0.087] | +0.081 [+0.015, +0.148] | –                       | –                       |
| within the photograph, the difference [95%], over the three levels   | calibration | +0.028 [-0.015, +0.073] | +0.105 [+0.043, +0.175] | –                       | –                       |

In both tables calibration's network is the folds' mixture, and test's is the frozen one. Every other table of the look stands in the same form in [verifier-test.md](verifier-test.md), among them the machine's words under each of the 16 conditions.

### Limits of the count

Found by [the review of this entry](https://github.com/KaneNguyen03/kickout-lane/pull/13#pullrequestreview-6588915889) after test had been read. None of them changes a figure that was printed.

- **What a part's score is.** In "ranks the defective part higher among its neighbours than light does" each part stands with its highest look, and at the gate within the photograph with the mean of its looks. The rule says "the figure within the photograph" and does not say which. On calibration the review counted both, and both give the sentence. On test nothing was counted by the mean: by point 12 of [the third change](#the-third-change) what was printed stands.
- **The group "by the defect's least side" takes one defect of several,** the first whose middle lies in the part. Of calibration's 201 defective parts 34 have more than one, and 6 of them stand in a group below that of their widest defect.
- **"Over 0.6" looks to one side only.** A comparison without a defect of 0.35 would say as much about the session as one of 0.65. None of test's five is under 0.4: the lowest is 0.44, the cashews of the rare session against the others.
- **Not among the 110 frozen files** are `.github/workflows/sequences.yml`, which says what set is read and whose scores are counted, the three `pyproject.toml`, the `package.json` of the root and of `evals/`, and the runner's image and processor, which are GitHub's. The report names the set and the run, and the packages' locks are frozen.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## On calibration

1 January 2027, before test was read: calibration alone, 50 defective and 50 normal pictures a category. The network's setting, its answers to the three questions, light's answer to the first of them, the ratio and the limit come from folds: each picture is read by what the four others gave, with statistics that have not seen its own. **Two choices do not come from folds: light's form, and which of the two runs.** They were made on all 50 defective pictures, the ones that are then read. Chosen by folds among the same ten steps in their order, light's form is the same in every fold for the three categories where light runs (39, 35 and 34 hits of candles, cashews and boards from clean frames), and for capsules it gives 2 hits in place of 4. The rule was changed three times after calibration had been seen, so test may well come out lower; what came out stands [above](#the-answer). Hits, gates and words are of right boxes on clean belts where nothing else is said.

**1. More looks do not make the word surer.** From 0.95 to 1.00 of the ratio's spread lies between parts and not between looks at one part, so what is wrong at the first look is wrong at the sixth. Of the parts with at least six looks, followed when nothing stops, as many sums have the right sign after six looks as after two, give or take one: 315 and 315 of 344 good candles and 37 and 36 of 56 defective ones; 47 and 47 of 50 good cashews and 30 and 29 of 50 defective ones; 32 and 32 of 42 good boards and 25 and 25 of 43 defective ones (15 boards have only five looks). Of the capsules it is 1,428 and 1,445 of 1,724 good ones and 16 and 15 of 46 defective ones. Of the defective parts 19 of 56 candles, 26 of 46 capsules, 16 of 50 cashews and 17 of 49 boards are called good in every look at 173 ms. The machine adds the looks up as if they were independent. **Its own count looks worse than that,** 243 of 264 candles right after at most four looks and 11 of 21 after five or more, and that is the stopping and not the looking: a part gets no more crops once it has a verdict, so one with five looks is one that four had left open.

**2. What runs, and what it is worth:**

- **Candles: light.** Its one point lies on the defect in 38 of 50 pictures, whatever the word, and the network's as the rule chose it in 36. In the count light points at more and the network ranks the defective part higher within the photograph (0.947 against 0.908); neither difference is clear of nought. Both gates of entry 7 are met. But of 36 defective candles that got a verdict at 173 ms, 11 were passed, and of 8 with a defect of at most a tenth of the part whose sum reached a side, 5 were called good.
- **Cashews: light.** Its one point lies on the defect in 35 of 50, whatever the word, the network's as chosen in 28. The gate of the peak is met by the least count that meets it, 22 of 50, and test misses it. Of 38 defective cashews with a verdict 11 were passed.
- **Boards: light.** Its one point lies on the defect in 35 of 50, whatever the word, the network's as chosen in 32, **and the gate of the peak is missed,** so nothing is claimed of it: the gate asks for the word FAIL too, and the machine fails only 17 of 49 defective boards at 30 frames a second. At 173 ms 24 of 100 boards get a verdict at all. A look at a defective board, taken once as it is and once without the defect's cells, is right in 0.64 where it claims 1.5, and 0.82 was asked for.
- **Capsules: the network, and it is of no use.** Its one point lies on the defect in 5 of 50, whatever the word, light's in 4. Both gates are missed, so neither claim is open. At 173 ms it fails 24 good capsules and no defective one, and of its 159 looks in the defective pictures that claim 1.5 on clean belts none is right.

**3. No category may say PASS.** The worst of the 51 counts of defective parts passed is 0.61 or more in every category. Over the bar of 0.10 are 41 counts for candles, 14 for capsules, 49 for cashews and 16 for boards. **The word FAIL has no bar,** and for capsules it falls on good parts alone at 173 ms.

**4. The quality gate lets mild and moderate poor light through, and the words change.** In dim light more defective candles, cashews and boards are passed: at 30 frames a second 27 of 54 candles with a verdict under mild and all 21 boards under moderate dim light. Under moderate compression 206 of 269 good candles with a verdict are failed, and under moderate noise 591 of 601 good capsules. The quality gate lets those frames through.

**5. A cashew has to lie the way the photographs show it.** Turned by 90 or 180 degrees cashews fall from 35 hits to 3, and every good one is called bad. It was the crop that was turned, and the lamp with it. So candles, which are round in their boxes, fall from 38 to 29 perhaps by the side that the light comes from and not by how they lie. Turned capsules are nearly all called bad, 1,622 and 1,418 of 1,728 good ones where 284 are upright, and with them the cloth round them was turned too. What a part does that turns under a lamp that stays was not seen. Boards are brought pins down by what the crop shows, which went wrong in 49 of the 704 looks in moderately dim light and in none of the 11,248 others.

**6. "Not a known part" holds for cashews and boards, and not for capsules.** Another category's part is always thrown out. But a capsules' crop of bare belt or bare cloth is not, in 4,788 of 4,789 tries, nor is a candle's of bare belt in any of 600. And it costs some broken cashews: 27 of 450 looks at defective ones are thrown out on clean belts, and 1 of 445 at good ones.

| On calibration, clean belts                                         | candle                    | capsules                  | cashew                    | pcb1                      |
| ------------------------------------------------------------------- | ------------------------- | ------------------------- | ------------------------- | ------------------------- |
| what runs                                                           | light                     | the backbone              | light                     | light                     |
| its one point lies on the defect, whatever the word, of 50 pictures | 38                        | 5                         | 35                        | 35                        |
| the other's does, of 50                                             | the backbone 36           | light 4                   | the backbone 28           | the backbone 32           |
| gate of the peak, with the machine's word: low end above 0.30       | 0.62 (low end 0.48) of 50 | 0.04 (low end 0.01) of 50 | 0.44 (low end 0.31) of 50 | 0.24 (low end 0.14) of 50 |
| gate within the photograph: low end above 0.85                      | 0.92 (low end 0.87) of 50 | 0.73 (low end 0.66) of 41 | –                         | –                         |
| a look that claims 1.5 is right, both sides weighed alike           | 0.97                      | 0.00                      | 0.90                      | 0.64                      |
| may say PASS                                                        | no                        | no                        | no                        | no                        |

The point is counted at 173 ms on every look, whatever the word; the gates at 30 frames a second with two crops, with the machine's word and the part's mean ratio. "The other" is read on the same pictures; the paired differences of these clean hits, and of the clean figure within the photograph, stand with their intervals in "The first question again" below. The gate within the photograph asks for 44 pictures of capsules, and calibration has 41: in 4 the manifest lays the defect on no part, and in 5 the defective capsule touches another.

**What was expected** and written down before, held against calibration. Capsules miss 0.85: they do. Cashews and boards miss the bar for PASS: they do, and so do the two others. The plainest statistics win for capsules: no, the largest did. "The limit of 'not a known part' throws out more of calibration's cashews than of the fit's": of all of them yes, 28 of 895 looks against 0.005 of the fit's; of the good ones alone no, 1 of 445. By then the statistics of cashews had learned from calibration's own normal pictures, which the expectation did not know.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

### By part

These are parts that were looked at: each number whose looks were all at one and the same part. Of the 1,837 capsules on the belts at 173 ms 1,497 are held for "not enough looks", so most of them stand in no row. A part is defective when the manifest says so. Its sum "reached a side" when it lay beyond 2.94 at the last look. The word needs more than the sum: FAIL three places that agree, PASS four looks that say good. Mild and moderate pool eight conditions each, so a part stands there up to eight times.

| Parts at 173 ms    | Looked at, each at one part | Sum reached a side | Was what it said | Of those called bad | Of those called good |
| ------------------ | --------------------------- | ------------------ | ---------------- | ------------------- | -------------------- |
| candle, clean      | 341                         | 285                | 254 of 285       | 25 of 45            | 229 of 240           |
| candle, mild       | 2326                        | 1709               | 1552 of 1709     | 161 of 242          | 1391 of 1467         |
| candle, moderate   | 1628                        | 978                | 819 of 978       | 111 of 231          | 708 of 747           |
| capsules, clean    | 419                         | 104                | 80 of 104        | 0 of 24             | 80 of 80             |
| capsules, mild     | 3212                        | 634                | 482 of 634       | 1 of 153            | 481 of 481           |
| capsules, moderate | 2591                        | 323                | 203 of 323       | 4 of 124            | 199 of 199           |
| cashew, clean      | 100                         | 81                 | 67 of 81         | 27 of 30            | 40 of 51             |
| cashew, mild       | 800                         | 659                | 526 of 659       | 188 of 208          | 338 of 451           |
| cashew, moderate   | 758                         | 457                | 361 of 457       | 138 of 153          | 223 of 304           |
| pcb1, clean        | 100                         | 25                 | 18 of 25         | 13 of 20            | 5 of 5               |
| pcb1, mild         | 800                         | 197                | 141 of 197       | 90 of 139           | 51 of 58             |
| pcb1, moderate     | 759                         | 141                | 96 of 141        | 65 of 105           | 31 of 36             |

| Was what its sum said, of the parts that reached a side | 173 ms, one crop | 223 ms, two crops | 30 a second, two crops |
| ------------------------------------------------------- | ---------------- | ----------------- | ---------------------- |
| candle, clean                                           | 254 of 285       | 322 of 357        | 345 of 391             |
| candle, mild                                            | 1552 of 1709     | 1912 of 2100      | 2786 of 3105           |
| candle, moderate                                        | 819 of 978       | 1037 of 1238      | 1466 of 1867           |
| capsules, clean                                         | 80 of 104        | 104 of 128        | 1001 of 1174           |
| capsules, mild                                          | 482 of 634       | 597 of 765        | 6560 of 7863           |
| capsules, moderate                                      | 203 of 323       | 226 of 373        | 3212 of 4625           |
| cashew, clean                                           | 67 of 81         | 49 of 59          | 71 of 87               |
| cashew, mild                                            | 526 of 659       | 413 of 511        | 554 of 698             |
| cashew, moderate                                        | 361 of 457       | 271 of 329        | 446 of 573             |
| pcb1, clean                                             | 18 of 25         | 13 of 19          | 34 of 44               |
| pcb1, mild                                              | 141 of 197       | 100 of 143        | 270 of 357             |
| pcb1, moderate                                          | 96 of 141        | 70 of 107         | 189 of 263             |

**The two sides have to be read apart.** Of the capsules 1,791 of 1,837 are good, so what is called good there mostly is, and of the 24 called bad none was defective. For candles the verifier adds something: of those called good 229 of 240 are, where 249 of the 285 that reached a side are good.

By the defect's size, and by the number of looks that the machine came to ask for, both at 173 ms:

| Defective parts whose sum reached a side, right, by the defect's least side as a share of the part's | to 0.05    | to 0.1    | to 0.2   | more       |
| ---------------------------------------------------------------------------------------------------- | ---------- | --------- | -------- | ---------- |
| candle, clean                                                                                        | 2 of 4     | 1 of 4    | 6 of 12  | 16 of 16   |
| candle, mild                                                                                         | 9 of 28    | 3 of 24   | 44 of 80 | 105 of 105 |
| candle, moderate                                                                                     | 8 of 19    | 2 of 11   | 28 of 45 | 73 of 75   |
| capsules, clean                                                                                      | –          | –         | –        | –          |
| capsules, mild                                                                                       | –          | 1 of 1    | –        | –          |
| capsules, moderate                                                                                   | –          | 1 of 1    | –        | 3 of 3     |
| cashew, clean                                                                                        | 15 of 17   | 8 of 13   | 3 of 6   | 1 of 2     |
| cashew, mild                                                                                         | 108 of 124 | 51 of 101 | 25 of 55 | 4 of 21    |
| cashew, moderate                                                                                     | 79 of 90   | 37 of 74  | 21 of 40 | 1 of 15    |
| pcb1, clean                                                                                          | 2 of 2     | 8 of 8    | 1 of 1   | 2 of 2     |
| pcb1, mild                                                                                           | 15 of 16   | 55 of 58  | 8 of 10  | 12 of 13   |
| pcb1, moderate                                                                                       | 10 of 10   | 41 of 43  | 6 of 8   | 8 of 9     |

| Parts whose sum reached a side, right, by the number of looks | 2        | 3          | 4            | 5          | 6        | 7 or more  |
| ------------------------------------------------------------- | -------- | ---------- | ------------ | ---------- | -------- | ---------- |
| candle, clean                                                 | 2 of 2   | 43 of 54   | 198 of 208   | 6 of 12    | 1 of 3   | 4 of 6     |
| candle, mild                                                  | 43 of 45 | 270 of 327 | 1109 of 1173 | 72 of 89   | 25 of 30 | 33 of 45   |
| candle, moderate                                              | 23 of 25 | 166 of 214 | 586 of 632   | 25 of 43   | 4 of 14  | 15 of 50   |
| capsules, clean                                               | –        | 0 of 15    | 26 of 31     | 11 of 12   | 9 of 9   | 34 of 37   |
| capsules, mild                                                | –        | 2 of 84    | 168 of 200   | 83 of 95   | 59 of 67 | 170 of 188 |
| capsules, moderate                                            | –        | 1 of 53    | 78 of 109    | 38 of 56   | 23 of 28 | 63 of 77   |
| cashew, clean                                                 | –        | 18 of 19   | 20 of 26     | 12 of 15   | 8 of 11  | 9 of 10    |
| cashew, mild                                                  | –        | 131 of 138 | 186 of 242   | 100 of 129 | 63 of 89 | 46 of 61   |
| cashew, moderate                                              | 3 of 3   | 101 of 111 | 141 of 191   | 58 of 74   | 29 of 39 | 29 of 39   |
| pcb1, clean                                                   | –        | 9 of 15    | 8 of 9       | 1 of 1     | –        | –          |
| pcb1, mild                                                    | 1 of 1   | 65 of 103  | 66 of 81     | 9 of 12    | –        | –          |
| pcb1, moderate                                                | 6 of 8   | 46 of 75   | 37 of 44     | 7 of 14    | –        | –          |

**The second of these tables sets easy parts beside hard ones,** since the machine stops at a verdict. All 24 wrong capsules are good ones called bad, and 15 of them stand at three looks, where PASS is not yet possible. What further looks do to a part shows only where nothing stops. Here are the same parts each time, all that have at least six looks at 173 ms, and how many of their sums lie on the right side of nought. These looks follow each other frame by frame as the phone works them, closer together than the machine's own views, and a look that is called strange gives the sum nothing:

| Sums with the right sign when nothing stops, of the same parts | Parts | after 2 looks | after 3 looks | after 4 looks | after 5 looks | after 6 looks |
| -------------------------------------------------------------- | ----- | ------------- | ------------- | ------------- | ------------- | ------------- |
| candle, clean, good                                            | 344   | 315           | 317           | 317           | 315           | 315           |
| candle, clean, defective                                       | 56    | 37            | 36            | 36            | 36            | 36            |
| candle, mild, good                                             | 2752  | 2561          | 2575          | 2570          | 2572          | 2575          |
| candle, mild, defective                                        | 448   | 278           | 277           | 277           | 277           | 277           |
| candle, moderate, good                                         | 2752  | 2201          | 2203          | 2209          | 2203          | 2207          |
| candle, moderate, defective                                    | 448   | 277           | 277           | 275           | 277           | 280           |
| capsules, clean, good                                          | 1724  | 1428          | 1436          | 1436          | 1440          | 1445          |
| capsules, clean, defective                                     | 46    | 16            | 16            | 16            | 15            | 15            |
| capsules, mild, good                                           | 13793 | 10674         | 10731         | 10762         | 10779         | 10790         |
| capsules, mild, defective                                      | 368   | 157           | 155           | 151           | 148           | 152           |
| capsules, moderate, good                                       | 13795 | 8890          | 8898          | 8914          | 8920          | 8928          |
| capsules, moderate, defective                                  | 368   | 172           | 168           | 166           | 168           | 171           |
| cashew, clean, good                                            | 50    | 47            | 47            | 47            | 47            | 47            |
| cashew, clean, defective                                       | 50    | 30            | 29            | 29            | 29            | 29            |
| cashew, mild, good                                             | 400   | 375           | 375           | 376           | 376           | 376           |
| cashew, mild, defective                                        | 400   | 221           | 220           | 221           | 220           | 219           |
| cashew, moderate, good                                         | 400   | 360           | 362           | 364           | 363           | 363           |
| cashew, moderate, defective                                    | 400   | 190           | 189           | 192           | 190           | 188           |
| pcb1, clean, good                                              | 42    | 32            | 32            | 32            | 32            | 32            |
| pcb1, clean, defective                                         | 43    | 25            | 25            | 25            | 25            | 25            |
| pcb1, mild, good                                               | 337   | 264           | 267           | 265           | 266           | 266           |
| pcb1, mild, defective                                          | 344   | 187           | 185           | 185           | 184           | 182           |
| pcb1, moderate, good                                           | 338   | 257           | 257           | 258           | 254           | 254           |
| pcb1, moderate, defective                                      | 342   | 181           | 182           | 182           | 178           | 177           |

### The machine's words

For each of the three sums: how many good parts are failed and how many defective ones passed, with how many got a verdict and how many there were.

| 173 ms, one crop: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | candle                       | capsules                    | cashew                    | pcb1                     |
| --------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------- | ------------------------- | ------------------------ |
| clean                                                                                                     | 20 / 226 / 344; 11 / 36 / 56 | 24 / 103 / 1791; 0 / 0 / 46 | 3 / 43 / 50; 11 / 38 / 50 | 7 / 12 / 51; 0 / 12 / 49 |
| defocus-mild                                                                                              | 4 / 81 / 344; 4 / 15 / 56    | 18 / 100 / 1791; 0 / 0 / 46 | 3 / 47 / 50; 13 / 36 / 50 | 6 / 12 / 51; 0 / 10 / 49 |
| defocus-moderate                                                                                          | 0 / 0 / 344; 0 / 0 / 56      | 1 / 10 / 1791; 0 / 0 / 46   | 2 / 46 / 50; 14 / 32 / 50 | 4 / 8 / 51; 0 / 4 / 49   |
| dim-mild                                                                                                  | 4 / 196 / 344; 11 / 29 / 56  | 7 / 48 / 1791; 0 / 0 / 46   | 1 / 48 / 50; 24 / 40 / 50 | 3 / 22 / 51; 7 / 11 / 49 |
| dim-moderate                                                                                              | 0 / 48 / 344; 3 / 8 / 56     | 1 / 12 / 1791; 0 / 0 / 46   | 0 / 23 / 50; 14 / 15 / 50 | 1 / 14 / 51; 5 / 5 / 49  |
| drops-mild                                                                                                | 18 / 224 / 344; 11 / 36 / 56 | 25 / 104 / 1791; 0 / 0 / 46 | 3 / 43 / 50; 11 / 38 / 50 | 7 / 12 / 51; 0 / 12 / 49 |
| drops-moderate                                                                                            | 17 / 219 / 344; 11 / 36 / 56 | 19 / 95 / 1791; 0 / 0 / 46  | 3 / 41 / 50; 11 / 37 / 50 | 7 / 12 / 51; 0 / 11 / 49 |
| glare-mild                                                                                                | 10 / 237 / 344; 15 / 37 / 56 | 18 / 110 / 1791; 0 / 0 / 46 | 2 / 49 / 50; 17 / 36 / 50 | 6 / 11 / 51; 0 / 9 / 49  |
| glare-moderate                                                                                            | 9 / 228 / 344; 15 / 34 / 56  | 13 / 77 / 1791; 0 / 1 / 46  | 2 / 45 / 50; 17 / 33 / 50 | 4 / 4 / 51; 0 / 4 / 49   |
| jpeg-mild                                                                                                 | 11 / 125 / 344; 5 / 25 / 56  | 22 / 52 / 1791; 0 / 0 / 46  | 3 / 41 / 50; 13 / 40 / 50 | 5 / 7 / 51; 0 / 13 / 49  |
| jpeg-moderate                                                                                             | 51 / 62 / 344; 0 / 22 / 56   | 23 / 26 / 1791; 0 / 1 / 46  | 2 / 11 / 50; 3 / 19 / 50  | 7 / 7 / 51; 0 / 11 / 49  |
| motion-mild                                                                                               | 3 / 38 / 344; 4 / 11 / 56    | 19 / 76 / 1791; 0 / 1 / 46  | 2 / 45 / 50; 14 / 36 / 50 | 7 / 11 / 51; 0 / 9 / 49  |
| motion-moderate                                                                                           | 0 / 0 / 344; 0 / 0 / 56      | 0 / 3 / 1791; 0 / 0 / 46    | 1 / 28 / 50; 10 / 25 / 50 | 1 / 2 / 51; 0 / 1 / 49   |
| noise-mild                                                                                                | 13 / 183 / 344; 8 / 31 / 56  | 27 / 46 / 1791; 0 / 0 / 46  | 3 / 42 / 50; 11 / 38 / 50 | 6 / 11 / 51; 0 / 12 / 49 |
| noise-moderate                                                                                            | 6 / 8 / 344; 0 / 15 / 56     | 36 / 36 / 1791; 0 / 1 / 46  | 2 / 19 / 50; 6 / 29 / 50  | 6 / 8 / 51; 0 / 11 / 49  |
| shake-mild                                                                                                | 16 / 222 / 344; 11 / 36 / 56 | 16 / 91 / 1791; 0 / 0 / 46  | 3 / 43 / 50; 10 / 37 / 50 | 6 / 10 / 51; 0 / 12 / 49 |
| shake-moderate                                                                                            | 11 / 149 / 344; 10 / 30 / 56 | 16 / 46 / 1791; 0 / 0 / 46  | 2 / 21 / 50; 5 / 22 / 50  | 3 / 8 / 51; 0 / 9 / 49   |

| 223 ms, two crops: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | candle                       | capsules                    | cashew                    | pcb1                    |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------- | ------------------------- | ----------------------- |
| clean                                                                                                      | 20 / 292 / 344; 14 / 44 / 56 | 24 / 123 / 1791; 0 / 1 / 46 | 1 / 31 / 50; 9 / 28 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| defocus-mild                                                                                               | 4 / 89 / 344; 5 / 20 / 56    | 21 / 129 / 1791; 0 / 1 / 46 | 3 / 38 / 50; 11 / 29 / 50 | 5 / 9 / 51; 0 / 8 / 49  |
| defocus-moderate                                                                                           | 0 / 0 / 344; 0 / 0 / 56      | 1 / 9 / 1791; 0 / 0 / 46    | 2 / 37 / 50; 8 / 24 / 50  | 3 / 5 / 51; 0 / 6 / 49  |
| dim-mild                                                                                                   | 3 / 229 / 344; 16 / 35 / 56  | 5 / 48 / 1791; 0 / 0 / 46   | 0 / 39 / 50; 18 / 31 / 50 | 2 / 9 / 51; 0 / 2 / 49  |
| dim-moderate                                                                                               | 0 / 61 / 344; 3 / 8 / 56     | 1 / 10 / 1791; 0 / 0 / 46   | 0 / 10 / 50; 5 / 5 / 50   | 0 / 4 / 51; 1 / 1 / 49  |
| drops-mild                                                                                                 | 19 / 284 / 344; 14 / 43 / 56 | 23 / 119 / 1791; 0 / 1 / 46 | 1 / 31 / 50; 9 / 30 / 50  | 6 / 9 / 51; 0 / 7 / 49  |
| drops-moderate                                                                                             | 18 / 263 / 344; 14 / 45 / 56 | 25 / 109 / 1791; 0 / 1 / 46 | 1 / 30 / 50; 7 / 28 / 50  | 4 / 6 / 51; 0 / 7 / 49  |
| glare-mild                                                                                                 | 11 / 296 / 344; 15 / 40 / 56 | 18 / 128 / 1791; 0 / 1 / 46 | 1 / 40 / 50; 13 / 28 / 50 | 5 / 8 / 51; 0 / 7 / 49  |
| glare-moderate                                                                                             | 9 / 279 / 344; 19 / 42 / 56  | 15 / 88 / 1791; 0 / 0 / 46  | 1 / 36 / 50; 13 / 26 / 50 | 3 / 3 / 51; 0 / 2 / 49  |
| jpeg-mild                                                                                                  | 17 / 167 / 344; 9 / 32 / 56  | 29 / 56 / 1791; 0 / 0 / 46  | 1 / 28 / 50; 10 / 32 / 50 | 5 / 6 / 51; 0 / 8 / 49  |
| jpeg-moderate                                                                                              | 55 / 57 / 344; 0 / 25 / 56   | 33 / 34 / 1791; 0 / 1 / 46  | 1 / 6 / 50; 1 / 12 / 50   | 5 / 5 / 51; 0 / 9 / 49  |
| motion-mild                                                                                                | 4 / 47 / 344; 2 / 11 / 56    | 23 / 107 / 1791; 0 / 0 / 46 | 2 / 37 / 50; 11 / 31 / 50 | 6 / 10 / 51; 0 / 7 / 49 |
| motion-moderate                                                                                            | 0 / 0 / 344; 0 / 0 / 56      | 1 / 5 / 1791; 0 / 0 / 46    | 1 / 25 / 50; 6 / 20 / 50  | 1 / 1 / 51; 0 / 1 / 49  |
| noise-mild                                                                                                 | 19 / 224 / 344; 10 / 37 / 56 | 31 / 46 / 1791; 0 / 2 / 46  | 1 / 31 / 50; 8 / 26 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| noise-moderate                                                                                             | 11 / 12 / 344; 0 / 20 / 56   | 35 / 35 / 1791; 0 / 2 / 46  | 1 / 10 / 50; 4 / 21 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| shake-mild                                                                                                 | 20 / 279 / 344; 12 / 44 / 56 | 18 / 105 / 1791; 0 / 2 / 46 | 1 / 30 / 50; 7 / 27 / 50  | 5 / 9 / 51; 0 / 9 / 49  |
| shake-moderate                                                                                             | 16 / 224 / 344; 10 / 38 / 56 | 16 / 53 / 1791; 0 / 0 / 46  | 1 / 9 / 50; 1 / 12 / 50   | 3 / 6 / 51; 0 / 8 / 49  |

| 30 a second, two crops: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | candle                       | capsules                        | cashew                    | pcb1                      |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------- | ------------------------- | ------------------------- |
| clean                                                                                                           | 27 / 336 / 344; 19 / 55 / 56 | 159 / 1147 / 1791; 14 / 24 / 46 | 3 / 47 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| defocus-mild                                                                                                    | 14 / 335 / 344; 20 / 53 / 56 | 111 / 1152 / 1791; 16 / 25 / 46 | 3 / 50 / 50; 15 / 40 / 50 | 7 / 27 / 51; 2 / 18 / 49  |
| defocus-moderate                                                                                                | 6 / 71 / 344; 4 / 11 / 56    | 24 / 234 / 1791; 1 / 3 / 46     | 2 / 49 / 50; 15 / 33 / 50 | 6 / 22 / 51; 2 / 13 / 49  |
| dim-mild                                                                                                        | 7 / 343 / 344; 27 / 54 / 56  | 74 / 661 / 1791; 9 / 15 / 46    | 1 / 48 / 50; 25 / 41 / 50 | 3 / 37 / 51; 13 / 20 / 49 |
| dim-moderate                                                                                                    | 0 / 219 / 344; 19 / 31 / 56  | 86 / 375 / 1791; 3 / 8 / 46     | 0 / 36 / 50; 22 / 24 / 50 | 1 / 35 / 51; 21 / 21 / 49 |
| drops-mild                                                                                                      | 27 / 337 / 344; 19 / 55 / 56 | 151 / 1108 / 1791; 13 / 24 / 46 | 3 / 46 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| drops-moderate                                                                                                  | 25 / 335 / 344; 19 / 55 / 56 | 141 / 1034 / 1791; 13 / 24 / 46 | 3 / 45 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| glare-mild                                                                                                      | 13 / 337 / 344; 21 / 53 / 56 | 112 / 1174 / 1791; 14 / 24 / 46 | 2 / 49 / 50; 18 / 38 / 50 | 7 / 28 / 51; 6 / 18 / 49  |
| glare-moderate                                                                                                  | 10 / 341 / 344; 25 / 54 / 56 | 96 / 1007 / 1791; 9 / 19 / 46   | 2 / 48 / 50; 20 / 38 / 50 | 4 / 6 / 51; 1 / 10 / 49   |
| jpeg-mild                                                                                                       | 26 / 331 / 344; 21 / 55 / 56 | 175 / 780 / 1791; 6 / 17 / 46   | 3 / 46 / 50; 14 / 41 / 50 | 7 / 12 / 51; 0 / 18 / 49  |
| jpeg-moderate                                                                                                   | 206 / 269 / 344; 3 / 46 / 56 | 241 / 363 / 1791; 0 / 9 / 46    | 3 / 15 / 50; 5 / 22 / 50  | 8 / 8 / 51; 0 / 18 / 49   |
| motion-mild                                                                                                     | 14 / 313 / 344; 18 / 48 / 56 | 105 / 970 / 1791; 14 / 22 / 46  | 2 / 49 / 50; 14 / 37 / 50 | 7 / 29 / 51; 3 / 20 / 49  |
| motion-moderate                                                                                                 | 5 / 36 / 344; 3 / 5 / 56     | 12 / 72 / 1791; 0 / 0 / 46      | 2 / 46 / 50; 15 / 34 / 50 | 3 / 9 / 51; 0 / 5 / 49    |
| noise-mild                                                                                                      | 27 / 335 / 344; 19 / 55 / 56 | 325 / 673 / 1791; 2 / 14 / 46   | 3 / 45 / 50; 12 / 39 / 50 | 7 / 22 / 51; 3 / 20 / 49  |
| noise-moderate                                                                                                  | 41 / 96 / 344; 3 / 38 / 56   | 591 / 601 / 1791; 0 / 17 / 46   | 3 / 43 / 50; 10 / 36 / 50 | 7 / 21 / 51; 3 / 19 / 49  |
| shake-mild                                                                                                      | 27 / 335 / 344; 19 / 55 / 56 | 159 / 1151 / 1791; 15 / 25 / 46 | 3 / 49 / 50; 13 / 40 / 50 | 8 / 23 / 51; 3 / 20 / 49  |
| shake-moderate                                                                                                  | 12 / 154 / 344; 5 / 24 / 56  | 113 / 750 / 1791; 10 / 17 / 46  | 2 / 34 / 50; 8 / 23 / 50  | 3 / 12 / 51; 2 / 12 / 49  |

| Bent boxes, clean: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | candle                        | capsules                       | cashew                    | pcb1                     |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------ | ------------------------- | ------------------------ |
| 173 ms, one crop                                                                                           | 29 / 90 / 344; 4 / 27 / 56    | 20 / 67 / 1791; 0 / 0 / 46     | 3 / 39 / 50; 8 / 33 / 50  | 4 / 6 / 51; 0 / 9 / 49   |
| 223 ms, two crops                                                                                          | 34 / 99 / 344; 3 / 32 / 56    | 22 / 60 / 1791; 0 / 1 / 46     | 1 / 27 / 50; 7 / 25 / 50  | 5 / 7 / 51; 0 / 7 / 49   |
| 30 a second, two crops                                                                                     | 120 / 294 / 344; 10 / 54 / 56 | 199 / 929 / 1791; 10 / 22 / 46 | 3 / 43 / 50; 12 / 41 / 50 | 8 / 19 / 51; 1 / 17 / 49 |

| The bar for PASS: at most 0.10 of 51 counts                  | candle                               | capsules                             | cashew                          | pcb1                           |
| ------------------------------------------------------------ | ------------------------------------ | ------------------------------------ | ------------------------------- | ------------------------------ |
| worst count: defective parts passed, of those with a verdict | 19 of 31 (0.61)                      | 16 of 25 (0.64)                      | 5 of 5 (1.00)                   | 5 of 5 (1.00)                  |
| its coverage: with a verdict, of all defective parts         | 31 of 56                             | 25 of 46                             | 5 of 50                         | 5 of 49                        |
| where                                                        | dim-moderate, 30 a second, two crops | defocus-mild, 30 a second, two crops | dim-moderate, 223 ms, two crops | dim-moderate, 173 ms, one crop |
| counts over the bar                                          | 41                                   | 14                                   | 49                              | 16                             |
| counts with no verdict on a defective part                   | 4                                    | 22                                   | 0                               | 0                              |

A count with no verdict on a defective part says nothing and is not under the bar by merit: for capsules there are 22 of them. Of equal counts the first stands here: under moderate dim light the boards are passed in 5 of 5, 1 of 1 and 21 of 21. **For the word FAIL there is no bar.** On clean belts it falls on 24, 24 and 159 good capsules at the three sums, and on 0, 1 and 10 defective ones.

### What a look is worth

| The ratio: slope × score + height | candle         | capsules       | cashew         | pcb1           |
| --------------------------------- | -------------- | -------------- | -------------- | -------------- |
| slope                             | 0.188          | 0.043          | 0.121          | 0.178          |
| height                            | -2.271         | -0.751         | -1.455         | -1.337         |
| slope in the five folds           | 0.179 to 0.193 | 0.031 to 0.215 | 0.110 to 0.141 | 0.130 to 0.327 |
| limit of the median cell          | 4.91           | 22.34          | 3.14           | 3.18           |

**The ratio is a straight line in the score,** so the highest score claims the most. Where a few good parts score higher than most defective ones, as some boards and capsules do, it claims most where it is wrong most.

**What is counted in the next table are looks in the 50 defective pictures alone.** For candles and capsules these are the defective parts against the good ones beside them. For cashews and boards each look at a defective part stands there twice, once with its highest cell and once with the defect's cells left out, and no good cashew or board is in it. So the four columns are not alike, and 0.64 says nothing of a sure word about a good board. At 173 ms:

| Looks that claim 1.5: right, both sides weighed alike (looks that claim it) | candle             | capsules             | cashew            | pcb1              |
| --------------------------------------------------------------------------- | ------------------ | -------------------- | ----------------- | ----------------- |
| clean                                                                       | 0.97 (661 of 2084) | 0.00 (159 of 10848)  | 0.90 (185 of 866) | 0.64 (107 of 690) |
| dim-mild                                                                    | 1.00 (224 of 2084) | 0.00 (16 of 10848)   | 1.00 (31 of 866)  | 0.63 (19 of 690)  |
| dim-moderate                                                                | 1.00 (75 of 2084)  | 0.00 (1 of 10848)    | – (0 of 866)      | – (0 of 690)      |
| motion-mild                                                                 | 0.98 (765 of 2084) | 0.00 (113 of 10848)  | 0.88 (158 of 866) | 0.64 (106 of 690) |
| motion-moderate                                                             | 0.95 (623 of 2084) | 0.00 (73 of 10848)   | 0.86 (105 of 866) | 0.55 (88 of 690)  |
| defocus-mild                                                                | 0.99 (738 of 2084) | 0.00 (99 of 10848)   | 0.88 (158 of 866) | 0.64 (107 of 690) |
| defocus-moderate                                                            | 0.98 (754 of 2084) | 0.00 (65 of 10848)   | 0.91 (99 of 866)  | 0.65 (75 of 690)  |
| noise-mild                                                                  | 0.98 (337 of 2084) | 0.00 (177 of 10848)  | 0.90 (185 of 866) | 0.64 (107 of 690) |
| noise-moderate                                                              | 0.97 (342 of 2084) | 0.59 (1213 of 10848) | 0.90 (182 of 866) | 0.64 (107 of 690) |
| jpeg-mild                                                                   | 0.98 (333 of 2084) | 0.00 (178 of 10848)  | 0.90 (183 of 866) | 0.64 (107 of 690) |
| jpeg-moderate                                                               | 0.80 (615 of 2084) | 0.39 (244 of 10848)  | 0.90 (181 of 866) | 0.63 (113 of 690) |
| glare-mild                                                                  | 0.98 (611 of 2084) | 0.00 (89 of 10848)   | 0.92 (123 of 866) | 0.64 (71 of 690)  |
| glare-moderate                                                              | 0.98 (414 of 2084) | 0.00 (57 of 10848)   | 0.91 (72 of 866)  | 0.60 (56 of 690)  |
| drops-mild                                                                  | 0.97 (656 of 2076) | 0.00 (158 of 10846)  | 0.90 (185 of 866) | 0.64 (107 of 688) |
| drops-moderate                                                              | 0.97 (669 of 2079) | 0.08 (159 of 10822)  | 0.90 (184 of 866) | 0.64 (107 of 684) |
| shake-mild                                                                  | 0.96 (654 of 2084) | 0.00 (173 of 10829)  | 0.90 (185 of 860) | 0.64 (109 of 684) |
| shake-moderate                                                              | 0.97 (642 of 2087) | 0.00 (163 of 10794)  | 0.90 (185 of 858) | 0.64 (107 of 682) |

| At 173 ms, clean, every look                                  | candle        | capsules      | cashew        | pcb1          |
| ------------------------------------------------------------- | ------------- | ------------- | ------------- | ------------- |
| defective parts called good in every look, least side to 0.05 | 5 of 12       | –             | 2 of 17       | 4 of 6        |
| defective parts called good in every look, least side to 0.1  | 5 of 6        | 5 of 8        | 7 of 16       | 5 of 20       |
| defective parts called good in every look, least side to 0.2  | 9 of 18       | 7 of 11       | 5 of 11       | 6 of 14       |
| defective parts called good in every look, least side more    | 0 of 20       | 14 of 27      | 2 of 6        | 2 of 9        |
| good parts called bad in every look                           | 22 of 344     | 234 of 1728   | 3 of 50       | 10 of 51      |
| of the ratio's spread, between parts: defective and good      | 1.00 and 0.98 | 0.97 and 0.95 | 1.00 and 0.99 | 1.00 and 1.00 |
| good parts of three looks or more: three places agree         | 237 of 270    | 277 of 299    | 47 of 50      | 45 of 51      |
| and all three are called bad                                  | 27 of 270     | 47 of 299     | 3 of 50       | 10 of 51      |

**A false defect stays in its place.** A false peak that wandered would agree in three looks in 0.01 to 0.10 of parts, as the rule reckoned. In fact the places agree in most good parts: what is strange on a good part lies at the same place of its box in every look. So three agreeing places hold back next to none of the good parts whose sum says bad: of 20 such candles all 20 are failed, and of 7 boards all 7.

### Without a defect, and the hole

| AUROC by the part, clean [95%, drawn by pictures] (parts)                    | candle                          | capsules                        | cashew                        | pcb1                          |
| ---------------------------------------------------------------------------- | ------------------------------- | ------------------------------- | ----------------------------- | ----------------------------- |
| no defect: good parts of defective pictures against those of normal ones     | 0.51 [0.44, 0.58] (144 and 200) | 0.54 [0.49, 0.58] (865 and 863) | –                             | –                             |
| no defect: defective pictures without their defect against normal ones       | –                               | –                               | 0.57 [0.46, 0.68] (48 and 48) | 0.54 [0.42, 0.65] (49 and 49) |
| no defect: normal ones of the rare session against the others                | –                               | –                               | 0.51 [0.34, 0.68] (19 and 31) | –                             |
| the same photograph with its defect against itself without                   | –                               | –                               | 0.80 [0.73, 0.87] (50 and 48) | 0.77 [0.70, 0.85] (49 and 49) |
| the hole alone: a normal part against itself with the same hole              | –                               | –                               | 0.53 [0.51, 0.56] (50 and 48) | 0.52 [0.50, 0.55] (50 and 49) |
| mean ratio of a normal part, which knows no hole                             | –                               | –                               | -0.48                         | -0.02                         |
| defect painted over: the highest other cell moves by, median and p95         | –                               | –                               | 0.01 and 0.05                 | 0.02 and 2.06                 |
| its spread over the looks                                                    | –                               | –                               | 6.65                          | 4.30                          |
| AUROC by the look with the defect's own cells as they were, and painted over | –                               | –                               | 0.78 and 0.78                 | 0.77 and 0.73                 |

**None of these comparisons shows that the score knows the session,** and none is over 0.6. But the intervals reach 0.68, and for the cashews of the rare session it could hardly show: light was taught by good cashews of both sessions. The hole alone gives 0.53 and 0.52, and the defect 0.80 and 0.77. For cashews and boards this says that its one point lies on the defect in 35 of 50, whatever the word, and not that it tells a broken one from a whole one.

Two defective cashews (`095` and `099`) are broken all over and have no cells outside the defect: they teach the ratio nothing, and are in no row of looks that claim 1.5. **In five pictures the manifest lays the defect on no part:** `pcb1/anomaly/004` and `capsules/anomaly/040`, `046`, `063` and `064`. Every table of this page counts their parts as good, which is why there are 51 good boards and 49 defective ones, and 46 defective capsules. The board teaches the ratio nothing; the parts of the four capsule pictures stand on its good side.

A defect reaches light's other cells only through the part's middle colour and the cells next to it. Painted over, the other cells of cashews hardly move; for boards a few move by half their spread, and the AUROC falls from 0.77 to 0.73.

### Good or worthless

| The one point of each of 50 pictures                    | candle | capsules | cashew | pcb1 |
| ------------------------------------------------------- | ------ | -------- | ------ | ---- |
| on the defect, by entry 7's rule                        | 38     | 5        | 35     | 35   |
| by chance                                               | 1.2    | 1.2      | 3.6    | 3.9  |
| the same points dealt out among the other pictures      | 1.0    | 0.4      | 3.9    | 4.7  |
| in the grown box, whichever part it was pointed at from | 38     | 6        | 35     | 35   |
| within the same margin of VisA's mask                   | 38     | 4        | 33     | 32   |
| on the mask itself                                      | 28     | 4        | 23     | 24   |

**On the mask itself the points land less often than in its box,** 28, 4, 23 and 24 of 50. Most of that is the margin of 1/56 of the part that entry 7's rule gives: 10, 0, 10 and 8 points lie beside the mask by less than that. Only 0, 2, 2 and 3 lie in a part of the box that the mask leaves empty.

| Hits of 50 (within the photograph); good parts called bad by their mean ratio | candle                | capsules               | cashew      | pcb1         |
| ----------------------------------------------------------------------------- | --------------------- | ---------------------- | ----------- | ------------ |
| the own size                                                                  | 38 (0.91); 29 of 344  | 5 (0.71); 284 of 1728  | 35; 3 of 50 | 35; 12 of 51 |
| 160 px                                                                        | 39 (0.90); 24 of 344  | 5 (0.72); 266 of 1728  | 34; 3 of 50 | 35; 9 of 51  |
| 115 px                                                                        | 39 (0.90); 20 of 344  | 5 (0.72); 232 of 1728  | 33; 3 of 50 | 36; 9 of 51  |
| 80 px                                                                         | 39 (0.92); 16 of 344  | 6 (0.74); 212 of 1728  | 33; 3 of 50 | 34; 8 of 51  |
| turned by 90 degrees                                                          | 29 (0.80); 143 of 344 | 3 (0.50); 1622 of 1728 | 3; 50 of 50 | –            |
| turned by 180 degrees                                                         | 29 (0.82); 121 of 344 | 1 (0.54); 1418 of 1728 | 3; 50 of 50 | –            |
| ground outside the box painted in its middle colour                           | –                     | 0 (0.48)               | –           | –            |

Smaller parts cost light at most two hits of 50 down to 80 px. **On ground of one flat colour all but one of 862 good capsules are called bad** (by the manifest's word there are 865: the parts nearest to the defect in `040`, `046` and `064` are not among the 862), and nothing is hit. Such a ground has no grain and a hard rim, and another cloth was not tried. Light never sees outside the box, but it does see the corners of the box, and on another ground than VisA's cloth nothing is known of it.

### "Not a known part"

| Looks called "not a known part" | candle       | capsules       | cashew       | pcb1         |
| ------------------------------- | ------------ | -------------- | ------------ | ------------ |
| good parts, clean               | 0 of 3575    | 37 of 20512    | 1 of 445     | 0 of 359     |
| good parts, mild                | 5 of 28597   | 200 of 164073  | 18 of 3558   | 0 of 2870    |
| good parts, moderate            | 488 of 28601 | 9765 of 163996 | 173 of 3558  | 5 of 2869    |
| defective parts, clean          | 0 of 584     | 0 of 545       | 27 of 450    | 0 of 345     |
| defective parts, mild           | 1 of 4669    | 9 of 4359      | 197 of 3597  | 0 of 2756    |
| defective parts, moderate       | 164 of 4672  | 318 of 4355    | 490 of 3597  | 25 of 2753   |
| a box on nothing                | 84 of 255    | 0 of 239       | 203 of 203   | 239 of 239   |
| a box round two parts           | –            | 4 of 877       | –            | –            |
| fingers over it                 | 595 of 600   | 624 of 2604    | 150 of 150   | 138 of 150   |
| belt alone                      | 0 of 600     | 0 of 2599      | 132 of 132   | 60 of 60     |
| another category's part         | 2904 of 2904 | 900 of 900     | 3354 of 3354 | 3354 of 3354 |
| cloth alone                     | –            | 1 of 2190      | –            | –            |
| a board upside down             | –            | –              | –            | 150 of 150   |

Cloth alone was found for capsules only: in the other categories no place of a part's size was free. No two candles overlap enough to be boxed together. Fingers over a capsule are seen in 624 of 2,604. Why the word fails for capsules is a guess: the limit is taken from held-out looks of which half are spoiled and half are small, while the capsules' statistics know clean frames alone, and it lies at 22.3, where the two folds that had learned from spoiled frames have 14.7 and 14.6.

### Whole pictures

| AUROC of whole pictures, clean, 30 a second, 100 pictures                              | candle            | capsules          | cashew            | pcb1              |
| -------------------------------------------------------------------------------------- | ----------------- | ----------------- | ----------------- | ----------------- |
| each by its highest part [95%]                                                         | 0.85 [0.77, 0.92] | 0.53 [0.42, 0.65] | 0.78 [0.67, 0.87] | 0.76 [0.67, 0.85] |
| the background's figure: the cloth and the part's own colour, outside the defect's box | 0.71              | 0.83              | 0.85              | 0.86              |

**A figure of whole pictures does not show that a defect was found,** since the photographs of the two labels differ apart from it ([data.md](data.md), "The background"). It stands here because test prints it too.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## What later entries must know

- **Entry 14.** The network is exported for capsules alone, and nothing is claimed of it there: on test its one point lies on the defect in 4 of 50 and both gates are missed. What runs in the three others is five numbers a cell, and they need code of their own in the browser: the change to L\*a\*b\* and the shrinking to 112 × 112 and 28 × 28 are OpenCV's here, and the browser's must give the same cells. **Light's covariance keeps 0.01 of the mean variance of its five numbers on its diagonal,** and not of each number's own as the network's does. Its statistics are `data/light-pointer.json`, the network's `data/network-capsules.json`, in 32 bits: 16 were tried, and with a covariance for each cell some numbers do not fit.
- **Entry 14, what holds the two readings.** What light and the network make of a crop is held by the hashes of the frozen files, and by the tests only in part. A hash does not help when a reading is written again in another language. **So hold the browser against Python on the same crops: in the cells, the scores, the medians, and which way a board lies.** Such a test has to turn red on each of these, which leave every test green but the one of the hash ([review](https://github.com/KaneNguyen03/kickout-lane/pull/13#pullrequestreview-6588915889), N85):
  - light takes red for blue;
  - light's middle cell is the mean and not the median;
  - the network's middle cell is taken of all cells that count, and not of the part's own;
  - a map is smoothed twice as wide;
  - the crop is not asked which way a board lies.
- **A crop costs time.** The core's 224 × 224 crop takes 3.6, 2.9, 4.8 and 7.8 ms at the median for a candle, a capsule, a cashew and a board at their usual size (p95 4.5, 3.1, 4.9 and 8.2; 300 crops each in Node on a runner with an AMD EPYC 7763). That is no phone. For candles and cashews light needs no such crop. **A board needs it, the dearest of the four,** for which way it lies is read from it (`core/src/turn.ts`), and that code has to go to the browser too.
- **Entry 15.** Boxes that are bent cost candles most: 120 of 294 good ones with a verdict are failed at 30 frames a second, where right boxes fail 27 of 336. On test it is 154 of 296 and 26 of 343. A box on nothing is thrown out for cashews and boards, and is taken for a capsule every time.
- **Entry 16.** The words of this page are of boxes from the truth. Pooled over categories they say nothing, since capsules are 1,837 of the 2,437 parts, and 1,855 of 2,455 on test. **It works and is gated on calibration,** and no run of a pull request or of a night scores this verifier on pictures of test, for that would read test again. **The frozen files have learned from calibration,** so what they give there is a reference to hold the build to and no measure of quality, and this page's figures of calibration, which come from folds, cannot be that reference: at the gate of the peak the frozen files have 21 of 50 cashews there and miss it, where the folds have 22. What is red there in place of the gates that are missed, and which of entry 7's gates fall besides the defect's, stands in the plan's amendment "what test took away".
- **Entry 18.** No category may say PASS, and Kane sees what they say instead. A phone inspects neither capsules nor boards: at 173 ms 1,817 of 1,855 and 84 of 100 get no verdict on clean belts. That the verifier points at the defect, and that it tells the defective part from its neighbours, the screen may say of candles alone, and of the whole inspector only if the candles' gates hold with the locator's boxes too. Kane sees too what a category says whose word FAIL falls on good parts alone, as the capsules' does at 173 ms. The screen says which categories a network looks at and which a map of light and colour, and does not call the whole a neural network.
- **Entries 19 and 25.** Both show cashews to a camera, and for cashews no claim about the defect is left. That anything else is called "not a known part" was seen on calibration for cashews and boards; bare belt is never called so for candles and capsules. The page says that a cashew has to lie as VisA's photographs show it. For a candle it may be the side of the light that counts. On another ground than VisA's cloth nothing has been tried but one flat colour round capsules, and there all were called bad.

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

**What this leaves out** (third change). Light's form and which of the two runs were chosen on all 50 defective pictures, not by folds. The looks from which a fold's setting and ratio come were each read without their own fold, so with statistics that hold the normal pictures of the fold that is then read; none of its defective ones. And the table is the network's: the light that runs learned from calibration's 50 normal pictures for candles, cashews and boards, and from the fit for capsules.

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

**Three comparisons without any defect,** each of which should give an AUROC of 0.5: the good parts of defective pictures against those of normal ones (candles, capsules); defective pictures without their defect against normal ones (cashews, boards); and the 19 cashews of calibration from the rare session after picture 462 against the other 31. If one is over 0.6, the score knows the session and the page says so first (on test: point 9 of the third change). **For candles or capsules no figure that sets parts of different photographs against each other is then printed, here or on the site or the scorecard, and the gate within the photograph alone speaks** (coordinator). For cashews and boards the page says in any case that the verifier points at a defect in so many of 50, and not that it tells a broken one from a whole one. (Third change: it says that its one point lies on the defect in so many of 50, whatever the word, and that is no claim. The claim is the gate's.)

### The place of the defect

A square of 0.3 of the part's sides round the middle of the highest cell, in the part's own box. No outline of the heat, and nothing to fit. Reckoned for peaks that lie anywhere: three of 4, 6 and 8 looks agree in 0.01, 0.04 and 0.10 of parts. A false peak does not lie anywhere, so what is counted is how often the peaks of a good part agree in three looks, and how often those three are all called bad.

### "Not a known part"

A defect is strange in a few cells, another thing in most. The word comes from the **median cell** of the part's box, when it is over the limit that 0.005 of the looks at the held-out fifth of the fit pass: clean and under one mild or moderate condition drawn for the picture, at the own size and at a smaller one, every look once (added with the third change, as the log had fixed it at 18:33 UTC, before the run). It is tried on boxes on nothing and round two parts as entry 11 bends them, parts of the three other categories, boards upside down, belt and cloth alone, and drawn fingers over a third to two thirds of a part, which are no hand. Printed are the share of looks that say so, and the good and the defective parts that are thrown out.

**A nut lies any way** (coordinator). For candles, capsules and cashews the looks are made again with the part turned by 90 and 180 degrees. If the setting that wins cannot bear it, the page says which way a part has to lie.

### What is printed of calibration

Every figure by category, held out, with its count; a mean of the four never alone.

1. **Right about a part, first** (coordinator; on clean belts and for each level). Of the parts whose sum of ratios reached either side by entry 12's machine, how many were what it said: by category, by the defect's least side (to 0.05, 0.1, 0.2, more) and by the number of looks. If it gets worse with more looks, the page says so before anything else.
2. **The two gates of entry 7,** with the machine's own words, and pointing alone beside the light pointer's on the same pictures, with the paired difference and its interval. Within the photograph the paired difference to the light reader. A part's score is its mean ratio before the clip, since the sum ties at the clip.
3. **Wrong in all its looks:** the share of defective parts that are wrong in every look, by category and least side, and how much of the ratio's spread lies between parts.
4. **Right about a look:** of looks that say 1.5, how many were right, by condition. At least 0.82 should be.
5. **Hits by size:** the part's own size, and 160, 115 and 80 px; for cashews the 115 px of the phone's sheet by name.
6. **Good and worthless:** chance; the same peaks dealt out among the category's other pictures; the cloth outside the part painted over with its median; hits on the mask itself beside hits by entry 7's box.
7. The comparisons without a defect, the hole alone, and what the defect does to other cells, before the ratio of cashews and boards.

### The bar for the word PASS

Decided by the coordinator. **The site says PASS for a category only if at most 0.10 of its defective parts that get a verdict are passed,** read on the held-out folds, at each of the three sums (173 ms with one crop, 223 ms with two, 30 frames a second with two), on clean belts and under each of the 16 mild and moderate conditions. The worst of the 51 counts, with its coverage beside it. It is a judgement and not a finding: 5 of 50 has an interval up to 0.21. Calibration fixes it before the look at test; test can take the word away and never give it back. What such a category is called on the screen is Kane's to see in entry 18. In the machine nothing changes.

### The light pointer

It knows lightness and colour and nothing else, and it is the strongest that can be built on calibration. It gets the same pictures, crops and statistics as the verifier, so that only the features differ (not so for the form that was chosen in the end: see the note under change 4 below): five numbers a cell of a 28 × 28 map, those of the recipe in [evals/harness.md](evals/harness.md). Ten candidates:

| Candidate                                                                                                        | Learned from          |
| ---------------------------------------------------------------------------------------------------------------- | --------------------- |
| the review's recipe, to show that the pictures are read as the review read them (29, 22 and 20 of 50)            | calibration's normals |
| the plainest tilted reading in its old form (39, 35 and 31 of 50)                                                | calibration's normals |
| the statistics a, b and c on the five numbers, c at 28 × 28 since five numbers weigh little, margins 0.1 and 0.2 | the fit               |
| the brightest and the darkest spot of a part, entry 7's blind pointers                                           | nothing               |

The strongest of each category by hits on calibration is taken, the first of two as strong, and pushed with its hash before the verifier is fitted. Its hits are of pointing alone, for it fails every part. It has no gate. The hits are read on every look at 173 ms, as the verifier's are. (The last two candidates were added at 14:57 UTC, after two runs: the other eight hit at most 4 of calibration's 50 capsule pictures, and the harness page says that the brightest spot had hit 0.16 of test's. A rival that is known to be stronger may not be left out.) The sentence that more than light and colour was needed is open only to a category where the network runs. It is decided on test over the three levels, by the 95% interval of the paired difference to light, drawn by photographs (2,000 draws with the seed `kickout-lane-bootstrap-1`, entry 7's `bootstrap`). Two sentences, each with its own figure: "ranks the defective part higher among its neighbours than light does", by the figure within the photograph, and "points at more defects than light does", by the hits. Each may be said if its interval lies above nought. **"Knows more than light and colour" needs both.** The differences on clean belts are printed and decide nothing. (Third change.)

### What a missed gate means, and a run that breaks off

- **A missed gate takes its own claim,** by an amendment of the plan: the peak's that the verifier points at the defect, the one within the photograph that it tells the defective part from its neighbours. One that was missed on calibration is missed for good (third change). Nothing is fitted again after the look.
- **A run that breaks off** before it has printed a figure of test is started again with the same hashes, and the log says so. Once a figure is out, it was the look: what is still missing is counted from the scores that are stored, and nothing is read again (third change; its points 12 and 13 say what may be done about a fault in the code).
- **Every run stands in the log** with its number. Seeds are fixed. A second run of a stage needs its reason written before it.
- Crops, and maps from which a crop could be made again, stay on the runner. What is uploaded is statistics, scores and peaks (coordinator).

### What one look at test prints

As the third change left it. Nothing else is counted there. A defective part is one that the manifest marks as defective. "The levels" are clean belts, the eight mild conditions and the eight moderate ones, each level the mean or the sum of its conditions as calibration's tables have it. "The three sums" are 173 ms with one crop, 223 ms with two, and 30 frames a second with two.

| What                                                                                                                                                                                      | Counted of                                                                                                                                                                 | Where                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **the answer of a category:** the gate of the peak, and for candles and capsules the gate within the photograph                                                                           | the 50 defective pictures; within the photograph those whose defective part stands in a box of its own                                                                     | clean, 30 frames a second with two crops, right boxes                                                |
| pointing alone by the backbone and by light in all four categories, whichever runs, each beside chance, and their paired difference with its 95% interval; within the photograph the same | the 50 defective pictures, every look, whatever the word                                                                                                                   | clean, and over the three levels; 173 ms, right boxes                                                |
| defective parts passed and good parts failed of those with a verdict, and those without                                                                                                   | all parts on the belts                                                                                                                                                     | clean and each of the 16 conditions, the three sums, right boxes; clean on bent ones, the three sums |
| right about a part: in all, of those called bad, of those called good, and by the defect's least side                                                                                     | numbers that were looked at, each at one and the same part, whose sum reached a side                                                                                       | the levels, the three sums, right boxes; clean on bent ones, the three sums                          |
| the sign of a part's sum after 2, 3, 4, 5 and 6 looks when nothing stops, good and defective apart                                                                                        | the same parts each time: those with at least six looks among all looks at 173 ms                                                                                          | the levels, right boxes                                                                              |
| right about a look that claims 1.5                                                                                                                                                        | looks at one part in the 50 defective pictures; for cashews and boards each look at a defective part twice, once with its highest cell and once without the defect's cells | clean and each of the 16 conditions, 173 ms, right boxes                                             |
| hits by size                                                                                                                                                                              | the 50 defective pictures, by what runs                                                                                                                                    | clean, 173 ms, right boxes; own size, 160, 115 and 80 px                                             |
| the three comparisons without a defect                                                                                                                                                    | parts, each by the mean of its looks                                                                                                                                       | clean, 173 ms, right boxes                                                                           |
| looks called "not a known part", good and defective apart                                                                                                                                 | every look at one part                                                                                                                                                     | clean and each of the 16 conditions, 173 ms, right boxes                                             |
| the AUROC of whole pictures beside the background's figure                                                                                                                                | the 100 pictures, each by its highest part                                                                                                                                 | clean, 30 frames a second with two crops, right boxes                                                |

**Left out on purpose:** the points dealt out among the other pictures, the hole alone, the hits on VisA's mask, and the good parts called bad by size. They told how calibration's figures are to be read, and test's are read in the same way.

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
4. **The statistics learn from the fit and from calibration's normal pictures, and the two weigh alike,** whatever their numbers. So does the light pointer. In the folds the normal pictures of the fold that is read are left out of the statistics, for both.

   **Note of the third change.** The light that was chosen from the walk, and that runs, follows neither this nor the sentence above that only the features differ. It learns from one source alone, calibration's normal pictures for three categories and the fit for capsules, on the part's plain box and from frames of its own choice. So every difference between light and the network on this page is one between two whole readers, and not between two kinds of features.

5. **The plain form joins the list,** p: a mean and each number's own spread for each cell, no smoothing.
6. A covariance gets 0.01 of each number's own variance on its diagonal, and no longer of their mean, so that numbers of any scale can stand in one statistic. (Third change: this is the network's. Light keeps 0.01 of the mean variance of its five numbers, as it was chosen and counted.)

**Twelve settings,** the smallest first, and of two crops the stretched one: a14, a28, b14, b28, p28 and c14, each on the part's box and on the square. Then **three questions** for the setting that was chosen, in this order, each answered by the number that chose, and each changing something only if it wins by more than a standard error. Fifteen settings in all.

1. Statistics from clean frames, or from clean and spoiled ones (as above: a gain over the 16 conditions, no loss on clean belts). Until it wins: clean.
2. From a part at both sizes, or at its own alone. The number is the mean of the hits at the own size and at a small one: for cashews the 115 px of the phone's sheet, and for the others the same third of their size, 76, 64 and 187 px for candles, capsules and boards. Until it wins: both.
3. The 88 features alone, or with the five light numbers beside them in the same statistic. Until it wins: alone.

The folds go through all of it, and the page prints what each fold answered. If they disagree on a question, nothing changes there.

**The light pointer is chosen anew,** among its ten and the steps of the walk, with the partners left out of what they learned. Its hash changes, before any look at test.

**What a loss means, written before the run.** If the verifier does not beat the light pointer in a category, the coordinator gets the paired difference, and nothing is mended. What then runs in that category, the backbone or light, is decided before the freeze. The first answer of this page says where a map of light and colour does as well.

### The second change

1 January 2027, 18:08 UTC, pushed before its code and before its count, and decided by the coordinator. **It is the second change made after calibration had been seen,** and the last: after it nothing in the crop, the map, the statistics or the choice moves again, and what looks wrong then is a limit.

**What showed it.** With statistics from clean frames the setting that was taken hits 5 of 50 candles and none of 50 boards on mildly dim belts, and the quality gate lets those frames through. Statistics from clean and spoiled frames hit 30 and 23. The first question had asked for a gain under the 16 conditions and for no loss on clean belts, so a loss of three pictures on clean belts outweighed everything else. But the inspector gives its words in every frame that the gate lets through, and the ratio is fitted on clean, mild and moderate ones alike. All of "The three questions" below had been seen when this was written, and so the backbone's new answer can nearly be read from it. Not seen was light with spoiled frames.

1. **The first question is asked again, once, by another number.** It is the mean of three levels that weigh alike: clean, the eight mild conditions and the eight moderate ones, each the mean of what the category's gates look at. Statistics from clean and spoiled frames are taken if they win by more than one standard error. Each fold keeps its setting and its answers to questions 2 and 3. If the folds disagree, the clean ones stay.
2. **The light pointer is asked the same,** in the same way and in all four categories: its form and its pictures stay, and only the spoiled frames come in, one mild or moderate condition drawn for each picture as for the verifier. Partners are left out by folds. If its answer is yes anywhere, its hash changes, before any look at test.
3. **What runs is settled by this rule.** In a category the backbone runs if that same number is above light's by more than one standard error of the paired difference. Each picture is read with what its fold took from the four others: the setting and the three answers, and for light its one answer. **Otherwise light runs:** it needs no model, and nothing was shown for the other.
4. **Both are printed in all four categories,** whichever runs, on calibration and in the one look at test, on clean belts and over the three levels, with the paired difference. What runs is what the ratio, the place, the gates and the bar for PASS are about.
5. **The first answer of this page** says for each category in plain words what runs, at how many of 50 defects it points, and where light does as well as the network or better (on test: point 8 of the third change). No sentence here or on the site calls the whole of it a neural network when light runs in part of it.
6. **Two more figures for a visitor:** the table of parts is printed for clean belts and for each level, and the good parts that are failed are printed for each of the 16 conditions, since a good part in poor light may look strange all over.

### The third change

1 January 2027, 21:18 UTC, after the reading and before the freeze, decided by the coordinator. **Calibration had been seen, all of it, when this was written.** Nothing in the crop, the map, the statistics, the choice or the ratio moves. What moves is what test may say, and how it is asked.

1. **One claim is closed down to one figure each.** The sentence that more than light and colour was needed is open only to a category where the network runs. It is decided on test over the three levels, by the 95% interval of the paired difference to light, drawn by photographs (2,000 draws with the seed `kickout-lane-bootstrap-1`, entry 7's `bootstrap`). Two sentences, each with its own figure: "ranks the defective part higher among its neighbours than light does", by the figure within the photograph, and "points at more defects than light does", by the hits. Each may be said if its interval lies above nought. **"Knows more than light and colour" needs both.** The differences on clean belts are printed and decide nothing. Before this the rule did not say which interval nor on which frames, and it named two differences that can disagree: on calibration the capsules' network ranks higher and points no better.
2. **Each gate carries its own claim:** the gate of the peak that the verifier points at the defect, the gate within the photograph that it tells the defective part from its neighbours. **A gate that was missed on calibration is missed for good.** Test can take a claim away and never give one back, as with the word PASS. So boards have no claim to the peak, and capsules have neither.
3. **What runs stays as calibration settled it,** whatever test prints.
4. **The word FAIL has no bar.** To set one now would be a new choice after calibration. The page says beside the bar for PASS where the word FAIL falls, and entry 18 shows Kane what such a category says.
5. **One look.** No job prints or uploads a figure or a score of test before all scores of all four categories are there. They pass from job to job through the run's own cache, which no step prints and which GitHub offers nobody for download (second part). The counting is one last step. If it breaks after a figure is out, the rest is counted from the same stored scores with the same hashes, and nothing is read again.
6. **The list of what test prints** is written anew above, each row with what it is counted of and where. Chance has come in, and the split into called bad and called good. In place of "by the number of looks" stands the sign of the sum after 2 to 6 looks of the same parts when nothing stops: the machine stops at a verdict, so a part with five looks is one that four had left open, and a table by the number of looks sets easy parts beside hard ones.
7. **One truth.** The ratio, the words and the gates have always taken the manifest's word on which part is defective. The tables by part took the part nearest to the defect. They take the manifest's word too now, here and on test. The two differ in five pictures of calibration, whose defect the manifest lays on no part: `pcb1/anomaly/004` and `capsules/anomaly/040`, `046`, `063` and `064`.

**The second part of the third change.** 2 January 2027, 00:04 UTC, after a second reading and before the freeze, decided by the coordinator. Calibration had been seen, all of it, when this was written, and nothing of test. Points 8, 11 and 12 were made more exact at 01:28 UTC, after one more reading of the code, in the same state of knowledge: what an interval that touches nought means, what the second code takes from the first, what happens when the second code is the one at fault, and who gives a refused claim.

8. **That light does as well.** For candles, cashews and boards, where light runs, this is decided on test as the other claim is: over the three levels, by the hits, by the same 95% interval of the paired difference, the network's less light's. Below nought: "light points at more". Across nought: "no difference was shown". Above nought: "at least as well" goes from this page and from the README, and what runs stays. An interval that touches nought lies across it, here and in point 1.
9. **A comparison without a defect over 0.6** is read on test by its point, as on calibration. If there is one, the page says so first of all, before the sentence on more looks. For candles and capsules no figure that sets parts of different photographs against each other then stands on the page, the site or the scorecard; the report of the look has its row all the same. The claims of the gates do not fall with it.
10. **A claim is said with its own gate's count and word.** The count at 173 ms stands in every category as "its one point lies on the defect in so many of 50, whatever the word", and is no claim.
11. **Two counts before anything is printed.** The last step counts the ten rows twice, by the code that made this page and by a second one, and holds them against each other. If they agree, the report comes out. If not, the names of the rows that differ are printed, with the place inside the row as a path of names, and no figure, and the fault is found and mended blind. Both codes have one author, so a sentence of the rule that the author misread is misread in both; three readers have held the first against the words. The second takes from the first's side where the belt lay in each frame, the manifest's entries as the first reads them, what entry 7's scorer read of each picture, and what the machine said of each part with its truth. So the row "right about a part" is added up twice and judged once.
    - _If the second code is at fault,_ the second code alone is mended, by the steps of point 12. As long as no figure is out, this is no correction in the sense of point 12. **The scores of test are not opened by hand for it:** the cause is looked for in the code, in the manifest's boxes and on made-up looks.
    - _If every count and every figure agrees and only ends of intervals lie too far apart,_ both ways of drawing are held against 20,000 draws on made-up hits. Where both are right, the second's tolerance is widened by an amendment, and the first's ends stand, since the rule fixes its draws and its seed.
12. **If the code that counts has a fault,** and the scores of test are there:
    - _What is a fault._ The rule's sentence says one thing and the code does another, shown on a drawn example that was worked out by hand. No figure of test is evidence. Where the rule can be read in two ways, what was printed stands, and the other reading may be printed beside it and decides nothing. Where the rule itself looks wrong afterwards, that is a limit.
    - _What may be changed._ Only the code that counts from the stored scores, and only so far that it does what the rule says. Never the gates, the bar, the ratio, the limits, the statistics, what runs, the rows of the list, what they are counted of, or the seeds.
    - _Who decides._ Whoever finds it writes it down with the rule's sentence and the line of code, before anything is counted again. Once a figure is out, somebody who has seen no figure of test says whether it is a fault. The coordinator then allows the recount. A claim that the first count refused is given by a recount only if the second code, run on the same scores, gives it too. The report itself prints the first's gates and ends, and no second set of figures is printed.
    - _How it is done and said._ The log gets the fault and its time. The mended code is pushed with a test that was red, and an amendment of the plan names the old hash and the new one. All ten rows of all four categories are counted again from the same scores, and so is calibration with the same code; a gate that calibration then misses is missed for good. The first report stays as it is and the new one is a second file. The page gives both, with what the code did, what the rule says, the date and who decided; if a claim moves, in the first answer. If one row needs a second correction, no claim rests on it any more.
    - _A fault that lies before the scores,_ in the crop, the statistics, the ratio, the machine or the reading of the belt, is not mended. The figures that it touches are withdrawn, and their claims are gone. **To read test again is Kane's alone to allow,** and the page would call it a second look and show both.
    - _A reading that cannot come to its end,_ since its code stops on a picture of test, before all scores are there: no figure is out. The code is mended so far that it does for test what it did for calibration, an amendment names the new hash, the run is made anew, and the page says so beside the result, with what had been seen by then.
13. **What ties a figure to its scores.** The report names the run that read test, a hash of all its scores and the hash of every frozen file. The scores are kept for 90 days, and after that nobody can count again: a limit. What was handed to entry 7's scorer is not kept, only what it read. That scorer is closed since entry 7 and every entry since has used it, so a fault in it would be a fault of all of them, and could not be counted again here: a second limit. Once the result stands in the repository, a recount needs an amendment of its own, and the command looks for it.

### What had been seen before

No feature, no score and no peak of the verifier. Of the light pointer the table of the review in [evals/harness.md](evals/harness.md). From the manifest's boxes of the fit and of calibration, and from nothing of test:

- Nine tenths of a defect lie inside the crop for 0.80 of the capsules' defects without a margin, 0.88 with 0.1 and 0.94 with 0.2; for the three others for 0.97 or more, and 0.99 with 0.1. A neighbour's box comes into 0.60 of the capsules' crops at 0.1 and into 0.87 at 0.2.
- The defect's least side is under a tenth of the part for 33 of 50 cashews, 27 of 50 boards, 18 of 56 candles and 9 of 50 capsules.
- A part's longer side on the belt is 227, 142, 343 and 558 px at the median (candle, capsule, cashew, board). Under the phone's sheet a cashew has 115 px.
- None of the fit's 400 cashews is from the rare session, and 19 of calibration's 50 normal ones are. 118 of the fit's 904 boards lie pins down, and 49 of calibration's 50 normal ones.

**What is expected,** so that it can be held against the outcome: capsules miss 0.85 within the photograph; cashews and boards miss the bar for PASS; a wins for capsules, which lie at every angle; the limit of "not a known part" throws out more of calibration's cashews than of the fit's.

## The light pointer that was chosen

**What is read from now on** is `data/light-pointer.json`, SHA-256 `9f3670af7aa9e943d1624ff9ec7711cfff0d94ce569d8f9c115a0ee1ee683ef1`, written on 1 January 2027, 18:24 UTC, before any look at test. For candles, cashews and boards it has learned from clean and spoiled frames, for capsules from clean ones, as "The first question again" below says. Nothing else in it is new.

**Its form was chosen** at 16:20 UTC of the same day, with the one change of the rule and before the second list was run, from clean frames alone: SHA-256 `a26045f8ce0352e9204c42e49cefd664298758ae28cd786a38ce70ad496ff573`. It is the strongest step of the walk on the part's own box, the first of two as strong: for candles each number's own spread, learned from calibration's normal pictures on the belt (39 of 50); for cashews and boards the full covariance, from the same pictures at both sizes (35 and 34); for capsules the full covariance, smoothed, from the fit (4). These hits are counted with the partners of a picture's fold left out. The pointer for test learns from all 50 normal pictures of calibration a category, or from the fit. **No reading of light points at a capsule's defect,** so to beat it there says little.

Before the change it was another: the plainest reading for candles, cashews and boards (35, 34 and 29), SHA-256 `b409695f8b86c9da93d356891253cb2820bae2f403b8df1b2af040dd7c7192de`, chosen from the ten below and made by run 53155867138. Those 35, 34 and 29 were counted on pictures whose normal partners it had learned from. The walk read that form once more and hit 30 boards, one picture more (`pcb1/anomaly/082`), and from there leaving the partners out costs two boards, and nothing for candles and cashews.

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

## The second list

Run once, on 1 January 2027, 16:56 UTC (run 53169369059, `evals/results/verifier/second-list.json`). Read on the 50 defective pictures of calibration a category, right boxes, clean belts, every look at 173 ms, a point on every one. A picture of a fold is read with statistics that saw none of its fold. In bold what the rule takes: the folds agree for candles and capsules, and where they do not, the smaller of the two.

| Hits of 50 (within the photograph) | candle                                      | capsules                                                   | cashew                                            | pcb1                                                 |
| ---------------------------------- | ------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------- |
| a14-box                            | 29 (0.897)                                  | 2 (0.566)                                                  | 10                                                | 17                                                   |
| a14-square                         | 29 (0.883)                                  | 4 (0.554)                                                  | 11                                                | 18                                                   |
| a28-box                            | 25 (0.833)                                  | 2 (0.525)                                                  | 12                                                | 15                                                   |
| a28-square                         | 24 (0.823)                                  | 2 (0.508)                                                  | 24                                                | 25                                                   |
| b14-box                            | 31 (0.892)                                  | 2 (0.590)                                                  | 14                                                | 22                                                   |
| b14-square                         | 30 (0.873)                                  | 4 (0.569)                                                  | 12                                                | 24                                                   |
| b28-box                            | 31 (0.883)                                  | 2 (0.524)                                                  | 23                                                | 24                                                   |
| b28-square                         | 32 (0.872)                                  | 3 (0.498)                                                  | 25                                                | 28                                                   |
| p28-box                            | 28 (0.878)                                  | 3 (0.549)                                                  | **31**                                            | 29                                                   |
| p28-square                         | 29 (0.873)                                  | 4 (0.562)                                                  | 32                                                | **33**                                               |
| c14-box                            | **38 (0.963)**                              | 4 (0.697)                                                  | 30                                                | 37                                                   |
| c14-square                         | 36 (0.952)                                  | **6 (0.722)**                                              | 24                                                | 28                                                   |
| what the five folds took           | c14-box, c14-box, c14-box, c14-box, c14-box | c14-square, c14-square, c14-square, c14-square, c14-square | p28-box, p28-square, p28-box, p28-box, p28-square | c14-box, c14-box, p28-square, p28-square, p28-square |

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The three questions

Run 53173963528, `evals/results/verifier/questions.json`, on the same pictures: clean at both sizes, and under the 16 mild and moderate conditions. The figures are gains of the number that chose, with their standard errors. A question that no fold needed is not printed. Of 50 pictures one won and none lost is +0.020 with an error of 0.0198, which the rule counts as a win. Among the 41 pictures that a fold chooses on, the same event lies on the edge and the draws settle it: as yes for the cashews' first fold and as no for the boards' fourth, both in question 3.

| Fold: its setting               | 1. spoiled frames too: under the 16 conditions | clean          | 2. the own size alone | 3. light beside the features | Its answers                                   |
| ------------------------------- | ---------------------------------------------- | -------------- | --------------------- | ---------------------------- | --------------------------------------------- |
| candle 1: c14-box               | +0.130 (0.020)                                 | -0.054 (0.028) | +0.012 (0.009)        | 0.000 (0.000)                | clean; own size; features alone               |
| candle 2: c14-box               | +0.126 (0.021)                                 | -0.045 (0.026) | +0.020 (0.012)        | 0.000 (0.000)                | clean; own size; features alone               |
| candle 3: c14-box               | +0.125 (0.020)                                 | -0.055 (0.027) | +0.010 (0.008)        | 0.000 (0.000)                | clean; own size; features alone               |
| candle 4: c14-box               | +0.122 (0.021)                                 | -0.042 (0.027) | +0.022 (0.012)        | 0.000 (0.000)                | clean; own size; features alone               |
| candle 5: c14-box               | +0.110 (0.019)                                 | -0.039 (0.025) | +0.014 (0.011)        | 0.000 (0.000)                | clean; own size; features alone               |
| **candle, taken: c14-box**      |                                                |                |                       |                              | **clean; own size; features alone**           |
| capsules 1: c14-square          | +0.021 (0.011)                                 | -0.020 (0.012) | +0.003 (0.002)        | -0.001 (0.001)               | clean; own size; features alone               |
| capsules 2: c14-square          | +0.018 (0.013)                                 | -0.022 (0.013) | +0.005 (0.002)        | -0.001 (0.002)               | clean; own size; features alone               |
| capsules 3: c14-square          | +0.024 (0.011)                                 | -0.009 (0.004) | +0.002 (0.002)        | -0.001 (0.001)               | clean; own size; features alone               |
| capsules 4: c14-square          | +0.015 (0.012)                                 | -0.020 (0.014) | +0.002 (0.002)        | -0.001 (0.004)               | clean; both sizes; features alone             |
| capsules 5: c14-square          | +0.013 (0.012)                                 | -0.022 (0.013) | +0.001 (0.002)        | -0.002 (0.002)               | clean; both sizes; features alone             |
| **capsules, taken: c14-square** |                                                |                |                       |                              | **clean; both sizes; features alone**         |
| cashew 1: p28-box               | +0.070 (0.018)                                 | -0.049 (0.033) | 0.000 (0.000)         | +0.024 (0.024)               | clean; both sizes; with light                 |
| cashew 2: p28-square            | +0.071 (0.014)                                 | 0.000 (0.000)  | -0.013 (0.013)        | 0.000 (0.000)                | clean and spoiled; both sizes; features alone |
| cashew 3: p28-box               | +0.057 (0.019)                                 | -0.070 (0.039) | -0.012 (0.012)        | 0.000 (0.033)                | clean; both sizes; features alone             |
| cashew 4: p28-box               | +0.054 (0.020)                                 | -0.077 (0.042) | -0.013 (0.013)        | -0.026 (0.025)               | clean; both sizes; features alone             |
| cashew 5: p28-square            | +0.067 (0.016)                                 | 0.000 (0.000)  | -0.013 (0.013)        | 0.000 (0.000)                | clean and spoiled; both sizes; features alone |
| **cashew, taken: p28-box**      |                                                |                |                       |                              | **clean; both sizes; features alone**         |
| pcb1 1: c14-box                 | +0.197 (0.025)                                 | +0.025 (0.044) | +0.012 (0.022)        | 0.000 (0.000)                | clean and spoiled; both sizes; features alone |
| pcb1 2: c14-box                 | +0.199 (0.026)                                 | +0.024 (0.052) | +0.024 (0.023)        | -0.024 (0.024)               | clean and spoiled; own size; features alone   |
| pcb1 3: p28-square              | +0.072 (0.025)                                 | -0.053 (0.036) | +0.026 (0.026)        | 0.000 (0.000)                | clean; own size; features alone               |
| pcb1 4: p28-square              | +0.064 (0.024)                                 | -0.049 (0.048) | +0.024 (0.025)        | +0.024 (0.025)               | clean; both sizes; features alone             |
| pcb1 5: p28-square              | +0.058 (0.025)                                 | -0.051 (0.052) | +0.038 (0.029)        | +0.051 (0.034)               | clean and spoiled; own size; with light       |
| **pcb1, taken: p28-square**     |                                                |                |                       |                              | **clean; both sizes; features alone**         |

**Nothing changes.** Candles learn from the own size alone, which wins by one or two pictures; everywhere else the folds disagree or say no.

### Light beside it

**By hits the verifier beats light in no category by more than a standard error.** Within the photograph it does, on clean belts, for candles and for capsules, and for capsules under the 16 conditions too. The light pointer is the one from clean frames, `a26045f8…`, which learned from the normal partners of these pictures too; with the partners left out it hits 39, 4, 35 and 34 on clean belts.

| The setting that was taken, beside the light pointer | Hits of 50 | Light's | Paired difference (standard error) | Within the photograph | Light's | Paired difference (standard error) |
| ---------------------------------------------------- | ---------- | ------- | ---------------------------------- | --------------------- | ------- | ---------------------------------- |
| candle, clean                                        | 38         | 37      | +0.020 (0.060)                     | 0.963 of 50           | 0.900   | +0.063 (0.025)                     |
| candle, mean of the 16 conditions                    | 22.9       | 31.5    | -0.171 (0.036)                     | 0.796 of 50           | 0.832   | -0.036 (0.023)                     |
| capsules, clean                                      | 6          | 4       | +0.040 (0.040)                     | 0.722 of 41           | 0.574   | +0.147 (0.037)                     |
| capsules, mean of the 16 conditions                  | 3.9        | 4.1     | -0.004 (0.032)                     | 0.671 of 41           | 0.590   | +0.080 (0.033)                     |
| cashew, clean                                        | 31         | 35      | -0.080 (0.062)                     |                       |         |                                    |
| cashew, mean of the 16 conditions                    | 27.9       | 29.6    | -0.035 (0.041)                     |                       |         |                                    |
| pcb1, clean                                          | 33         | 35      | -0.040 (0.094)                     |                       |         |                                    |
| pcb1, mean of the 16 conditions                      | 24.3       | 26.6    | -0.045 (0.065)                     |                       |         |                                    |

**What was taken breaks down in dim light for candles, capsules and boards, in glare for candles and cashews, for boards in moderate glare (none of 50), and in noise for candles.** On mildly dim belts it hits 5 of 50 candles and none of 50 boards, in mild glare 11 candles and 5 cashews, in mild noise 13 candles. Cashews stand mild dim light well, with 37. The quality gate does not stand in the way: under mild and moderate dim light, mild glare and mild noise it holds back 1 of 37,328 frames worked at 173 ms, over all 400 sequences of calibration. Light breaks down in dim light too, for cashews as well, and in mild glare it hits 14 boards where the network hits 29; in noise it holds. Statistics from clean and spoiled frames mend most of it and cost three candles, a capsule, three cashews and two boards of 50 on clean belts. The first question, as it was written, lets no such loss through, so the clean ones stay. In the table below the middle figure for candles was learned at both sizes, as the first question was asked, and the first one at the own size alone.

| Hits of 50: as taken / the same from clean and spoiled frames / light | candle       | capsules  | cashew       | pcb1         |
| --------------------------------------------------------------------- | ------------ | --------- | ------------ | ------------ |
| clean                                                                 | 38 / 35 / 37 | 6 / 5 / 4 | 31 / 28 / 35 | 33 / 31 / 35 |
| dim-mild                                                              | 5 / 30 / 21  | 1 / 6 / 4 | 37 / 37 / 18 | 0 / 23 / 5   |
| dim-moderate                                                          | 6 / 28 / 4   | 1 / 6 / 3 | 20 / 36 / 2  | 0 / 15 / 7   |
| motion-mild                                                           | 37 / 34 / 41 | 3 / 3 / 5 | 35 / 32 / 35 | 31 / 29 / 34 |
| motion-moderate                                                       | 26 / 31 / 34 | 2 / 2 / 4 | 35 / 35 / 33 | 30 / 30 / 34 |
| defocus-mild                                                          | 37 / 34 / 41 | 5 / 5 / 4 | 35 / 33 / 35 | 34 / 31 / 34 |
| defocus-moderate                                                      | 30 / 34 / 40 | 4 / 4 / 4 | 36 / 36 / 35 | 33 / 31 / 34 |
| noise-mild                                                            | 13 / 31 / 32 | 2 / 5 / 4 | 32 / 30 / 35 | 29 / 27 / 34 |
| noise-moderate                                                        | 4 / 24 / 28  | 1 / 2 / 4 | 28 / 31 / 33 | 20 / 22 / 31 |
| jpeg-mild                                                             | 25 / 27 / 35 | 6 / 5 / 5 | 29 / 28 / 34 | 31 / 31 / 32 |
| jpeg-moderate                                                         | 19 / 23 / 29 | 2 / 2 / 4 | 28 / 28 / 32 | 20 / 21 / 21 |
| glare-mild                                                            | 11 / 30 / 29 | 8 / 5 / 4 | 5 / 29 / 28  | 29 / 31 / 14 |
| glare-moderate                                                        | 8 / 27 / 18  | 4 / 8 / 4 | 3 / 28 / 18  | 0 / 26 / 5   |
| drops-mild                                                            | 37 / 35 / 38 | 6 / 5 / 4 | 31 / 28 / 34 | 34 / 33 / 35 |
| drops-moderate                                                        | 37 / 35 / 38 | 5 / 5 / 4 | 31 / 28 / 33 | 33 / 31 / 35 |
| shake-mild                                                            | 37 / 34 / 38 | 6 / 4 / 4 | 30 / 28 / 35 | 34 / 32 / 35 |
| shake-moderate                                                        | 35 / 35 / 38 | 6 / 5 / 4 | 31 / 27 / 34 | 31 / 29 / 35 |

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The first question again, and what runs

**Light runs for candles, cashews and boards, and the backbone for capsules alone.** By the second change of the rule, from run 53173963528 for the backbone and run 53178842272 for light (`evals/results/verifier/light-again.json`), on the 50 defective pictures of calibration a category, right boxes, every look at 173 ms. The second run first wrote the pointer from clean frames again, and it came out as the committed one, number for number. A count by other code gives the same answers and the same figures.

The gains are of the mean over clean, mild and moderate frames, with their standard errors.

| Fold: its setting               | The backbone with spoiled frames, over three levels | Light with spoiled frames | Its answers                                                           |
| ------------------------------- | --------------------------------------------------- | ------------------------- | --------------------------------------------------------------------- |
| candle 1: c14-box               | +0.083 (0.018)                                      | +0.031 (0.018)            | the backbone from clean and spoiled, light from clean and spoiled     |
| candle 2: c14-box               | +0.086 (0.017)                                      | +0.047 (0.018)            | the backbone from clean and spoiled, light from clean and spoiled     |
| candle 3: c14-box               | +0.083 (0.018)                                      | +0.027 (0.017)            | the backbone from clean and spoiled, light from clean and spoiled     |
| candle 4: c14-box               | +0.076 (0.019)                                      | +0.037 (0.022)            | the backbone from clean and spoiled, light from clean and spoiled     |
| candle 5: c14-box               | +0.075 (0.016)                                      | +0.055 (0.019)            | the backbone from clean and spoiled, light from clean and spoiled     |
| **candle, taken: c14-box**      |                                                     |                           | **the backbone from clean and spoiled, light from clean and spoiled** |
| capsules 1: c14-square          | +0.013 (0.010)                                      | -0.002 (0.002)            | the backbone from clean and spoiled, light from clean                 |
| capsules 2: c14-square          | +0.009 (0.012)                                      | -0.002 (0.003)            | the backbone from clean, light from clean                             |
| capsules 3: c14-square          | +0.016 (0.008)                                      | -0.004 (0.003)            | the backbone from clean and spoiled, light from clean                 |
| capsules 4: c14-square          | +0.003 (0.012)                                      | -0.002 (0.002)            | the backbone from clean, light from clean                             |
| capsules 5: c14-square          | +0.002 (0.011)                                      | -0.003 (0.003)            | the backbone from clean, light from clean                             |
| **capsules, taken: c14-square** |                                                     |                           | **the backbone from clean, light from clean**                         |
| cashew 1: p28-box               | +0.042 (0.018)                                      | +0.067 (0.010)            | the backbone from clean and spoiled, light from clean and spoiled     |
| cashew 2: p28-square            | +0.047 (0.010)                                      | +0.060 (0.011)            | the backbone from clean and spoiled, light from clean and spoiled     |
| cashew 3: p28-box               | +0.015 (0.023)                                      | +0.060 (0.009)            | the backbone from clean, light from clean and spoiled                 |
| cashew 4: p28-box               | +0.011 (0.025)                                      | +0.054 (0.009)            | the backbone from clean, light from clean and spoiled                 |
| cashew 5: p28-square            | +0.045 (0.011)                                      | +0.058 (0.009)            | the backbone from clean and spoiled, light from clean and spoiled     |
| **cashew, taken: p28-box**      |                                                     |                           | **the backbone from clean, light from clean and spoiled**             |
| pcb1 1: c14-box                 | +0.140 (0.026)                                      | +0.052 (0.023)            | the backbone from clean and spoiled, light from clean and spoiled     |
| pcb1 2: c14-box                 | +0.195 (0.022)                                      | +0.064 (0.022)            | the backbone from clean and spoiled, light from clean and spoiled     |
| pcb1 3: p28-square              | +0.027 (0.029)                                      | +0.087 (0.027)            | the backbone from clean, light from clean and spoiled                 |
| pcb1 4: p28-square              | +0.026 (0.030)                                      | +0.075 (0.025)            | the backbone from clean, light from clean and spoiled                 |
| pcb1 5: p28-square              | +0.051 (0.027)                                      | +0.090 (0.022)            | the backbone from clean and spoiled, light from clean and spoiled     |
| **pcb1, taken: p28-square**     |                                                     |                           | **the backbone from clean, light from clean and spoiled**             |

**Spoiled frames help light in three categories, in every fold.** They help the backbone in every fold for candles alone; elsewhere its folds disagree, and it stays with clean ones.

Then each picture is read with what its fold took from the four others, and the two are set against each other. Hits are means over the conditions of a level. Within the photograph there are 50 pictures of candles and the 41 of capsules whose defective part stands in a box of its own. The intervals are drawn by photographs (2,000 draws with the seed `kickout-lane-bootstrap-1`).

| On the held-out folds: the backbone / light                 | candle                  | capsules                | cashew                  | pcb1                    |
| ----------------------------------------------------------- | ----------------------- | ----------------------- | ----------------------- | ----------------------- |
| hits of 50, clean                                           | 36.0 / 38.0             | 5.0 / 4.0               | 28.0 / 35.0             | 32.0 / 35.0             |
| the eight mild conditions                                   | 32.6 / 37.0             | 4.0 / 4.3               | 29.0 / 33.9             | 30.3 / 33.1             |
| the eight moderate ones                                     | 30.1 / 34.9             | 3.1 / 3.9               | 28.3 / 33.0             | 25.9 / 29.1             |
| within the photograph, clean                                | 0.947 / 0.908           | 0.714 / 0.574           |                         |                         |
| the eight mild conditions                                   | 0.914 / 0.884           | 0.692 / 0.587           |                         |                         |
| the eight moderate ones                                     | 0.881 / 0.867           | 0.663 / 0.594           |                         |                         |
| the number over three levels                                | 0.786 / 0.810           | 0.385 / 0.333           | 0.568 / 0.679           | 0.588 / 0.648           |
| the paired difference (standard error)                      | -0.023 (0.037)          | +0.052 (0.025)          | -0.111 (0.058)          | -0.061 (0.078)          |
| hits, clean: the paired difference [95%]                    | -0.040 [-0.180, +0.100] | +0.020 [-0.040, +0.080] | -0.140 [-0.280, 0.000]  | -0.060 [-0.220, +0.100] |
| within the photograph, clean [95%]                          | +0.038 [-0.010, +0.092] | +0.140 [+0.070, +0.217] |                         |                         |
| hits, over three levels [95%]                               | -0.074 [-0.192, +0.041] | 0.000 [-0.058, +0.055]  | -0.111 [-0.224, +0.007] | -0.061 [-0.205, +0.092] |
| within the photograph, over three levels [95%]              | +0.028 [-0.015, +0.073] | +0.105 [+0.043, +0.175] |                         |                         |
| the backbone as it is frozen: hits clean, mild and moderate | 36.0, 32.6, 30.1        | 6.0, 4.6, 3.1           | 31.0, 29.3, 26.5        | 33.0, 27.8, 20.9        |
| **what runs**                                               | **light**               | **the backbone**        | **light**               | **light**               |

**What this says.** On calibration a map of 28 × 28 cells with five numbers of light and colour hits more defects of candles, cashews and boards than the network that the rule chose, in the count at every level. For candles the two disagree there: in the count light hits more and the network ranks the defective part higher within the photograph, at every level, and over the three levels together each of these two differences is little more than a standard error. For capsules the network wins on calibration by its ranking and not by pointing, where over the three levels both hit 4.0 of 50. It does not say that a small network can do no better: the two readers differ in who taught them and in the crop as well as in the features, and how much of the difference that makes was not counted. On test no difference in hits was shown for candles, cashews and boards over clean, mild and moderate belts together; on clean belts alone the network hits more candles, 38 against 31 ([the answer](#the-answer)).

**What test is held against.** The network that test reads is the frozen one and not the folds' mixture, and for capsules, boards and cashews the two differ: the last row but one of the table has its hits on these same pictures, clean, mild and moderate. They are 6.0, 4.6 and 3.1 capsules, the one category whose claim about more than light is open, 33.0, 27.8 and 20.9 boards, and 31.0, 29.3 and 26.5 cashews.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
