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

| Commit    | What was pushed                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| `8a6f335` | S15                                                                                                          |
| `e393e88` | the contract, thirty cases and eight sums worked out by hand. No scorer existed                              |
| `07cb457` | the scorer, the baselines and the cheats; a pass over all 10,400 sequences                                   |
| `9b90ba7` | what another hand found; fourteen broken scorers                                                             |
| `00cc6d2` | the thresholds, frozen, with the plan's amendment                                                            |
| `ac6b310` | the pull request's run, the nightly run, the page, `compare`                                                 |
| `ee6b4b0` | the gate on early verdicts, after CI showed a cheat that met every gate; the thresholds frozen a second time |

**The thirty cases.** The scorer met all thirty on its first run. One of the eight sums was my own slip: the upper end of Wilson's interval for 180 of 200 is 0.9343, and I had written 0.9344; the plan's 0.934 stands. Case 12 was changed later, with the contract: a track that takes over a part needs four whole views of its own, so its PASS counts one frame later.

## Every look at test or calibration

No inspector exists, so no score of one could be seen. These are the looks at what readers that find nothing get. The first six used scratch scripts on the still photographs, the others the committed cheats on the moving frames.

| #   | UTC   | What was looked at                                                                                                                   | What it showed                                                                                                                           |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 13:12 | labels and boxes: which candle of four is defective, how many pictures hold a good and a defective part, both sets                   | places 6, 17, 17, 16 on calibration and 10, 13, 15, 14 on test; no place tells                                                           |
| 2   | 13:20 | 17 numbers of light, size and place, one at a time, within the photograph, candles and capsules, both sets                           | capsules: the 95th percentile of grey 0.71 and 0.83 (calibration, test). Candles: spread 0.71 and 0.51                                   |
| 3   | 13:26 | the light numbers with the defect's box blanked in every part                                                                        | capsules still 0.67 and 0.74                                                                                                             |
| 4   | 13:31 | a ridge on light, place and size, fitted on one set and tried on the other; seven blind pointers at four growths of the defect's box | tried on test and on calibration: candles 0.775 and 0.817, capsules 0.849 and 0.828. Brightest spot 0.30 of the capsule pictures of test |
| 5   | 13:48 | the ridge with the defect blanked; the pointers with the box grown by 1/56 of the part                                               | test and calibration: candles 0.66 and 0.75, capsules 0.70 and 0.72. Darkest spot 0.30 of PCB1's pictures in both sets                   |
| 6   | 14:22 | two steps: the part that light picks, then its middle, its brightest and its darkest spot                                            | capsules 0.26 and 0.30, candles 0.10 to 0.12. The middle of the right capsule lies on its defect in 0.71 and 0.63                        |
| 7   | 14:29 | sixty part-box overlays of test, by me and by an agent apart                                                                         | the table in `docs/evals/harness.md`                                                                                                     |
| 8   | 14:47 | the committed cheats on calibration's 400 clean sequences                                                                            | same photograph 0.84 and 0.86 and a peak of up to 0.36, on the pictures they learned from                                                |
| 9   | 15:33 | the committed cheats on test's 400 clean sequences                                                                                   | same photograph 0.71 and 0.81; no pointer over 0.22                                                                                      |
| 10  | 15:40 | none: the floors were set by the rule from looks 2 to 9 and frozen                                                                   | 0.85 and 0.30                                                                                                                            |
| 11  | 15:59 | the pull request's run in CI, 52555575256                                                                                            | one cheat met every gate (below)                                                                                                         |

**Met on one set and not on the other?** No cheat meets either gate on calibration or on test. The nearest is the reader of light on capsules, 0.86 on calibration, where it learned, with the lower end of its interval at 0.79. A candle's spread of grey is the clearest warning: 0.71 on calibration and 0.51 on test.

## The cheat that got through

CI run 52555575256, at `ac6b310`:

```
counts a frame twice across a gap: fails nothing
Error: counts a frame twice across a gap does not fail coverage, severe drops
```

It knows the truth and fills every dropped frame with the one before, so its verdicts come one to three frames too soon wherever a gap falls on a part's first whole views. The scorer threw those verdicts out, but enough sequences have no gap there that coverage stayed over 0.50. The gate was wrong and not the cheat. The share of pictures with an early verdict now has a gate of its own. The thresholds were frozen again, and the plan's amendment names the new hash.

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
- **The made inspectors:** the run in CI was red twice, on the cheat above.
- **`tools/test_pipeline.py`** holds the job's 15 minutes, the pinned Node and Ubuntu, and `uv run --locked`.
