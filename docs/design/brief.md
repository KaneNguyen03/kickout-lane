# Design brief

Plan entry 3: the look that entries 18 to 22 build. The screens are in [mockups/](mockups), their pictures in [screenshots/](screenshots), the moving loop in [loop.png](loop.png) and [mockups/loop.html](mockups/loop.html); [README.md](README.md) lists them. Every verdict, timing and score drawn here is an example until the first run, and the design itself says so.

## The visitor

Someone who hires engineers for real-time vision, often on a phone, for about a minute.

- **In five seconds** they must see a line that moves, parts that are followed and judged, and an inspector that says "I cannot tell" when it cannot.
- **In thirty seconds** they should have seen four more things: a verdict is built over several frames; holding back has a named reason; the timings are measured on their own device; and coverage stands beside every error rate.

## The one idea: three exits

**Every part leaves by one of three exits: Passed, Kicked out, or Set aside.** The verdict becomes a place, not only a colour. Past the stage's right edge the lane splits into three trays. Each verdict adds one to its tray's count at once, and the part's crop joins the tray when the part leaves the stage. So the whole equals the three counts plus the parts still collecting.

- Setting a part aside gets a tray as large as the other two. That makes HOLD an answer, not an error.
- The idea stops at the tray. Parts do not fly, fall or bounce: a crop slides into its tray in 320 ms, or simply appears there under reduced motion.
- There is no conveyor art beyond seams and a direction mark on a dark belt. No factory, no robot, no 3D.
- The rest of each page is a calm document on a cool, light ground, so the photographs carry the colour.

## Two directions, and the choice

**Kane chose B, three exits, on 29 December 2026:** "Hướng B, ba cửa ra". Direction A stays below and in the mock-ups as what was considered; no more work goes into it.

- **A, Station** follows plan section 6: a graphite instrument panel with digital readouts, a monitor bezel with registration marks, a dense ledger, and console faders. It is honest and cheap to build. But the state lives in a table that must be read, the dark chassis looks like any monitoring dashboard, and on a phone the readouts come before the video.
- **B, Three exits** is what I would do without the plan: the lane and its three exits on a light page, with the dark stage the only dark object. Holding back reads at a glance, and the photographs stand out.
- **Recommended: B.** What it costs:
  - Entry 18 must draw the exits: a small crop per finished track, its count, and the reasons of the set-aside parts.
  - It needs a light and a dark scheme instead of one dark panel.
  - On a phone the exits take a row of space under the video.
- What A would cost instead: a dashboard that tells "decided over several frames" and "it held back" only to someone who reads its table.

## Type, colour, space, motion

- **Type.** Geist for words and Geist Mono for every number, ID and timing, both from one family under the SIL Open Font Licence. Together they weigh 52 KB, self-hosted in `site/src/fonts/`.
  - The monospaced figures keep a ledger's columns still while values change at 14 frames a second.
  - Sizes run from 11 to 32 px, plus one fluid headline. Reading text is 15 px at 1.55 line height; labels are 11 px caps in mono.
- **Colour.** A cool bench grey (`canvas` #eef0ec) and white panels, near-black ink, and a stage that is always near-black in both schemes, because the photographs need it. Each verdict has three roles: a strong colour for words, a fill for chips, and a tint for its tray.
  - Green means PASS, red means FAIL, and yellow means HOLD. Violet belongs only to "example".
  - On the stage, marks are drawn brighter (`mark-*`) over a dark halo, so they hold on wax and on black cloth alike ([contrast.md](contrast.md)).
- **Space.** A 4 px base in rem steps. The page is at most 1,440 px wide with a fluid gutter, and the stage fills what the 344 px exits column leaves.
  - Radius 2 px for the photographs, 6 px for chips, 8 px for controls and 14 px for panels.
  - One breakpoint at 768 px. Below it the video comes first, then the exits as three columns, then the ledger as chips.
- **Motion.** The durations are 90, 160, 320 and 560 ms, plus the belt's own 7 s crossing.
  - Ease-out curves move things in and an accelerating curve kicks things out. Motion only shows what happened: the belt, a count arriving, a crop entering its tray.
  - Under `prefers-reduced-motion` every duration but the 120 ms fades is zero, the replay waits on a still frame with a play button, and crops appear in their trays.

## Telling the verdicts apart without colour

Each verdict carries four signs; any one of them suffices.

| Verdict         | Shape       | Glyph            | Word                       | Place             |
| --------------- | ----------- | ---------------- | -------------------------- | ----------------- |
| PASS            | circle      | tick             | PASS, Passed               | top exit          |
| FAIL            | square      | cross            | FAIL, Kicked out           | middle exit       |
| HOLD            | diamond     | two bars (pause) | HOLD and its reason        | bottom exit       |
| still undecided | dashed ring | none             | the number of views so far | still on the belt |

- **At chip size** on a phone (12 px mono), the shape is drawn at 13 px and the word is always there.
- **On a moving part** the tag sits above the box, outside the part, and moves with it. Its shape and word survive motion blur, which a hue alone would not.
- **FAIL** adds a dashed box round the defect, inside the part's own brackets.

## How doubt looks, and a revision

- **Doubt.** A part on HOLD gets a yellow tag with its reason in words ("HOLD too dark", "HOLD out of view"), a tray of its own, and a count. The tray's footer adds the reasons up. Nothing on screen marks HOLD as a fault: no warning triangle, no red, no shake.
- **A revised verdict.** The old chip stays, dashed and struck through, beside the new one. The ledger row says when and why ("revised at frame 588: two sharp views outweighed the blurred ones"). A revision is shown, never hidden.

## Boxes, numbers and evidence on a photograph

- **Boxes are four corner brackets, not rectangles,** so the part's edge stays visible. Each bracket is drawn in two tones, its colour over a dark halo, and one of the two stands out from any picture.
- **The track number** sits in the tag with the verdict glyph, in mono: "#215 FAIL".
- **Evidence.** While a part is still collecting, a slim gauge sits under its box. It shows a line from PASS (left, −log 19) to FAIL (right, log 19), a marker for the total so far, and one dot per distinct view counted. Once the part is decided, the gauge goes and the tag says it all.
- **Only parts on the stage carry marks.** Parts that have left are in the trays and in the ledger.

## States

Each state is drawn in [mockups/states.html](mockups/states.html):

| State                           | What the stage shows                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Loading a model of up to 25 MB  | "Loading the models, 9.6 of 24.8 MB" with a bar, and the recorded trace plays meanwhile under its banner |
| Too slow a device (tier D)      | "This device is too slow to inspect live"; the banner says Recorded trace for the whole visit            |
| No WebAssembly threads (tier C) | Live, with the badge "WASM · 1 thread", 256 px and about 8 frames a second                               |
| Camera refused                  | "The camera was not allowed. Nothing was recorded. The replay keeps running", and no retry loop          |
| No part known                   | "Not a known part", in place of boxes                                                                    |
| Tab hidden                      | "Paused while this tab is hidden. The camera is off"                                                     |
| Replay at its end               | The last frame stays, with the exits' tallies, "Play again" and "Make it worse"                          |

## The words

- **The sentence of plan section 1** stands in full above the scorecard's synthetic results and in the caption under the replay.
- **One plain sentence where a figure stands:** "On VisA the background alone tells many faulty photographs from good ones." The scorecard follows it with the background's own figure (0.72 to 0.86 on the test split, measured), and the footer of every page with figures repeats it.
- **Never claimed:** a production line, a real camera, accuracy, or certification. Every page ends with "Trained on four VisA product types whose defects were made by hand. Not a certified inspection system."
- **Examples.** Every value no run has made yet is marked in the design itself. Its panel, card, table or exit tray carries the violet word "Example", so that a crop of any of them still says it. Headline figures and the reason chips add a dotted violet underline, and the stage says "Example frame · drawn by hand". The background's figures on the scorecard are real and carry no such mark.
