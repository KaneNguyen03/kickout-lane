# Entry 9: the frame scheduler

Plan entry 9 (`docs/plan.md`, section 7), built on 30 December 2026 (UTC) on Linux aarch64 with Node 26 and Playwright's `chrome-headless-shell` 1255, on a machine shared with other agents, so no time on this page is a speed of the project. [../scheduler.md](../scheduler.md) holds the answer; this log holds the order of the work and the evidence.

## The order of the work

1. **The properties first.** `evals/src/schedule/properties.ts` was written against the types alone, before there was a scheduler. The scheduler then held all fifteen on its first run. That proves little by itself, so the broken ones came next.
2. **Two of fifteen broken schedulers got through.** "Any answer drawn, whoever waits for it": the property sent the late answer when nothing was at work, where even the broken one ignores it. Now it comes while another frame is at work. "A time that ran backwards counted": the property looked at the steps only; now it looks at the recorded times too.
3. **The figures changed the scheduler once.** At first two slow frames in a full window moved a step, since the second of thirty is already the p95. The plan says "over budget for 30 frames", and now it means that. A property and a broken scheduler hold it.
4. **Chrome found one real fault** (below).
5. **Reading it once more found two holes,** each with a test that was red first: a `<video>` that ended just before the visitor changed to the camera ended the camera too, and a line that had stopped forgot why once the page had been hidden.

## After the review

The [review](https://github.com/KaneNguyen03/kickout-lane/pull/9#pullrequestreview-6556577366) at `25cc33a` passed with conditions, S30 to S34 and N50 to N55. For each finding the test came first and was red on that head.

| Finding                                           | Red before                                                                                                                                                          | Now                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S30, a result that was gone comes back at the end | "a minute-old result is back"; "the end outlives a hidden page"; in Chrome a camera pulled out kept its last verdict                                                | only the last captured frame's result stays; a page hidden after the end clears; a camera that is gone empties the screen and says "the source is gone"                                                                                                                                                                                                                                                     |
| S31, a jump is no new run                         | in Chrome the inspector's count of looks never began anew: one run where two were expected after a jump, one where more than two were expected in a film that loops | `seeking` starts a new run; an `ended` just before a jump no longer ends it                                                                                                                                                                                                                                                                                                                                 |
| S32, a word, a first frame and a hang of before   | "the new source is said to have failed"; by the bends below, the hang and the first frame                                                                           | an answer or a hang of an outdated frame changes no word and no count; `firstMs` begins anew with each run                                                                                                                                                                                                                                                                                                  |
| S33, three figures                                | 100 ms: no step at 100, a step at 99 and at 101. 200 ms: stays at 256 px, "too slow" at 199 and at 201                                                              | rows of 95 and 190 ms, which do the same one millisecond to either side; the stages have about 87 of 120 ms, held by a test; 24 to 29 % of the looks and 2 to 8 ms of the p95, counted again from S1's logs                                                                                                                                                                                                 |
| S34, seven bends that nothing caught              | all seven green                                                                                                                                                     | a property and a bend beside it for the first four and for `newer`; a stage of 3,001 ms on the virtual clock is given up; the log names the stage that threw                                                                                                                                                                                                                                                |
| N52, a throttle test that is red without a cause  | also here, more than once under load                                                                                                                                | films until there are 40 frames. Every check in Chrome now waits for what it needs to have happened, not for a time. The throttle is 20 and not 4: on a machine with ten times as much to do as it can, a throttle of 4 took the stage's median from 40 to 54 ms, and now and then Chrome's throttle does not take hold at all there, so this one test films again, up to four times, until the ratio holds |
| N53, N55 and the three readings; N50, N51, N54    | –                                                                                                                                                                   | on the page; the two examples there are files that run or are type-checked, and a test holds the page to them                                                                                                                                                                                                                                                                                               |

**More than the review asked.** Chrome hands over one picture of before after it has said `seeking`, at least when a film loops: 2.36 s into the film came after the jump to 0. `change()` alone would have let it into the new run. It is told by its place in the film. That rule had a hole of its own, found by reading it again: after a jump of less than one picture in a paused film the same picture comes once more, was taken for an old one, and the screen stayed empty (red in one run of three). Chrome sends such pictures only now and then, so the first bend that let one in stayed green there; `site/src/line/sources.test.ts` plays the three orders with a made video, and both bends are red.

**The tests in Chrome, ten times in a row, none red,** on two cores with 22 to 32 processes waiting for them. Before that they were red now and then, and each red one had a cause: films and cameras watched for a fixed time; a throttle that did not take hold; a worker that needed over 3 s to start, so that one hang ended the line (entry 17 is told); a stand-in worker of mine that hung on numbers it should have read; a jump in a paused film that hands over no picture (entry 18 is told).

**The rule for entry 11, tried by a second hand.** On calibration's 100 clean capsule sequences, 1,837 parts, one crop a frame at 8 frames a second, an eye that is always right. Fair turns 0.5 %; nearest first with ties by number 34 % (79, 16 and 2 % by thirds of the belt). By how "can still reach a verdict" is reckoned:

| Enough of these must remain | A part not looked at yet needs | Ties by lot | Ties to the one that leaves first |
| --------------------------- | ------------------------------ | ----------- | --------------------------------- |
| frames that will be worked  | 4                              | 35 %        | 35 %                              |
| frames that will be worked  | 3                              | 33 %        | 29 %                              |
| the camera's frames         | 4                              | 32 %        | 24 %                              |
| the camera's frames         | 3                              | 31 %        | 24 %                              |

The first trial here gave 29 %, the review's 35 %. The closing review laid the difference to the frames counted (N56); this trial counted worked frames from the start and differed in the second column. Both matter. For candles, 400 parts, "leaves first" gives 99 % or more in every row and the lot 93 %.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## After the closing review

The [closing review](https://github.com/KaneNguyen03/kickout-lane/pull/9#pullrequestreview-6561121161) at `556a4f1` passed with conditions, S35 to S38, N56 and N57.

| Finding                                                       | Red before                                                                                                                           | Now                                                                                                                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| S35, a film that loops switches "it hangs" and "too slow" off | "a film of 3.9 s that loops: it goes on after 19 hangs"; "0 steps down, not 3"; "every hidden second begins the calm anew"           | `jump()` beside `change()`; a jump, a loop and a hidden page keep the count of hangs, the window and the measured times; hidden seconds are not calm |
| S36, the throttle test forgives a wrong picture               | one wrong number planted in that test alone: green, by a second try                                                                  | no `retry`; it films again, up to four times, until the ratio holds, and judges every film. The planted number is red                                |
| S36, no test asks for lost answers                            | the worker's fourth answer dropped: the camera's test was green after 64 s in the review, and red here only because the wait ran out | `lost` is 0 in every check but the hang's; the dropped answer is red by its count                                                                    |
| S37, picture 0 in the new run                                 | "is sent to a place before it has shown anything…"                                                                                   | the exception for the same picture holds only once a picture has been taken                                                                          |
| S38, six bends that nothing caught                            | all six green                                                                                                                        | a property for each of the first three, an order in `sources.test.ts` for each of the others                                                         |

The mistake behind S35 was one of thought: what the line knows of the scene and what it knows of the device were emptied together. The times of the last 300 frames were too, which the review does not name; in a film of 3.7 s at 8 frames a second they would never have reached the 30 that a measurement asks for.

## The properties, and the schedulers that break them

`npx vitest run evals/src/schedule`. The first property plays 60 scripts of 400 random events each: frames with gaps, answers in and out of order, twice, or failed, hangs, a hidden page, a change of the source, its end, and a clock that jumps both ways. After every event it asks that one frame waits at most and one is at work at most, that the sum holds, that no picture is let go twice or while it is in use, that no more than three are kept, and that what is on the screen belongs to its picture and is no older than a second.

`broken.test.ts` bends the source of `schedule.ts` and `pace.ts`, loads it and asks for the property named for the fault. It runs in `npm test`.

| Broken scheduler                                                      | Caught by                              |
| --------------------------------------------------------------------- | -------------------------------------- |
| a mailbox that keeps the first waiting frame and turns the newer away | the newest frame waits                 |
| a second frame given to a busy worker                                 | any order of events                    |
| a replaced frame that nobody counts                                   | any order of events                    |
| frames that never arrived counted as replaced                         | a frame that never arrived             |
| any answer drawn, whoever waits for it                                | an answer that nobody waits for        |
| the old source's answer drawn on the new one                          | a change of the source                 |
| an inspector that is not told to forget                               | a page hidden for a minute             |
| a result that stays on the screen until the next one                  | what is on the screen says its age     |
| the age counted from the answer and not from the frame                | what is on the screen says its age     |
| a hung stage waited for without end                                   | a stage that hangs                     |
| the first frame among the others                                      | the first frame of the inspector       |
| the smaller locator before the single crop                            | over budget it steps down              |
| a step down at the first two slow frames                              | two hiccups move no step               |
| a step up that forgets that it failed                                 | it does not swing                      |
| a time that ran backwards counted                                     | a clock that steps back                |
| a picture let go while it is on the screen                            | any order of events                    |
| a frame with the number of the last one taken again                   | a frame with an old number             |
| hangs counted for the life of the line and not in a row               | three hangs end the line only in a row |
| the time a page was hidden counted towards a hang                     | three hangs end the line only in a row |
| a step up from a window that is not full                              | five calm seconds                      |
| any result brought back when the source ends                          | a result that was gone                 |
| a page that is not cleared when it is hidden after the end            | a source that ends                     |
| a camera pulled out that ends like a film                             | a source that is gone                  |
| a failure of the old source told of the new one                       | nothing of the old source              |
| a hang of the old source counted against the new one                  | nothing of the old source              |
| the count of hangs carried to the next source                         | nothing of the old source              |
| the first frame of the second run among the others                    | nothing of the old source              |
| a screen that hides how many frames are newer                         | what is on the screen says its age     |
| a film that loops forgives a dead worker                              | a film that loops and a page hidden    |
| a hang of a frame from before a jump not counted                      | a film that loops and a page hidden    |
| a film that loops empties the window of the steps                     | a film that loops steps down           |
| a film that loops throws its measured times away                      | a film that loops steps down           |
| a jump that revives a line that has stopped                           | a film that loops steps down           |
| a new source that does not revive a line that has stopped             | a film that loops steps down           |
| the hidden seconds counted as calm                                    | the seconds that a page is hidden      |
| a source that has ended and can no longer be gone                     | a source that is gone                  |
| the first frame after a restart among the others                      | the first frame of the inspector       |

Bent once by hand, and red:

| Bend                                        | Red in                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| the inspector is kept from run to run       | `line.test.ts`, "carries nothing it knew of the old source to the new one" |
| a coarse clock is accepted                  | `line.test.ts`, "refuse a coarse clock…"                                   |
| the time of a stage given to the next       | `line.test.ts`, "show a planted 30 ms…"                                    |
| the track looked at last goes first         | `line.test.ts`, both tests of the turns                                    |
| a dropped frame of a sequence numbered away | `line.test.ts`, "knows a frame that a sequence dropped…"                   |
| a hung stage kept                           | `line.test.ts`, "gives a hung stage up…"                                   |
| the result drawn over the live video        | `site/line.test.ts`, four of the six then                                  |
| frames numbered by our own count            | `site/line.test.ts`, the video worked on the page                          |
| the page does not say that it is hidden     | `site/line.test.ts`, the visitor who hides the page                        |
| a hung worker is not replaced               | `site/line.test.ts`, "a worker that never answers…"                        |
| the source changes and nobody says so       | `site/line.test.ts`, the visitor who changes to the camera                 |

Bent by hand for the review, and red as well:

| Bend                                                    | Red in                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| on the virtual clock a stage may take a third longer    | `line.test.ts`, "gives up a stage of 3001 ms…"                            |
| a stage that throws loses its name                      | `line.test.ts`, "names the stage that threw"                              |
| a jump inside the film that nobody tells                | `site/line.test.ts`, the visitor who drags the film; the film that loops  |
| a picture of before let into the run after a jump       | `site/src/line/sources.test.ts`, two of three; green in Chrome, see below |
| the same picture again, taken for an old one            | `site/src/line/sources.test.ts`, "is moved by less than a picture…"       |
| picture 0 taken for the last place before there was one | `site/src/line/sources.test.ts`                                           |
| a film that was left still tells of its jumps           | `site/src/line/sources.test.ts`                                           |
| the jump rule judges when nobody jumps                  | `site/src/line/sources.test.ts`                                           |
| a picture that was left out counts as the last place    | `site/src/line/sources.test.ts`                                           |
| a jump told as a new source                             | `site/src/line/sources.test.ts`                                           |
| an `ended` just before a jump that ends the new run     | `site/line.test.ts`, the visitor who drags the film                       |
| a camera pulled out that ends like a film               | `site/line.test.ts`, "a camera that is pulled out…"                       |

## The line in Chrome

`CHROME=<path> npx vitest run site/line.test.ts` serves `site/line-check/` and drives it over the DevTools protocol. Each picture carries its number in black and white cells. The stand-in inspector reads the number, and the page reads it again from the picture on the screen; the two must agree at every draw.

- **A `<video>`** (a canvas recorded in the page) to its end, worked in a worker and on the page's own thread; **a visitor who changes from the video to a camera** (a canvas at 60 a second), hides the page and comes back; **Chrome's own made camera** through `getUserMedia`; **a worker in a loop without end;** a throttle on the page's thread; and since the review **a visitor who drags the film back;** **a film that loops;** **a camera that is pulled out.**
- **The fault it found.** The video's `ended` came before its last picture, which the line then turned away: 82 pictures let go where 81 were expected. `framesOfVideo` now waits for the browser's next two draws.
- **The first run on GitHub's runner was red** (52688819681), and rightly: the stand-in counted loops instead of time, so on a faster processor its 60 ms were 20, and no frame came too late. It waits by the clock now, and a fixed kernel of its own shows the throttle.
- **Two expectations of mine were wrong, not the line.** On the page's own thread nothing is ever "replaced", because the browser cannot hand frames over while a stage runs; they are "missing". And two frames in a row may carry the same number, when the canvas is captured twice before it changes.
- **Seen once and not asserted:** with a stage of 60 ms in the worker the live video ran up to 5 frames ahead of the result, with 150 ms up to 15. The clock moved in steps of 0.005 ms on the isolated page and 0.1 ms on an ordinary one. At a throttle of 4 the stage's median went from 1.6 to 6.4 ms on the page's thread.
- Without `CHROME`, and outside CI, the nine tests are skipped, and Vitest says so.

## The attacks

The tables are in [../scheduler.md](../scheduler.md), "What somebody at the line might believe".

| Attack                                             | What came of it                                                                                                              |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| a camera of 60 a second and a stage of 200 ms      | 5 results a second, 0.2 to 0.4 s old, 1,099 of 1,200 frames replaced and counted                                             |
| a stage that is fast for a minute and then slow    | 4 to 25 s until the steps have settled; the age on the screen says so meanwhile                                              |
| two results in the wrong order                     | only the answer to the frame at work is taken; the other is a stray                                                          |
| a visitor who changes from the video to the camera | the screen is cleared at once, the old answer is let go, the inspector starts anew                                           |
| **boxes over the live video**                      | the mistake the entry asks about, inside the plan's own budget. So a result comes only with its picture                      |
| **many parts and one crop a frame**                | at S1's phone tier 5 % of the capsules get three looks and 1 % four. Not the scheduler's to solve; entries 11 to 13 are told |

## Gates

| Command                                              | Result                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| `npm run lint`, `npm run typecheck`, `npm run build` | exit 0                                                                          |
| `npm test`, with `CHROME` set                        | three times on the last head: the "logs" comment of the pull request holds them |

## Not verified

- **A real inspector, a real camera, Firefox, Safari, a phone.**
- **A tab that the browser itself hides.** The test changes what the page is told.
- **What it costs to copy every frame off the video.** At 60 a second most copies are thrown away.
- **The steps' proportions in the second attack** are S1's means at 4× throttle, not a model of any device.
- **Whether a second is the right age** after which nothing is shown, and three seconds the right wait for a hang. Both are choices; entry 24 has the first real device.
