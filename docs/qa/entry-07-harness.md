# Entry 7: the evaluation, before there is anything to evaluate

Plan entry 7 (`docs/plan.md`, section 7), built on 29 December 2026 (UTC) on Linux aarch64 with Node 26.13.1, uv 0.13.13 and CPython 3.12.16, on a machine shared with other agents. Every time below comes from GitHub's runners. [docs/evals/harness.md](../evals/harness.md) holds the description; this log holds the order of the work and the evidence.

## The closing review of #5 (its own commit, `8a6f335`)

S15, tests only. The three ways to the truth that no check held each turn red on the reviewer's bend, in a scratch copy of the generator:

| Bent                                     | The new tests      |
| ---------------------------------------- | ------------------ |
| the defects' truth from the frame before | 5 failed, 3 passed |
| the truth without pixels 3 px off        | 6 failed, 2 passed |
| the share not cut at the top and bottom  | 1 failed, 7 passed |
| nothing                                  | 8 passed           |

`git diff` against `main` at that commit shows one file, `checks.test.ts`: no pixel, no truth and no hash changed. N30 and N31 are decided in `docs/evals/harness.md` ("How it is read", "What rests on the pack's part boxes"), N32 by the pull request's run, which is red when a sequence is missing or a condition is left out.

## The order of the work

| Commit    | What was pushed                                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `8a6f335` | S15                                                                                                                                                             |
| `e393e88` | the contract, thirty cases and eight sums worked out by hand. No scorer existed                                                                                 |
| `07cb457` | the scorer, the baselines and the cheats; a pass over all 10,400 sequences                                                                                      |
| `9b90ba7` | what another hand found; fourteen broken scorers                                                                                                                |
| `00cc6d2` | the thresholds, frozen, with the plan's amendment                                                                                                               |
| `ac6b310` | the pull request's run, the nightly run, the page, `compare`                                                                                                    |
| `ee6b4b0` | the gate on early verdicts, after CI showed a cheat that met every gate; the thresholds frozen again                                                            |
| `33cbafa` | that gate's two rows named apart, since the cheat must fail every row of the gate it is named for; the thresholds frozen a third and last time; four more cases |

**The thirty cases.** The scorer met all thirty on its first run. One of the eight sums was my own slip: the upper end of Wilson's interval for 180 of 200 is 0.9343, and I had written 0.9344; the plan's 0.934 stands. Case 12 was changed later, with the contract: a track that takes over a part needs four whole views of its own, so its PASS counts one frame later.

## Every look at test or calibration

No inspector exists, so no score of one could be seen. These are the looks at what readers of light, size and place get. The first six used scratch scripts on the still photographs, the others the committed cheats on the moving frames. Each figure counts 50 anomalous pictures of a category in each set, or for capsules within the photograph 41 (calibration) and 44 (test), with no picture held back.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

| #   | UTC    | What was looked at                                                                                                                                         | What it showed                                                                                                                                                                                                                                      |
| --- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 13:12  | labels and boxes: which candle of four is defective, how many pictures hold a good and a defective part, both sets                                         | places 6, 17, 17, 16 on calibration and 10, 13, 15, 14 on test; no place tells                                                                                                                                                                      |
| 2   | 13:20  | 17 numbers of light, size and place, one at a time, within the photograph, candles and capsules, both sets                                                 | capsules: the 95th percentile of grey 0.71 and 0.83 (calibration, test). Candles: spread 0.71 and 0.51                                                                                                                                              |
| 3   | 13:26  | the light numbers with the defect's box blanked in every part                                                                                              | capsules still 0.67 and 0.74                                                                                                                                                                                                                        |
| 4   | 13:31  | a ridge on light, place and size, fitted on one set and tried on the other; seven blind pointers at four growths of the defect's box                       | tried on test and on calibration: candles 0.775 and 0.817, capsules 0.849 and 0.828. Brightest spot 0.30 of the capsule pictures of test                                                                                                            |
| 5   | 13:48  | the ridge with the defect blanked; the pointers with the box grown by 1/56 of the part                                                                     | test and calibration: candles 0.66 and 0.75, capsules 0.70 and 0.72. Darkest spot 0.30 of PCB1's pictures in both sets                                                                                                                              |
| 6   | 14:22  | two steps: the part that light picks, then its middle, its brightest and its darkest spot                                                                  | capsules 0.26 and 0.30, candles 0.10 to 0.12. The middle of the right capsule lies on its defect in 0.71 and 0.63                                                                                                                                   |
| 7   | 14:29  | sixty part-box overlays of test, by me and by an agent apart                                                                                               | the table in `docs/evals/harness.md`                                                                                                                                                                                                                |
| 8   | 14:47  | the committed cheats on calibration's 400 clean sequences                                                                                                  | same photograph 0.84 and 0.86 and a peak of up to 0.36, on the pictures they learned from                                                                                                                                                           |
| 9   | 15:33  | the committed cheats on test's 400 clean sequences                                                                                                         | same photograph 0.71 and 0.81; no pointer over 0.22                                                                                                                                                                                                 |
| 10  | 15:40  | none: the floors were set by the rule from looks 2 to 9 and frozen                                                                                         | 0.85 and 0.30                                                                                                                                                                                                                                       |
| 11  | 15:59  | the pull request's run in CI, 52555575256                                                                                                                  | one cheat met every gate (below)                                                                                                                                                                                                                    |
| 12  | review | five readers within the photograph, learned on calibration, settings by calibration's folds, each tried once on test's still photographs                   | on capsules a kernel machine reached 0.873 (from 0.814) and a ridge 0.845; on candles 0.795 and 0.753; the boxes alone 0.758 on capsules; with the defect blanked 0.709 to 0.767. None meets the gate                                               |
| 13  | review | three pointers on test's still photographs, 50 anomalous pictures a category                                                                               | one that learned only good parts: 0.44, 0.14, 0.54 and 0.38 (candles, capsules, cashews, PCB1). One that learned the place and light of defects: 13, 19, 17 and 14 hits. The commonest place: 3, 3, 6 and 10                                        |
| 14  | review | the first of those on test's clean moving frames, twice                                                                                                    | learned from upright parts: 0.18, 0.38 and 0.24 (candles, cashews, PCB1). Learned from parts tilted as the frames tilt them: 0.50, 0.46 and 0.36, which meets the peak's gate for candles and cashews                                               |
| 15  | review | the first pointer written again in 64 readings of its description, on calibration's clean moving frames, 50 defective pictures a category; no look at test | hits by the recipe: 29, 22 and 20 (candles, cashews, PCB1). 32 readings from upright parts, least, median and most: 9, 22, 30; 15, 24, 31; 10, 15, 25. 32 from tilted parts: 26, 37, 39; 22, 33, 37; 19, 25, 32. The plainest tilted: 39, 35 and 31 |

Looks 12 to 15 are the review's, made after the floors were frozen (below). They set nothing.

**Met on one set and not on the other?** No made cheat meets either gate on calibration or on test. The review's pointer, which is no cheat, meets the peak's gate on test for candles and cashews. The nearest is the reader of light on capsules, 0.86 on calibration, where it learned, with the lower end of its interval at 0.79. A candle's spread of grey is the clearest warning: 0.71 on calibration and 0.51 on test.

## The cheat that got through

CI run 52555575256, at `ac6b310`:

```
counts a frame twice across a gap: fails nothing
Error: counts a frame twice across a gap does not fail coverage, severe drops
```

It knows the truth and fills every dropped frame with the one before, so its verdicts come one to three frames too soon wherever a gap falls on a part's first whole views. The scorer threw those verdicts out, but enough sequences have no gap there that coverage stayed over 0.50. The gate was wrong and not the cheat. The share of pictures with an early verdict now has a gate of its own. The thresholds were frozen again, and the plan's amendment names the new hash. On all 400 pictures the cheat's coverage under severe drops is 0.79 and its share of early verdicts 0.35, where 0.05 is allowed; on clean sequences it gives none.

## Another hand

An agent got a closed folder with the contract, four small worlds and nothing else: not the repository, not the scorer. It wrote ten hand-ins with one fault each, the first four as asked: a verdict for a part that was never there; boxes one frame late; the same part counted twice; a PASS after a FAIL; views counted by the clock across a gap; a time that stood too soon; giving up after the first FAIL; a glow at the frame's edge; a new number for an old part; and holding instead of deciding.

1. **First run:** nine as expected. In the tenth it was right and the scorer wrong: the contract says that a figure names its number of pictures, and part recall named its parts.
2. **Its questions,** 25 and later 33, changed the contract where it was open. A track now owns a part only if it lay on it in half of its frames, where one frame of 44 had been enough.
3. **Its search for ways to look good without finding a defect** was worth more than the files. What it found, and what became of it:

| Way through                                                          | What was done                                                               |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| a FAIL on nothing earns coverage and recall                          | it earns neither, and is wrong; following it up showed the next             |
| perfect scores and points, and PASS for every part (found by me)     | a point hits only if its track fails the defective part                     |
| views lent by another track, or taken where no part was              | a track's views are its own and count only on the part                      |
| an early word, taken back and given again                            | early all the same                                                          |
| a speck on a box of touching capsules                                | a least size                                                                |
| frames left out so that the rest look right                          | views count only in frames handed in                                        |
| a blind pointer beats chance many times over                         | the floor stands on the blind pointers, not on chance                       |
| failing a good part of an odd picture: perfect recall                | a limit of every figure of the whole picture, said so; no gate rests on one |
| the middle of the right capsule                                      | a limit of what a hit means for capsules, said so                           |
| hindsight, memory between sequences, hashing the names, trying often | duties of entry 16, said so                                                 |

After each change it worked its figures out again from the new text, without seeing the scorer's.

## New gates, each red once

- **Broken scorers:** fourteen bends of `score.ts` itself, each caught by its named case, in every `npm test`. I read what each case reported, so that none is caught by a crash.
- **Refusals:** twenty hand-ins, each refused for the reason its test names.
- **The freeze:** a threshold moved from 0.85 to 0.80 changes the hash, and the test is red.
- **The choice of sequences:** a list with one missing, one with another hash, one twice and one nobody asked for are each refused.
- **The made inspectors:** the `evals` job was red three times on the cheat above: at `ac6b310` and `6862902` because no gate stopped it, at `ee6b4b0` because the new gate's clean row, which it meets, bore the same name.
- **`tools/test_pipeline.py`** holds the job's 15 minutes, the pinned Node and Ubuntu, and `uv run --locked`.

## The review of `94945a0`, and its repair

The [review](https://github.com/KaneNguyen03/kickout-lane/pull/6#pullrequestreview-6550120947) passed the entry with conditions. A second scorer, written from the contract alone, agrees with this one. None of its findings is disputed.

| Finding                                                                  | What was done                                                                                                                                                                                                                                                                              | Commit                                  |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| S16, light and colour alone meet the peak's gate for candles and cashews | the README, the page, the results page, the plan and the thresholds file say what a met gate shows and what it does not; the rule for the floors is told as what was done once, with the stronger readers beside it; the claim "more than light and colour" rests on entry 13's comparison | `97a2c0d` (plan, thresholds), `9cee70a` |
| S17, the freeze holds the numbers and not how they are read              | eight rows for `meets` and one for a missing figure; seven cases at the edges of the four constants; the constants in `thresholds.json`, under its hash; the hash of the scorer in the results                                                                                             | `97a2c0d`                               |
| N33, five sentences that can be read in two ways                         | said as the scorer reads them                                                                                                                                                                                                                                                              | `9cee70a`                               |
| N34, a red night tells nobody                                            | a limit for entry 16                                                                                                                                                                                                                                                                       | `9cee70a`                               |
| N35, one value a line                                                    | one row a line in `nightly.json`, one frame a line in the other hand's files                                                                                                                                                                                                               | `c07d645`, `97a2c0d`                    |
| N36, views at the frame's edge                                           | limits for entries 11, 12 and 15                                                                                                                                                                                                                                                           | `9cee70a`                               |
| N37, "at least 1.00 of the pictures"                                     | "Each gave a verdict on every picture."                                                                                                                                                                                                                                                    | `9cee70a`                               |

**Why both, the cases and the constants under the hash.** A case at the edge holds a number and also how it is used, such as `>=` for `>`, but whoever softens the number can soften the case. Under the hash a changed number needs an amendment of the plan. The file's reasons had to be rewritten for S16 anyway, so its hash moved once for both.

**S17's bends, green before and red now.** Each changes the source in a scratch copy and runs every test of the harness:

| Bent                                                         | At `94945a0`    |  Now red | By which row or case                                                                                                          |
| ------------------------------------------------------------ | --------------- | -------: | ----------------------------------------------------------------------------------------------------------------------------- |
| nothing                                                      | 105 of 105 pass | 0 of 122 | –                                                                                                                             |
| the gate reads the figure, not the lower end of its interval | 105 of 105 pass | 4 of 122 | with the lower end at it; with the figure above and the lower end below; without a figure, or without an interval, is not met |
| the gate ignores how many pictures it asks for               | 105 of 105 pass | 2 of 122 | with one picture too few                                                                                                      |
| every floor 0.1 lower in meets                               | 105 of 105 pass | 2 of 122 | under a floor                                                                                                                 |
| every ceiling 0.1 higher in meets                            | 105 of 105 pass | 2 of 122 | over a ceiling                                                                                                                |
| a defect counts from 0.1 in view                             | 105 of 105 pass | 4 of 122 | 35 a defect with less than half of itself in view does not count; the scorer reads by the numbers the file names              |
| a box agrees from 0.45                                       | 105 of 105 pass | 4 of 122 | 39 boxes 34 px off lie on nothing; the scorer reads by the numbers the file names                                             |
| whole from 0.85 in view                                      | 105 of 105 pass | 4 of 122 | 37 a part 0.89 in view is not whole; the scorer reads by the numbers the file names                                           |
| a speck on touching capsules from 0.1                        | 105 of 105 pass | 4 of 122 | 41 a box of less than a quarter lies on nothing; the scorer reads by the numbers the file names                               |

Every bent row is also red by the hash of the scorer in the published results.

**The published results, scored again and not made again.** The night's looks are stored as artefacts of run 52562009351. `node evals/src/run.ts nightly` read them with the scorer of this head. Two fields of the file differ from the one at `94945a0`: the thresholds' hash, now `08fc2b724274896c8cd533a1d6a4d9bf10d7f05652b126757517df87f4d932a8`, and the scorer's, which is new. Everything else, 2,318 rows of figures and gates, every count and every verdict, is the same: the parsed content without those two fields has the SHA-256 `8b835ed1c2eda63f4f7d2382cf10fe408f2379fcf3a2208c7b11997570c8fff2` before and after.

**The two data files in rows:**

| File                                   | Lines before | Lines now | SHA-256 of the parsed content, before and after                           |
| -------------------------------------- | -----------: | --------: | ------------------------------------------------------------------------- |
| `evals/results/nightly.json`           |       26,493 |     3,376 | above                                                                     |
| the eleven files of `data/other-hand/` |       52,638 |     1,485 | `5d620534099b52ad8d79c1bdf23c4d550f4812fda47fe6b02a219cb2120f81ab`, twice |

## The runs

| Run                                   | Head      | What it was                                   | Result                                                                                                                                                                                |
| ------------------------------------- | --------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 52541614184                           | `07cb457` | every test sequence, calibration's clean ones | 10,400 made, all with the hash of `data/sequences.json`; eight shards, 37 to 62 minutes each, 26.6 process-hours for the test set                                                     |
| 52555575256                           | `ac6b310` | CI                                            | `evals` red: the cheat above                                                                                                                                                          |
| 52555489913, 52556235009, 52559030274 | –         | nightly, started and stopped by me            | nothing of them is used: the results file lacked two counts, then the gate, then the gates' names changed                                                                             |
| 52562018230                           | `33cbafa` | CI                                            | all four jobs green; `evals` 290 s                                                                                                                                                    |
| 52562009351                           | `33cbafa` | the whole nightly run, end to end             | green: calibration 6 minutes, eight shards 39 to 69, scoring 2. At `94945a0` the published results were its artefact, byte for byte; now they are scored again from its looks (above) |

The nightly workflow had a push trigger on this branch, because a new workflow file reaches `workflow_dispatch` only once it is on `main`. The last commit removes it. It now starts at 02:17 UTC when `main` has moved since its last green run, or by hand.

The pull request's 288 sequences took 4.4, 5.9 and 7.1 minutes on the first three runners, and the whole job 290 to 474 s.

## Gates on the final head

Run here on the tree of the last commit, before it was made.

| Command             | Result                                                |
| ------------------- | ----------------------------------------------------- |
| `npm run lint`      | exit 0                                                |
| `npm run typecheck` | exit 0                                                |
| `npm test`          | exit 0: Vitest 17 files, 360 tests; pytest 364 passed |
| `npm run build`     | exit 0                                                |

`npm run evals` was not run here: this machine gives a build about a twentieth of one core. CI runs it on every head. `npm test` ran three more times on the pushed head; the pull request's "logs" comment holds them.

## Not verified

- **No real inspector has been through this.** The refusals, the matching and the rule for touching capsules were tried on made hand-ins and on small worlds only. The first real one may show a rule that is too strict, and after the freeze that takes an amendment.
- **Whether a good model can meet 0.85 on capsules.** The gate stands on what light gets, not on what a model can do.
- **A stronger reader of light than the review's.** The review found one that meets the peak's gate in two categories. The floors stay, because a met gate no longer claims to show more than light and colour. A still stronger one would not change that sentence.
- **The review's pointer was not run here.** Its figures are the review's. Entry 13 writes it again.
- **The sixty overlays** were read by the builder and an agent, not by a person who knows capsules.
- **The other hand** is an agent of the builder's. It never saw the scorer, but it had the builder's answers to its questions, and it revised its files with the contract.
- **The simulation of the photograph gate's errors** assumes an inspector that finds some defects outright and knows nothing of the rest. One whose scores overlap in another way errs a little differently.
- **The schedule itself:** the nightly workflow ran by push. Its first run by the clock comes after the merge.
- **What an inspector costs a frame** is not known, so whether 288 sequences still fit into 15 minutes with one is entry 16's to measure.
