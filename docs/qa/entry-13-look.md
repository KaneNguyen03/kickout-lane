# Entry 13: the code of the one look at test

Written on 1 January 2027 (UTC), while the page and the rule were being read, in files of its own: `evals/src/verifier/look/`, `jobs/src/kickout_lane_jobs/verifier/frozen.py` and `network.py`, `jobs/backbone/src/kickout_lane_backbone/network.py` and `.github/workflows/look.yml`. Of what had been pushed before, only the list of choices in `.github/workflows/sequences.yml` has grown. **Test has not been looked at.**

## What it prints

The ten rows of "What one look at test prints" in [verifier.md](../verifier.md), as the third change of the rule left them, for each category, in one file, and nothing else. A test holds the names in the report to the rows of that table. The counting is the page's own: calibration and test go through the same functions of `figures.ts`, `verdicts.ts`, `hits.ts` and `learned.ts`. **A picture of test has no fold,** so it is told by what is frozen, and a picture that is not among those read stops the count. Tests hold both with made-up looks.

## When it refuses

Every command of it asks first, and for test it goes on only if all of this holds:

- The plan has the amendment "the verifier is frozen", and the amendment names **every file that the look reaches** with the hash that the file has now. The list is not kept by hand: it is followed from the three entry points through every import, in TypeScript and in Python, and the results, the statistics, the locks and the workflow are added to it. A new import is a file that the plan does not name, so it closes test.
- `evals/results/verifier/test.json` is not there.
- No earlier run has left scores or a report of test (`scores-of-test`, `look-at-test`). The first job asks GitHub for them, before anything of test is read.

Until the freeze there is no such amendment, and test stays closed.

## How it runs

1. **The first job** asks whether test may be read.
2. **16 jobs read,** four for each category. Light is read from `data/light-pointer.json` and the network from `data/network-….json`, whose hashes the refusal has checked. They print how far they are and no score. They upload nothing: what they read goes to the next job through the workflow's own cache, which no person can download.
3. **One job waits for all 16,** and only when all 3,392 files of all four categories are there does it upload them together, as `scores-of-test`, for 90 days.
4. **One last job counts,** from those scores, makes the whole report in memory, writes it once, uploads it as `look-at-test` and prints it.

## What it leaves behind when it breaks off

| It breaks off                | What is left                                                                                                            | What is done                                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| in the first job             | nothing: no picture of test was read                                                                                    | the cause is mended, and a changed file needs the freeze again                                      |
| while the pictures are read  | scores in the workflow's cache, which nobody can download; none printed, none uploaded                                  | the run is started again with the same hashes, and the log of looks says so                         |
| when the scores are gathered | the same, for they are uploaded whole or not at all                                                                     | the same                                                                                            |
| while the report is counted  | `scores-of-test`, whole, and no figure: the report is written once, and an error names a picture or a file and no count | "the look at test, counted again", from the same scores with the same hashes; nothing is read again |
| after the report is written  | the whole report, as `look-at-test` and in the log of the last step, which runs even if the upload fails                | **it was the look.** The first job refuses another                                                  |

There is no state with a part of the figures out.

## The network's statistics as files

The look prints both readers in all four categories, so there is a file for each: `data/network-candle.json`, `-capsules`, `-cashew` and `-pcb1`, learned from all of calibration's normal pictures and the fit, as the three questions left it. The means are kept in 32 bits, and so is the whitening, after 16 had been tried.

**Whether 16 bits are enough is decided by a limit that was set before the run:** on looks at the held-out fifth of the fit no score may differ from the exact one by more than 0.005 of itself, and the highest cell may move in at most 0.001 of the looks. Otherwise 32 bits are taken.

## The runs

| When                                                             | What                                                                                                 | What came of it                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 January 2027, 20:57 to 20:59 UTC, run 53198627803 at `4236375` | the statistics with the whitening in 16 bits, against the exact ones on looks at held-out good parts | **16 bits are not enough.** With a covariance for each cell some numbers are too large for them: candles lose the highest cell in 2,254 of 2,304 looks and capsules in 5,632 of 5,932. Cashews pass (none of 276 moved, 0.0002 apart), boards do not (1 of 624 moved). All four are written in 32 bits. |
| 1 January 2027, 21:00 to 21:02 UTC, run 53198967389 at `678ddb5` | the same in 32 bits                                                                                  | **Taken.** The highest cell moves in none of 2,304, 5,932, 276 and 624 looks (candles, capsules, cashews, boards), and no score is off by more than 0.00002 of itself. They are the four files in `data/`.                                                                                              |

**The trial,** written before it, 21:04 UTC. The whole look on calibration, with what would be frozen, to see that it runs through, that its report has the rows and no others, and how long it takes. **Its figures are of no worth and are printed nowhere:** setting, statistics and ratio have seen these pictures. Two of its counts can be held against the page all the same, since neither rests on what was learned: how many parts and looks there are.

That trial, run 53199425912 at `6075b39`, was stopped at 21:37 UTC, before any report: the reading had come back, and the code it ran was about to change. **It was made again** with the code after the third change, run 53203637384 at `4fa88ef`, 21:39 to 23:30 UTC, **and it ran through.** All 3,392 files came together before anything was uploaded, and the last job wrote the report once. It has the ten rows in their order for each category and no others. What it counts of is what the page counts of: the parts in all 51 rows of words, the looks at good and at defective parts under each condition, the looks that claim or do not claim 1.5, and the parts with at least six looks are the same numbers in all four categories. The longest of the 16 reading jobs took 94 minutes of the 340 that it may. Its figures are kept nowhere.

## Every gate of the look and of the mends red once

Each fault was planted alone, its tests were run, and the file was put back byte for byte. All 30 turn red, 21:59 UTC.

| Fault                                                 | In                                               | Red in                                                                     |
| ----------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| A changed file does not close test                    | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| A hash named in another amendment opens test          | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| A missing file does not close test                    | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| A second look is allowed                              | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| An unknown set is read                                | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| Python's imports are not followed                     | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| The core is not followed                              | `evals/src/verifier/look/frozen.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| The report has an eleventh row                        | `evals/src/verifier/look/report.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| Two rows of the report change places                  | `evals/src/verifier/look/report.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| A report is made of half the verdicts                 | `evals/src/verifier/look/report.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| A missing reading does not stop the report            | `evals/src/verifier/look/report.ts`              | `evals/src/verifier/look/look.test.ts`                                     |
| Another network is read                               | `evals/src/verifier/look/readers.ts`             | `evals/src/verifier/look/look.test.ts`                                     |
| Light is read where the network runs                  | `evals/src/verifier/look/readers.ts`             | `evals/src/verifier/look/look.test.ts`                                     |
| A picture of test gets a fold of calibration          | `evals/src/verifier/crops.ts`                    | `evals/src/verifier/learned.test.ts`                                       |
| A picture that nobody knows is passed over            | `evals/src/verifier/learned.ts`                  | `evals/src/verifier/learned.test.ts`, `evals/src/verifier/figures.test.ts` |
| The nearest part is taken for the defective one       | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| The same behind the machine                           | `evals/src/verifier/inspect.ts`                  | `evals/src/verifier/inspect.test.ts`                                       |
| The signs are read one look late                      | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| The looks are followed backwards                      | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| Parts with five looks are followed too                | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| A strange look counts for the sum                     | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| Looks that are missing at a size are not missed       | `evals/src/verifier/figures.ts`                  | `evals/src/verifier/figures.test.ts`                                       |
| Turned looks teach the ratio                          | `evals/src/verifier/learned.ts`                  | `evals/src/verifier/learned.test.ts`                                       |
| Bent boxes teach the ratio                            | `evals/src/verifier/learned.ts`                  | `evals/src/verifier/learned.test.ts`                                       |
| An interval on the page is changed by hand            | `docs/verifier.md`                               | `evals/src/verifier/page.test.ts`                                          |
| A sign in the answer is changed by hand               | `docs/verifier.md`                               | `evals/src/verifier/page.test.ts`                                          |
| Light keeps a hundredth of each number's own variance | `jobs/src/kickout_lane_jobs/verifier/pointer.py` | `jobs/tests/test_verifier.py`                                              |
| The whitening is turned over                          | `jobs/src/kickout_lane_jobs/verifier/network.py` | `jobs/tests/test_verifier_frozen.py`                                       |
| The network learns from spoiled frames unasked        | `jobs/src/kickout_lane_jobs/verifier/network.py` | `jobs/tests/test_verifier_frozen.py`                                       |
| Light reads every crop                                | `jobs/src/kickout_lane_jobs/verifier/frozen.py`  | `jobs/tests/test_verifier_frozen.py`                                       |

**Two were green at first.** The test behind the machine read a picture whose nearest part is never looked at, and the network's test had no spoiled and no small crops to choose between. Both tests see it now. A third, a reading of clean belts taken as none, was no fault, for the next line stops at the same thing; the one in the table takes its place.
