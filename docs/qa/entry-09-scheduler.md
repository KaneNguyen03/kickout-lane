# Entry 9: the frame scheduler

Plan entry 9 (`docs/plan.md`, section 7), built on 30 December 2026 (UTC) on Linux aarch64 with Node 26 and Playwright's `chrome-headless-shell` 1255, on a machine shared with other agents, so no time on this page is a speed of the project. [../scheduler.md](../scheduler.md) holds the answer; this log holds the order of the work and the evidence.

## The order of the work

1. **The properties first.** `evals/src/schedule/properties.ts` was written against the types alone, before there was a scheduler. The scheduler then held all fifteen on its first run. That proves little by itself, so the broken ones came next.
2. **Two of fifteen broken schedulers got through.** "Any answer drawn, whoever waits for it": the property sent the late answer when nothing was at work, where even the broken one ignores it. Now it comes while another frame is at work. "A time that ran backwards counted": the property looked at the steps only; now it looks at the recorded times too.
3. **The figures changed the scheduler once.** At first two slow frames in a full window moved a step, since the second of thirty is already the p95. The plan says "over budget for 30 frames", and now it means that. A property and a broken scheduler hold it.
4. **Chrome found one real fault** (below).
5. **Reading it once more found two holes,** each with a test that was red first: a `<video>` that ended just before the visitor changed to the camera ended the camera too, and a line that had stopped forgot why once the page had been hidden.

## The properties, and the schedulers that break them

`npx vitest run evals/src/schedule`. The first property plays 60 scripts of 400 random events each: frames with gaps, answers in and out of order, twice, or failed, hangs, a hidden page, a change of the source, its end, and a clock that jumps both ways. After every event it asks that one frame waits at most and one is at work at most, that the sum holds, that no picture is let go twice or while it is in use, that no more than three are kept, and that what is on the screen belongs to its picture and is no older than a second.

`broken.test.ts` bends the source of `schedule.ts` and `pace.ts`, loads it and asks for the property named for the fault. It runs in `npm test`.

| Broken scheduler                                                      | Caught by                          |
| --------------------------------------------------------------------- | ---------------------------------- |
| a mailbox that keeps the first waiting frame and turns the newer away | the newest frame waits             |
| a second frame given to a busy worker                                 | any order of events                |
| a replaced frame that nobody counts                                   | any order of events                |
| frames that never arrived counted as replaced                         | a frame that never arrived         |
| any answer drawn, whoever waits for it                                | an answer that nobody waits for    |
| the old source's answer drawn on the new one                          | a change of the source             |
| an inspector that is not told to forget                               | a page hidden for a minute         |
| a result that stays on the screen until the next one                  | what is on the screen says its age |
| the age counted from the answer and not from the frame                | what is on the screen says its age |
| a hung stage waited for without end                                   | a stage that hangs                 |
| the first frame among the others                                      | the first frame of the inspector   |
| the smaller locator before the single crop                            | over budget it steps down          |
| a step down at the first two slow frames                              | two hiccups move no step           |
| a step up that forgets that it failed                                 | it does not swing                  |
| a time that ran backwards counted                                     | a clock that steps back            |
| a picture let go while it is on the screen                            | any order of events                |

Bent once by hand, and red:

| Bend                                        | Red in                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| the inspector is kept from run to run       | `line.test.ts`, "carries nothing it knew of the old source to the new one" |
| a coarse clock is accepted                  | `line.test.ts`, "refuse a coarse clock…"                                   |
| the time of a stage given to the next       | `line.test.ts`, "show a planted 30 ms…"                                    |
| the track looked at last goes first         | `line.test.ts`, both tests of the turns                                    |
| a dropped frame of a sequence numbered away | `line.test.ts`, "knows a frame that a sequence dropped…"                   |
| a hung stage kept                           | `line.test.ts`, "gives a hung stage up…"                                   |
| the result drawn over the live video        | `site/line.test.ts`, four of six                                           |
| frames numbered by our own count            | `site/line.test.ts`, the video worked on the page                          |
| the page does not say that it is hidden     | `site/line.test.ts`, the visitor who hides the page                        |
| a hung worker is not replaced               | `site/line.test.ts`, "a worker that never answers…"                        |
| the source changes and nobody says so       | `site/line.test.ts`, the visitor who changes to the camera                 |

## The line in Chrome

`CHROME=<path> npx vitest run site/line.test.ts` serves `site/line-check/` and drives it over the DevTools protocol. Each picture carries its number in black and white cells. The stand-in inspector reads the number, and the page reads it again from the picture on the screen; the two must agree at every draw.

- **A `<video>`** (a canvas recorded in the page) to its end, worked in a worker and on the page's own thread; **a visitor who changes from the video to a camera** (a canvas at 60 a second), hides the page and comes back; **Chrome's own made camera** through `getUserMedia`; **a worker in a loop without end;** a throttle of 4 on the page's thread.
- **The fault it found.** The video's `ended` came before its last picture, which the line then turned away: 82 pictures let go where 81 were expected. `framesOfVideo` now waits for the browser's next two draws.
- **The first run on GitHub's runner was red** (52688819681), and rightly: the stand-in counted loops instead of time, so on a faster processor its 60 ms were 20, and no frame came too late. It waits by the clock now, and a fixed kernel of its own shows the throttle.
- **Two expectations of mine were wrong, not the line.** On the page's own thread nothing is ever "replaced", because the browser cannot hand frames over while a stage runs; they are "missing". And two frames in a row may carry the same number, when the canvas is captured twice before it changes.
- **Seen once and not asserted:** with a stage of 60 ms in the worker the live video ran up to 5 frames ahead of the result, with 150 ms up to 15. The clock moved in steps of 0.005 ms on the isolated page and 0.1 ms on an ordinary one. At a throttle of 4 the stage's median went from 1.6 to 6.4 ms on the page's thread.
- Without `CHROME`, and outside CI, the six tests are skipped, and Vitest says so.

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
