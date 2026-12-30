# The frame scheduler

Plan entry 9. The question: **when the inspector is slower than the camera, does it drop frames honestly, or does it show an old verdict on a new part?** On a line that is the one mistake nobody sees.

No inspector exists yet. The stages here are stand-ins with a cost that a test sets; no model is loaded, and nothing on this page says how fast a real one is.

## The answer

1. **It drops frames and says how many.** One frame waits and one is at work, never more. A newer frame replaces the waiting one, and each replaced frame is counted.
2. **A result is never shown on another picture.** The scheduler hands out a result only together with the picture it was made from, and with its age. After a second it hands out nothing, and says why.
3. **Drawn over the live video instead, it would show an old verdict on a new part,** within the plan's own time budget: at 220 ms, the phone's, 72 % of the boxes on capsules cover a neighbour more than their own capsule. So the picture and its boxes are drawn together, and the view of a slow device is late but true.

## How it works

```text
source ─▶ arrive ─▶ one frame waits ─▶ one frame at work ─▶ answer ─▶ on the screen, with its picture
            │             │                  │                 │
      missing, turned  replaced,       lost (3 s without    failed, or of before
      away             discarded       an answer)           the last change: not drawn
```

- **The scheduler is a plain function of what happened and when** (`core/src/schedule.ts`). It has no clock, no timer and no thread. The caller tells it that a frame arrived, that an answer came, that the page is hidden, that the source changed or ended, or only what time it is; it returns orders: work on this, let this picture go, restart the inspector, stop.
- **The same line runs in three places:** beside the page's own code (`onThisThread` in `core/src/line.ts`), in a worker (`site/src/line/worker.ts`), and on the evaluation's virtual clock (`play` in `core/src/virtual.ts`).
- **The answer carries the ticket of its frame.** Only the answer to the frame at work is taken. A second answer, a late one or one out of order is counted as a stray and changes nothing.
- **A new run starts** when the source changes, and when the page was hidden. The screen is cleared at once, the frame that waits is let go, the answer to the frame at work is not drawn, and the inspector is made anew, so that no track and no evidence of before meets a part of after.
- **A stage that throws** costs its frame; the reason is kept. **A stage that hangs** is given up after 3 s and the inspector is restarted; in a worker that ends the worker, which is the only cure for a loop without end. After three in a row the line stops and says "it hangs".
- **The clock may step back.** A result whose age would be negative is not shown, and a time that ran backwards is not counted.

### Every frame is accounted for

At every moment, whatever happened before:

> captured = replaced + discarded + waiting + working + finished + failed + lost

"Processed" is the last four together. Outside this sum stand three counts of frames that were never captured:

- **missing:** the source's own number jumped, so the frame never arrived. A camera skipped it, a sequence dropped it, or the page's thread was busy and the browser never offered it;
- **turned away:** it came while the page was hidden, after the end, after a stop, or with an old number;
- **strays:** answers that nobody waited for.

A frame that never arrived and a frame that came too late are two things. On the page's own thread a slow stage makes frames _missing_, because the browser cannot hand them over; in a worker the same stage makes them _replaced_. Chrome shows both (`site/line.test.ts`).

## Three sources behind one door

| Source                                   | Its number                                       | Its time                                                           |
| ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| the camera (`framesOfCamera`)            | `presentedFrames` of `requestVideoFrameCallback` | `captureTime` where the browser gives it, else the callback's time |
| a `<video>` (`framesOfVideo`)            | the same                                         | the callback's time                                                |
| the virtual clock (`play`, `arrivalsOf`) | the index in the sequence, with its gaps         | the index at 30 a second                                           |

- The same frames on the virtual clock give the same decisions, however long the machine takes over a stage: time passes only by the cost that the caller sets.
- **A `<video>` says "ended" before its last picture has been handed over.** The first version turned that picture away. The end now waits for the browser's next two draws.
- Asking a visitor for the camera, and stopping it, is entry 19's.

## The order of the steps

When the 95th percentile of the last 30 frames has been over the budget for 30 frames in a row, the line steps down. The time is the one a person sees: from the picture's capture to its answer, the wait included, the drawing not.

p95 of locator and crops on each of S1's eight runners, in ms, at 4× throttle on one thread, 200 frames a cell, every one of whose parts the locator found (four still VisA pictures; `docs/spikes/s1.md` says what they are and what they are not):

| Step                                          | a   | b   | c   | d   | e   | f   | g   | h   |
| --------------------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| 416 px, two crops                             | 87  | 77  | 85  | 132 | 129 | 87  | 113 | 123 |
| 416 px, one crop                              | 55  | 44  | 56  | 77  | 80  | 55  | 86  | 78  |
| 320 px, one crop                              | 49  | 35  | 48  | 66  | 76  | 47  | 77  | 66  |
| 256 px, one crop                              | 42  | 38  | 42  | 60  | 60  | 42  | 69  | 57  |
| left out: 416 px, one crop every second frame | 53  | 40  | 54  | 70  | 73  | 52  | 77  | 71  |

1. **Two crops a frame, locator at 416 px:** where every session starts.
2. **One crop a frame.** It saves the most, 27 to 55 ms, and costs no part its box. The tracks take turns (`takeTurns`, the one looked at longest ago first), so with two parts in view each is verified every second frame and no frame runs two crops.
3. **The locator at 320 px:** 3 to 12 ms more, and 2 more single capsules missed of 1,743.
4. **The locator at 256 px:** up to 16 ms more (on runner b 3 ms worse), and 3 more capsules. If this is over the budget too, the line stops and says "too slow".

**The verifier every second frame is left out.** After the second step it takes a crop from every other frame, but the frames that still have one set the p95. It saves 2 to 8 ms, less than the locator at 320 px on seven of the eight runners, and costs half of all looks at a part. The plan had it as the second of three steps.

**Going back up.** When the p95 stays under 60 % of the budget for five seconds, the line goes one step up. If that step then fails, it is tried again only after ten calm seconds, then twenty, and so on. A device that is over the budget at the first step and calm at the second tries the first again after 10, 25, 50, 95, 180 and 344 s of a ten-minute session, and not every ten seconds. Two slow frames in forty move nothing.

The budget is the caller's: 120 ms by default, the laptop's; the plan gives a phone 220.

## The clocks

- **Each stage is timed on its own** (`stage(name, run)` in `core/src/clock.ts`), by the clock that the caller hands in.
- **A run that cannot be measured is refused in words:** a clock that moves in steps above 0.1 ms, a hidden page, fewer than 30 frames, a stage with a negative time. Chrome's clock moves in steps of 0.1 ms on an ordinary page and of 0.005 ms on one that is isolated from other origins.
- **The first frame of an inspector stands apart** (`firstMs`), after a restart too. In Chrome it holds the start of the worker.
- The last 300 frames are kept, of the present run only.

## What somebody at the line might believe

Each is a made line on the virtual clock, or the truth of entry 6's sequences without their pixels.

**"The numbers move, so it sees everything."** Twenty seconds of camera, one stage of a fixed time, no steps down:

| Camera, stage        | Captured | Worked | Replaced | Shown a second | Age when shown, p95 | Oldest on the screen  |
| -------------------- | -------- | ------ | -------- | -------------- | ------------------- | --------------------- |
| 30 a second, 40 ms   | 600      | 501    | 99       | 25.1           | 73 ms               | 113 ms                |
| 60 a second, 40 ms   | 1200     | 501    | 699      | 25.1           | 57 ms               | 97 ms                 |
| 30 a second, 200 ms  | 600      | 101    | 499      | 5.0            | 233 ms              | 433 ms                |
| 60 a second, 200 ms  | 1200     | 101    | 1099     | 5.0            | 217 ms              | 417 ms                |
| 60 a second, 600 ms  | 1200     | 35     | 1165     | 1.7            | 617 ms              | 1000 ms, then nothing |
| 60 a second, 1200 ms | 1200     | 18     | 1182     | 0.0            | –                   | –                     |

A camera of 60 a second and a stage of 200 ms: 1,099 of 1,200 frames were never looked at. What is shown is 0.2 to 0.4 s old, and it says so. With a stage of 1.2 s nothing is shown at all, although the line works: every result is too old when it comes.

**"It got slow, but it adapts at once."** A stage that is fast for a minute and then slow, with the steps down of S1's proportions (1, 0.65, 0.56, 0.5):

| After a minute at 40 ms, two crops take | Steps down after      | Ends at                 | Oldest on the screen meanwhile |
| --------------------------------------- | --------------------- | ----------------------- | ------------------------------ |
| 100 ms                                  | no step               | 416 px, two crops       | 207 ms                         |
| 130 ms                                  | 4.1 s                 | 416 px, one crop        | 293 ms                         |
| 200 ms                                  | 6.2 s, 10.1 s, 13.6 s | 256 px, one crop        | 407 ms                         |
| 300 ms                                  | 9.3 s, 15.2 s, 20.2 s | "too slow" after 24.7 s | 607 ms                         |

It takes 4 to 25 s, because each step is judged on 30 frames and slow frames come slowly. Until then the age on the screen is the only thing that tells.

**"The box is on the part."** Boxes drawn over the live video, at the age of the result: the share of whole parts whose old box still lies on them (IoU of 0.5 or more), and the share whose old box covers a neighbour more than its own part. All 400 clean test sequences, every fifth frame:

| Category | 33 ms      | 67 ms      | 100 ms     | 120 ms     | 150 ms     | 220 ms     | 300 ms    |
| -------- | ---------- | ---------- | ---------- | ---------- | ---------- | ---------- | --------- |
| candle   | 100 %, 0 % | 100 %, 0 % | 93 %, 0 %  | 59 %, 0 %  | 24 %, 0 %  | 0 %, 10 %  | 0 %, 33 % |
| capsules | 97 %, 0 %  | 52 %, 1 %  | 13 %, 15 % | 3 %, 29 %  | 1 %, 45 %  | 0 %, 72 %  | 0 %, 81 % |
| cashew   | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 95 %, 0 %  | 42 %, 0 %  | 0 %, 0 %  |
| pcb1     | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 100 %, 0 % | 63 %, 0 % |

This is the mistake that nobody sees. It is why a result comes only with its own picture.

**"Every part was looked at."** The share of parts that get at least three whole looks, which a FAIL needs, and at least four, which a PASS needs, when the tracks take turns fairly. All 400 clean test sequences:

| Category | Parts a picture | 33 ms, two crops | 67 ms, two crops | 67 ms, one crop | 125 ms, one crop |
| -------- | --------------- | ---------------- | ---------------- | --------------- | ---------------- |
| candle   | 4.0             | 100 %, 100 %     | 100 %, 100 %     | 100 %, 100 %    | 100 %, 92 %      |
| capsules | 18.6            | 100 %, 100 %     | 100 %, 91 %      | 57 %, 16 %      | 5 %, 1 %         |
| cashew   | 1.0             | 100 %, 100 %     | 100 %, 100 %     | 100 %, 100 %    | 100 %, 100 %     |
| pcb1     | 1.0             | 100 %, 100 %     | 100 %, 100 %     | 100 %, 100 %    | 100 %, 100 %     |

**At S1's phone tier, one crop a frame at 8 frames a second, 5 % of the capsules can get a FAIL and 1 % a PASS.** The others go by as HOLD, however good the verifier is. S1 timed one and two crops and did not ask how many parts share them. Fair turns are the worst choice here: everybody gets one look and nobody gets three. Who gets the looks is a decision of entries 11 to 13; until then the phone's claim does not hold for capsules.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

The five tables come from `node evals/src/schedule/main.ts`, and a test holds this page to them.

## What later entries must know

- **Entry 10, the quality gate.** It is the first stage: `stage("gate", …)`. The frame before is the last one _worked_, not the last one captured; at 200 ms a stage it lies six frames back, so a frame difference has to be read against `task.at`. What it remembers belongs in the inspector that is made anew for each run. A page on its own thread can lose frames that no count of the camera shows.
- **Entry 11, the tracker.** `index` and `at` say how long the gap is. Coast by the clock and not by worked frames: ten of those are 0.33 s at 30 a second and 2 s at 5. Nothing is carried from one `run` to the next. `takeTurns` staggers the tracks; the table above says why fair turns are not enough for many parts.
- **Entries 12 and 13.** A verdict needs three or four looks, so who gets the crops decides who can get a verdict at all.
- **Entry 14, the verifier's export.** A frame asks for `rung.crops` crops, one or two, and that can change between two frames. Its head is timed inside the verifier's stage.
- **Entry 15, the locator.** `rung.width` is 416, 320 or 256 px and can change between two frames. Reading the cloth is part of its stage. The step to 256 px is the last one before the line stops.
- **Entry 16, the evaluation in Node.** `play` takes the frames, the inspector and a cost for each stage. A cost of nothing works every frame; a cost from S1 shows what is lost on a slow device. Print `missing` and `replaced` beside the coverage.
- **Entry 17, the browser runtime.** Load the runtime and the model before the first frame is sent: the 3 s of a hang count from there, and three hangs end the line. After a restart everything loads again. `inWorker` takes a function that starts a worker; the picture is handed over and comes back with the answer, so nobody else may keep it. Serve the page isolated, for the clock and for the threads. Give the phone's tier its own budget. "too slow" and "it hangs" stop the line until `change()`.
- **Entry 18, the replay inspector.**
  - **Draw the boxes on the picture that comes with them, never over the playing video.** Close it when `release` says so.
  - Show the age, and the words of an empty screen: nothing yet, hidden, too old, it failed, too slow, it hangs, the clock.
  - "Missing" and "replaced" are two numbers with two names.
  - `measured` gives the latency strip or the words of its refusal, and the first frame apart.
  - Parts that went by with too few looks belong in the count, as HOLD.

## What was not tried

- **A real inspector,** and what its stages do to the order of the steps.
- **A real camera.** Chrome's made one, a canvas and a recorded film were tried.
- **Firefox and Safari.** The sources need `requestVideoFrameCallback` and a 2D canvas off the screen.
- **The cost of copying every frame** off the video, most of which are then replaced.
- **A tab that the browser really hides:** the test changes what the page is told, and browsers also slow a hidden tab's timers.
