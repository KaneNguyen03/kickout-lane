# Design

Plan entry 3: the design brief, two directions for the replay inspector, the seven screens of plan section 6 in the recommended direction, the inspector's states, the tokens, a contrast check and a moving loop. Entries 18 to 22 build the real screens from them. Every verdict, timing and score drawn here is an example until the first run; the design marks each one.

| File                                                 | What it holds                                                                                                                                                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [brief.md](brief.md)                                 | The visitor, the one idea, the two directions and the choice, type, colour, space and motion, how the verdicts differ without colour, doubt, revisions, marks on a photograph, the states, the words. |
| [contrast.md](contrast.md)                           | Every colour pair in both schemes, and every mark on the photographs, measured by `tools/contrast.py`.                                                                                                |
| [`site/src/tokens.css`](../../site/src/tokens.css)   | The tokens the site will import: both schemes, type, space, radius, motion with its reduced form, the two font faces.                                                                                 |
| [`site/src/fonts/`](../../site/src/fonts)            | Geist and Geist Mono, variable, latin subset, each with its SIL Open Font Licence text.                                                                                                               |
| [`site/public/icon.svg`](../../site/public/icon.svg) | The icon: a lane that splits into three.                                                                                                                                                              |
| [mockups/](mockups)                                  | Ten pages of plain HTML on `mockups.css` (direction B) and `station.css` (direction A), which take their colours, sizes, spaces and radii from the tokens.                                            |
| [screenshots/](screenshots)                          | 20 JPEG screenshots, listed below.                                                                                                                                                                    |
| [loop.png](loop.png)                                 | An animated PNG, 8 s at 10 frames a second, 640 × 360: the loop, rendered from [mockups/loop.html](mockups/loop.html).                                                                                |

## Screenshots

Phone screenshots are 390 CSS pixels wide at twice the density; desktop ones are 1,440 pixels wide at one. Each shows the whole page. `uv run python tools/design_shots.py shots --chrome <path to chrome-headless-shell>` renders them again, and `… loop --chrome …` renders the loop. `… allow` lists both, with the icon, on the media gate's allow list.

1. [Direction A, desktop](screenshots/01-a-station-1440-dark.jpg): the graphite station, with readouts across the top, the monitor with registration marks, the dense ledger, latency as segment bars, and console faders.
2. [Direction A, phone](screenshots/02-a-station-390-dark.jpg): two readouts, then the monitor; the ledger drops two columns.
3. [Direction B, the landing with the replay running, desktop](screenshots/03-b-exits-1440-light.jpg): four candles on the stage. #215 is FAIL with its melted wax boxed, #214 is collecting at 3 of 4 views, and #211 is on HOLD, partly out of view. The three exits count 37, 5 and 6 with their crops.
4. [The same, phone](screenshots/04-b-exits-390-light.jpg): the video first, cropped to the current photograph; then the exits as three columns, then the ledger as chips.
5. [The inspector in the dark scheme, desktop](screenshots/05-b-exits-1440-dark.jpg): the same roles on near-black; the stage is unchanged.
6. [The same, phone](screenshots/06-b-exits-390-dark.jpg).
7. [Track ledger, desktop](screenshots/07-ledger-1440-light.jpg): the ledger with its filters beside the stage, and how #215 was decided. Eight frames show which views counted, and a chart shows the evidence crossing log 19 at the third view.
8. [Track ledger, phone](screenshots/08-ledger-390-light.jpg): the video, then the ledger as chips, then the decision.
9. [Latency strip, desktop](screenshots/09-latency-1440-light.jpg): glass-to-box time of the last 300 frames against its budget, per-stage p50 and p95 against each stage's budget, and the step-down and dropped-frame events.
10. [Latency strip, phone](screenshots/10-latency-390-light.jpg).
11. [Make it worse, desktop](screenshots/11-worse-1440-light.jpg): Light at 24 %, capsules on HOLD "too dark", coverage down to 41 %, and committed-wrong beside it.
12. [Make it worse, phone](screenshots/12-worse-390-light.jpg).
13. [Scorecard, desktop](screenshots/13-scorecard-1440-light.jpg): the sentence of plan section 1 first, then what shows a defect was found (same-photograph parts, the heatmap's peak against chance as unions). Whole-photograph figures stand beside the background's measured figure. Then behaviour under noise with coverage, devices, and real clips, of which there are none yet.
14. [Scorecard, phone](screenshots/14-scorecard-390-light.jpg).
15. [How it works, desktop](screenshots/15-how-1440-light.jpg): one frame's way through the pipeline with the plan's budget, the three exits' rules, the reasons for holding back, and the tiers.
16. [How it works, phone](screenshots/16-how-390-light.jpg).
17. [Live camera, before the permission, desktop](screenshots/17-camera-1440-light.jpg): the plan's words before the browser asks, Start and "Not now, keep the replay", and a cashew it knows.
18. [Live camera, phone](screenshots/18-camera-390-light.jpg).
19. [States, desktop](screenshots/19-states-1440-light.jpg): loading, too slow, no threads, camera refused, no part known, tab hidden, the end of the replay.
20. [States, phone](screenshots/20-states-390-light.jpg).

## The loop

[loop.png](loop.png) is rendered frame by frame from [mockups/loop.html](mockups/loop.html), a page of HTML and CSS keyframes on one 8-second timeline; open the page in a browser for the full-rate movement.

What happens: a photograph of four candles rides in from the left. Each candle's tag counts its views, one, two, three; the evidence gauge under #215 moves toward FAIL. At 4 s, #212 and #213 turn PASS, #215 turns FAIL with its defect boxed, and #214 follows at 4.6 s. Then #215's crop is kicked into the Kicked-out tray (4 → 5), and two passed crops slide into Passed (35 → 37).

Drawn by hand: everything but the photograph. That is the boxes and their places, the views, the evidence, the verdicts, the moments they happen, the crops' paths and the counts. No model or tracker ran. The page takes its colours from the tokens, and the site will not use its CSS; entry 18 draws the real movement from real results.

## The pictures

All from the test pack, with the CC BY 4.0 notice wherever they are shown. They were chosen for a defect a visitor can see at the size shown:

- **`candle/anomaly-097`**: wax melted out of the bottom-right candle. It is the FAIL on the landing, the ledger and the loop.
- **`capsules/anomaly-059`**: a leaking, misshapen capsule. A kicked-out crop.
- **`candle/anomaly-068`**: extra wax on a rim. A kicked-out crop.
- **`cashew/anomaly-032`**: a cashew broken in its middle. The camera page's "what it knows".
- **Good parts** from `candle/normal-0029`, `candle/normal-0061` and `capsules/normal-022`. The latter is also dimmed and blurred by CSS for the HOLD crops and Make it worse.

PCB1 is not shown in the screens. Its print was read before choosing: "HC-SR04", "Vcc Trig Echo Gnd", "T", "R", and "LS2" under a missing transducer (041). There is no brand and no person. Its only role here is in the contrast measure (`pcb1/anomaly-013`).

## The media gate

The allow list `tools/allowed_media.json` now takes this project's own pictures: by path and SHA-256, with the source `this project` and the licence `MIT`. A screenshot or the loop that shows VisA's pictures names each of them under `shows`, and the gate refuses it unless every one named stands on the same list as a VisA picture. `npm run dataset -- pack` keeps these entries when it writes the list again.
