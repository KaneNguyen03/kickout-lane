# Entry 12: evidence and the state machine

Plan entry 12 (`docs/plan.md`, section 7), begun on 1 January 2027 (UTC) on Linux aarch64 with Node 26, on a machine shared with other agents, so no time on this page is a speed of the project.

## Three rules of entry 11 that only a hash held

The independent review of entry 11 (note N72) bent the tracker and its report in twenty ways. Three bends were red by the hash of the file and by nothing else. `evals/src/tracker/held.test.ts` holds them now; no frozen file changed. Each test was seen red under the reviewer's bend, one at a time, and green without it:

| Bend                                                                                            | Red                                                                                                  |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| a coasting track's box is not moved on (`core/src/track.ts`)                                    | a track without a box is said to be where its part has gone                                          |
| intervals by photographs and not by pairs (`evals/src/tracker/figures.ts`)                      | the intervals are drawn by pairs of photographs: one pair alone has no spread, though its two differ |
| the report asks no longer whether its shifts are those of its set (`evals/src/tracker/main.ts`) | the report refuses shifts that are not those of its set                                              |

Nothing of test was opened for these: the second test makes one pair of calibration's photographs, the third gives the report 200 shifts of calibration and one that is of no set.

## The log of looks

| When                                                             | What was looked at                                                                                                                                                                                                                                                                                                                                                                      | What it changed                                                                                                                                                            |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 January 2027, 06:20 to 07:06 UTC                               | **Calibration, clean, under severe drops and severe shake,** by a script outside the repository: the plan's rule with made scorers, on right and on bent boxes, at 30 frames a second, 74, 173 and 223 ms; how many views a quarter of the width leaves; SSIM on drawn parts.                                                                                                           | the page of design                                                                                                                                                         |
| 1 January 2027, 07:14 to 07:52 UTC, run 53105493290 at `0fdc2cd` | **Calibration, all 25 conditions, read on the runners:** the picture's shift, the gate's word and whether a movement is known, at 30 frames a second, 74, 173 and 223 ms; how alike two crops of a part are, clean and under the mild conditions.                                                                                                                                       | SSIM goes                                                                                                                                                                  |
| 1 January 2027, 07:55 to 08:25 UTC                               | **Calibration, all 25 conditions,** by the same script over that reading: coverage with a movement that is not known as a view and as none, how often each reason of a HOLD comes up, moderate motion without the quarter of a width. Then the drawn films.                                                                                                                             | a frame of no known movement is no view; "did not move" asks for a second without a quarter of the width, for it had been said of ten short pieces of tracks that did move |
| 1 January 2027, 08:52 to 08:56 UTC, run 53115587426 at `9ab16fe` | **Calibration, all 25 conditions, by the machine itself** on a GitHub runner: the report that the page's tables are made from. An earlier run, 53114846630 at `e1a1c6f`, was stopped before it gave anything, because the machine was changed (below).                                                                                                                                  | nothing                                                                                                                                                                    |
| 1 January 2027, 08:58 to 09:10 UTC                               | **Calibration, clean capsules,** by a script outside the repository: which numbers had looked at two capsules, beside the verdicts that entry 7's scorer calls early. At 30 frames a second on bent boxes 33 of 35 early ones and 180 of 1,791 others; at 173 ms 3 of 3 and 31 of 365, at 223 ms 4 of 4 and 36 of 454.                                                                  | the explanation in answer 7                                                                                                                                                |
| 1 January 2027, until 10:35 UTC                                  | **Calibration, clean, and drawn films,** by three people who had not seen the design, a fourth who tried to refute them, and the coordinator: 1,032 rows of the report counted again, the machine written anew from the page, and the points that the round of mends names.                                                                                                             | the five changes of the rule, the scorers, the first answer                                                                                                                |
| 1 January 2027, 10:41 to 11:10 UTC                               | **Calibration, all 25 conditions,** by a script outside the repository with the changed machine, each change on its own and all of them, the scorer that is always right on right boxes at the three rates.                                                                                                                                                                             | nothing: no condition moves                                                                                                                                                |
| 1 January 2027, 11:15 to 11:24 UTC, run 53130671478 at `78d92a0` | **Calibration, all 25 conditions, by the changed machine** on a GitHub runner.                                                                                                                                                                                                                                                                                                          | the tables of the page                                                                                                                                                     |
| 1 January 2027, 11:15 to 12:06 UTC                               | **Calibration, clean,** each change alone with every scorer; how far the gate's reach goes at 173 to 223 ms; the most views a part can have; the switch of entry 16; parts that cannot be decided; an eye that needs the defect in its crop; a box of a least size; words carried to another part. And drawn films, of boxes and pixel by pixel. All by scripts outside the repository. | what the page says to later entries                                                                                                                                        |
| 1 January 2027, 13:22 to 13:27 UTC                               | **Calibration, clean,** for the points of the independent review: the reach of the gate with its memory, what becomes of the "not sure" at 30 frames a second, a scorer that misses small defects, numbers under a box round two. And drawn films of a cashew at nine speeds. By scripts outside the repository.                                                                        | the sentences of the page and of entries 18 and 25                                                                                                                         |
| 1 January 2027, 14:00 to 14:10 UTC                               | **Drawn pictures and films,** nothing of calibration: the locator of entry 5 on eleven grounds with a drawn cashew, and the gate on five of them. By scripts outside the repository.                                                                                                                                                                                                    | the ground in entry 25 and in the advice                                                                                                                                   |

**Test** has not been looked at for this entry.

## The faults that were planted

Each was put into the code alone, the tests were run with a limit on memory and time, and the file was put back. All are red in a test that is named here; without them every test is green.

**The machine** (`core/src/evidence.ts`, `core/src/verdict.ts`), 64 faults at the code of `78d92a0`, after the round of mends. The number in front names the change of the rule that the fault undoes, whole or in part. No fault was missed. Before that round 46 had been planted: four of the first 44 were seen by no test. One got a test, for the other three the lines were taken out.

| The fault                                                | Tests that are red | The first of them                                                                          |
| -------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| 1. any four views are enough for a PASS                  | 1                  | passes a part on four views that speak for a good one, and not on three                    |
| 1. a part is thought to need any four views              | 1                  | needs four views before the first, and then the fewest that can bring either verdict       |
| 1. a ratio of nought speaks for a good part              | 2                  | passes a part on four views that speak for a good one, and not on three                    |
| 2. a quarter of the width from the last look alone       | 1                  | measures it from every view, and not from the last one alone                               |
| 2. a strange look keeps its place for good               | 1                  | keeps its place only until the next look                                                   |
| 3. a strange number asks no more                         | 4                  | is said on the third look that says so, and the number asks on after everybody else        |
| 3. a strange number asks like any other                  | 1                  | is said on the third look that says so, and the number asks on after everybody else        |
| 3. the crops of the strange ones are not counted off     | 1                  | is said on the third look that says so, and the number asks on after everybody else        |
| 3. a verdict with as many strange looks as views         | 2                  | gives no verdict while as many looks say that it is no known part as there are views       |
| 3. a verdict whatever the strange looks say              | 2                  | gives no verdict while as many looks say that it is no known part as there are views       |
| 3. the strange looks are not in what it needs            | 1                  | needs a view more than the looks that say that it is no known part                         |
| 3. the word of a strange number goes with its third view | 2                  | stands until there is a verdict, past the clock and past as many views                     |
| 3. the third strange look of a held number is not heard  | 1                  | is said of a number that the clock holds, too                                              |
| 4. the clock's reason is kept                            | 2                  | is said of a number that the clock holds, too                                              |
| 4. a hold ends with the first whole frame                | 1                  | asks the reason again while it holds the number, and once more when it leaves              |
| 4. it leaves with the reason it had                      | 1                  | asks the reason again while it holds the number, and once more when it leaves              |
| 5. boxes without an area agree                           | 1                  | lets no boxes without an area agree, wherever they lie                                     |
| 5. a part under 64 px is open                            | 1                  | takes no look that could not be a view, whoever gives it                                   |
| 5. a number that was not handed in stays open            | 1                  | takes no look that could not be a view, whoever gives it                                   |
| the ratio is not clipped                                 | 1                  | adds up ratios clipped to one and a half either way                                        |
| clipped at 2                                             | 1                  | adds up ratios clipped to one and a half either way                                        |
| log 9 in place of log 19                                 | 2                  | adds up ratios clipped to one and a half either way                                        |
| two agreeing boxes are enough                            | 10                 | fails a part on three views whose boxes agree, and not on two                              |
| three views are enough for a PASS                        | 13                 | passes a part on four views that speak for a good one, and not on three                    |
| any overlap is an agreement                              | 1                  | takes an agreement of 0.3 and not one under it                                             |
| an agreement asks for 0.5                                | 2                  | asks that the three agree by pairs, and not each with one of them                          |
| three that agree with one, not by pairs                  | 1                  | asks that the three agree by pairs, and not each with one of them                          |
| boxes of views for a good part count                     | 1                  | keeps no box of a view that speaks for a good part, nor of one that says nothing           |
| a verdict is not sticky                                  | 2                  | keeps a verdict until the other one's whole condition is met                               |
| the edge of the threshold, exclusive                     | 3                  | fails a part on three views whose boxes agree, and not on two                              |
| before its first view it needs three                     | 1                  | needs four views before the first, and then the fewest that can bring either verdict       |
| needs forget the boxes                                   | 1                  | needs four views before the first, and then the fewest that can bring either verdict       |
| a view after a tenth of the width                        | 4                  | asks for no crop until the part has moved by a quarter of its width                        |
| the way across only                                      | 1                  | takes a way down the picture as well                                                       |
| unknown movement is a view                               | 3                  | gives nobody a crop in a frame that is held, or of no known movement                       |
| a held frame is a view                                   | 2                  | gives nobody a crop in a frame that is held, or of no known movement                       |
| a part that is cut counts as whole                       | 5                  | holds a part three seconds after its first whole frame, and lets it go on                  |
| a part that is not found counts as whole                 | 1                  | names a cut, a small and a held part as the choice of crops does                           |
| a look twice in a frame                                  | 1                  | takes no look that could not be a view, whoever gives it                                   |
| any look is taken                                        | 1                  | takes no look that could not be a view, whoever gives it                                   |
| the clock from the first sight                           | 1                  | holds a part three seconds after its first whole frame, and lets it go on                  |
| no clock for a part never whole                          | 2                  | holds a part that was never whole three seconds after it was first seen                    |
| held after 2 s                                           | 2                  | holds a part three seconds after its first whole frame, and lets it go on                  |
| two strange looks                                        | 2                  | is said on the third look that says so, and the number asks on after everybody else        |
| strange though it has more views                         | 1                  | is not said while its looks are no more than the views                                     |
| a part with a verdict asks on                            | 2                  | says FAIL on the third view that agrees, and then asks for nothing                         |
| revised is never counted                                 | 1                  | is revised when the other one's condition is met, by looks that the caller gives of itself |
| revised counts a first verdict                           | 2                  | is revised when the other one's condition is met, by looks that the caller gives of itself |
| reasons: never whole is not told                         | 4                  | holds a part that was never whole three seconds after it was first seen                    |
| reasons: too small is not told                           | 2                  | too small, before anything that was seen of it                                             |
| reasons: too small in half of its frames                 | 1                  | names a cut, a small and a held part as the choice of crops does                           |
| reasons: small frames are usable                         | 1                  | names a cut, a small and a held part as the choice of crops does                           |
| reasons: strange after the gate                          | 2                  | is said of a number that the clock holds, too                                              |
| reasons: the gate's word never said                      | 4                  | asks the reason again while it holds the number, and once more when it leaves              |
| reasons: the gate's first word, not its most frequent    | 1                  | names a cut, a small and a held part as the choice of crops does                           |
| reasons: of two as frequent the later in order           | 1                  | names a cut, a small and a held part as the choice of crops does                           |
| reasons: movement not known never said                   | 1                  | movement not known, when fewer than four frames could be views                             |
| reasons: movement before four views                      | 3                  | asks the reason again while it holds the number, and once more when it leaves              |
| reasons: not sure never said                             | 3                  | asks the reason again while it holds the number, and once more when it leaves              |
| reasons: did not move never said                         | 2                  | asks the reason again while it holds the number, and once more when it leaves              |
| reasons: stood after half a second                       | 1                  | and not when it moved on after all, or stood for less                                      |
| reasons: stood is never undone                           | 2                  | is said of a number that the clock holds, too                                              |
| a number is not forgotten                                | 2                  | and not when it moved on after all, or stood for less                                      |
| leaving drops the verdict                                | 3                  | is kept through anything but the other one's whole condition                               |

**The counting** (`evals/src/evidence/`), 30 faults at `a02d61f`, none missed. Before the round of mends three of 18 were seen by no test at first and got one: the gate's word that is not heard, a picture that is covered by a FAIL on nothing, and the share of its boxes from which a number counts as one on nothing.

| The fault                                        | Tests that are red | The first of them                                                                                   |
| ------------------------------------------------ | ------------------ | --------------------------------------------------------------------------------------------------- |
| the gate's word is not heard                     | 1                  | is heard: a film that is too dark throughout gives no look and no verdict                           |
| unknown movement is told as known                | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| one crop more                                    | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| the end of the run is not told                   | 2                  | is refused by nobody, and every number leaves with one word                                         |
| a track's last frame keeps its old word          | 1                  | is refused by nobody, and every number leaves with one word                                         |
| stood is never said                              | 1                  | is refused by nobody, and every number leaves with one word                                         |
| a look at every track                            | 3                  | is heard: a film that is too dark throughout gives no look and no verdict                           |
| every draw is the first                          | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| on nothing if a tenth is                         | 1                  | a number is on nothing when more than half of its boxes are                                         |
| covered by a FAIL on nothing                     | 2                  | a FAIL that lies on no part covers nothing and is wrong                                             |
| untrue only of a PASS                            | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| the reasons are not counted                      | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| intervals by photographs, not pairs              | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| the good parts are taken for the defective ones  | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| failed good parts count as judged defective ones | 1                  | the page holds every row that the figures give                                                      |
| the draws are not kept apart                     | 2                  | come out again for the capsules at the phone's sum, on true boxes                                   |
| wrong by the look, not by the part               | 3                  | the ones that err by chance are drawn eight times, each time otherwise and each time the same again |
| a box on nothing is a good part                  | 3                  | the ones that err by chance are drawn eight times, each time otherwise and each time the same again |
| right less often than said                       | 2                  | one is right in 0.9 of the looks, each by itself                                                    |
| the one that is right in 0.8 claims 1.5          | 1                  | one that is right in 0.8 of the looks says log 4, and one errs in the same looks and claims 1.5     |
| the draws are all alike                          | 3                  | the ones that err by chance are drawn eight times, each time otherwise and each time the same again |
| the box wanders twice as far                     | 2                  | the page holds every row that the figures give                                                      |
| the box does not wander                          | 2                  | the ones that err by chance are drawn eight times, each time otherwise and each time the same again |
| a box on nothing at the same place each time     | 2                  | the ones that err by chance are drawn eight times, each time otherwise and each time the same again |
| nothing is known in nine tenths of the looks     | 1                  | a box on nothing is no known part, but for the four that are made to err there                      |
| the fastest runner in place of the slowest       | 1                  | the page holds every row that the figures give                                                      |
| a cell of the page                               | 1                  | the page holds every row that the figures give                                                      |
| a count of the report                            | 3                  | the page holds every row that the figures give                                                      |
| a time of the results file                       | 1                  | the page holds every row that the figures give                                                      |
| the hash of the machine that was timed           | 1                  | the time was taken with the tracker and the machine that are here                                   |

**Four that no test held,** found by the independent review at `de17b20` (note N81). Each has a test now, and each test was seen red once under its fault:

| The fault                                                          | Tests that are red | The first of them                                                                   |
| ------------------------------------------------------------------ | ------------------ | ----------------------------------------------------------------------------------- |
| a frame in which the part is under 64 px is none of known movement | 1                  | counts a frame in which the part is under 64 px among those whose movement is known |
| boxes outside the frame are handed in                              | 1                  | a box that lies outside the frame                                                   |
| a part without a view has a score of nought                        | 1                  | the score of a part that has no view yet                                            |
| a true defect's box may be as narrow as 0.01                       | 1                  | the true defect's box has no side under 0.05 of the part's                          |

Two lines of the core change nothing when they go, `Math.min(1, …)` in `mostThatAgree` and the `1` in `viewsNeeded`. They stay, for the core is closed.

## What was wrong on the way

1. **The plan's second way to a view would have done nothing on clean pictures and everything on noisy ones.** It was counted before the rule was written, on the runners: [evidence.md](../evidence.md), "A look, and when it is a view".
2. **"Did not move" was first told by the way a part had gone,** and came up ten times under severe drops for short pieces of tracks that did move. It asks now for a second in which the part is whole and has still not gone a quarter of its width since its last view.
3. **The rule was pushed in two parts.** Commit `c423e82` holds the page and its message names an amendment of the plan that it does not hold; `57639f5` holds it. Both lie before the code.
4. **The rule said "the fewest further views" and that would be three before the first view,** where entry 11 had decided four. The figures seen by then had been counted with four, and four stands.
5. **A switch was built that nothing needed:** whether a part with a verdict goes on asking. Its test showed that it put such a part before one without a verdict. It is the caller's now, and the machine refuses a look that could not be a view.
6. **The gate's word hid "not sure".** A part with four views that waver was told "blurred" for a single held frame. No test held the lines that did it; bending them showed it, and they are gone. The count on calibration was stopped and begun again on the mended machine.
7. **Bends that ran out of time were first taken for bends that no test sees.** The run says now when a test gave no result at all.
8. **The early verdicts on bent boxes were first put down to shared numbers by the picture:** 32 of 33 pictures had such a number, and so had 41 of the 67 others. Counted by the capsule it is 33 of 35 against 180 of 1,791, and that is what the page says.
9. **The first answer hid what an inspector is for.** It gave the wrong ones of all verdicts, and 206 of 2,437 parts are defective. Read by all three readers; the page starts with the defective parts now.
10. **One draw of a scorer was read as a finding.** 8 of 135 defective parts passed on bent boxes stood beside 2 of 131 on right ones, and eight draws show that it was luck.
11. **The scorer that was "right in 0.8" claimed 1.5,** which is more than it knows, and nobody had said so.
12. **The second crop was blamed for what its time does.** With one crop at the same 223 ms the cashews and boards lose the same.
13. **Figures that left out the page's own rule.** "At most 0.54 of the boards" counted frames of no known movement, in which nobody gets a crop.
14. **One example in the coordinator's list is not stopped by the change that names it:** a number with four good looks and three that say "not a known part" still passes. The words were built as they stand, and the page says so.
15. **The reckoning of the gate's reach left out its memory.** The gate knows a movement for half a second after the last one that it read. Without that, the coverage with two crops seemed to fall from 200 ms on, and the readers, who had it level to 212, were told that they were wrong. With it, it is level to 212 ms and gone at 216, as they had said.
16. **The advice how to draw a cashew named a least speed and no greatest.** At five widths a second and more whole ones mostly do not pass at 223 ms while broken ones still fail. Found by the independent review, before the clips were filmed.
17. **"More crops would not mend that" stood beside the figures that say they do.** Most parts that are "not sure" on a phone get a verdict at 30 frames a second.
18. **A shaking phone was named nowhere beside the word that it brings,** "movement not known".
19. **The ground that entry 25 was told to use hides the cashew from the locator.** "A fine, strong pattern" came from films that were given their boxes, so only the gate had been asked. Found by the closing look of the independent review. Counted again on drawn pictures: 0 to 2 of 20 found on five strong patterns, 20 of 20 among dark specks and beside a patterned strip, and 16 of 20 on the ground of this page's own films, which is nowhere as light as the cashew.

## The runs

| Run         | At        | What it gave                                                                                                                                             |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 53105493290 | `0fdc2cd` | the picture's shift, the gate's marks and whether a movement is known, for calibration's 10,000 sequences at four schedules, and how alike two crops are |
| 53114846630 | `e1a1c6f` | nothing: cancelled when the machine was changed                                                                                                          |
| 53115587426 | `9ab16fe` | `evals/results/evidence/calibration.json`, from the reading of the first                                                                                 |
| 53122342694 | `1b230db` | "time of the tracker" on eight runners, each frame worked with the choice of crops alone and with the verdicts: the times on the page                    |
| 53130671478 | `78d92a0` | `evals/results/evidence/calibration.json` of the changed machine, 1,512 rows                                                                             |
| 53130675146 | `78d92a0` | `evals/results/evidence/time.json`: the times of the changed machine on eight runners                                                                    |
