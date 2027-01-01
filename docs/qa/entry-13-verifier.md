# Entry 13: the verifier's fit

Plan entry 13 (`docs/plan.md`, section 7), begun on 1 January 2027 (UTC). PyTorch runs on GitHub's runners only, and so does everything that reads a photograph.

## The log of looks

| When                                                             | What was looked at                                                                                                                                                                                                                                                                                                                          | What it changed                                                   |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1 January 2027, 14:23 to 14:30 UTC                               | **The manifest's boxes of the fit and of calibration:** sizes, margins, neighbours, the least side of defects, sessions and turns. No picture, no feature, no score.                                                                                                                                                                        | the page of design, and the rule in [verifier.md](../verifier.md) |
| 1 January 2027, 14:45 to 14:50 UTC, run 53153745627 at `5a66ccc` | **Calibration, clean: the eight light pointers.** The review's recipe hits 28, 23 and 19 of 50 (candles, cashews, boards) where the review has 29, 22 and 20, its plainest reading 36, 34 and 30 for 39, 35 and 31. The six on the verifier's crops hit at most 33, 23 and 13, and capsules are hit by none of the eight more than 4 times. | a second run, with its reason below                               |
| 1 January 2027, 14:51 to 14:56 UTC, run 53154598128 at `3a162cd` | **The same eight, each on every look and on one middle frame.** On every look the plainest reading leads with 35, 34 and 29 of 50 (candles, cashews, boards), and of capsules the best hits 4. Rounding to whole numbers moves a count by two at most and explains nothing.                                                                 | two more candidates and a third run, with its reason below        |
| 1 January 2027, 14:58 to 15:02 UTC, run 53155235236 at `9fd0505` | **All ten pointers.** The plainest reading stays the strongest for candles, cashews and boards (35, 34 and 29 of 50). For capsules the brightest spot hits 4, as the statistic a with the wide margin does, and no pointer of light finds more.                                                                                             | the choice                                                        |
| 1 January 2027, 15:03 to 15:07 UTC, run 53155867138              | **The same ten again,** count for count, and the chosen pointer written out.                                                                                                                                                                                                                                                                | `data/light-pointer.json`                                         |

**Test** has not been looked at for this entry.

## The light pointer's runs

**Why a second run,** written before it: the two old forms had been read on one middle frame for each part, as the review did, and the six others on every look at 173 ms, where one wrong cell in some 15 looks is enough to miss. So the eight could not be compared. The second run reads all eight both ways. **The reading on every look decides,** for that is how the verifier will be read beside it. It also reads the two old forms with colours rounded to whole numbers after each shrinking, as OpenCV does with 8-bit pictures, since the recipe does not say and the counts lie one or two hits from the review's.

**Why a third run,** written before it, 14:57 UTC: none of the eight hits more than 4 capsule pictures of 50, and [evals/harness.md](../evals/harness.md) gives entry 7's brightest spot as 0.16 on the moving capsules of test. So a stronger pointer of light is known, and a comparison with a weak one would flatter the verifier. The brightest and the darkest spot of a part join the list. Nothing else changes.

**The recipe is read as the review read it to within one picture,** 28, 23 and 19 on one middle frame for its 29, 22 and 20, and the plainest reading to within three. What is left is not known: how the review shrank its pictures and rounded its boxes is not in the recipe.

**A fourth run** only writes the chosen pointer out, with the same ten counts.
