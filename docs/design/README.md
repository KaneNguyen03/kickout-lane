# Design

Plan entry 3: the design brief, two directions for the replay inspector, the seven screens of plan section 6 in the recommended direction, the inspector's states, the tokens, a contrast check and a moving loop. Entries 18 to 22 build the real screens from them. Kane chose direction B on 29 December 2026. Every verdict, timing and score drawn here is an example until the first run: each panel, card, table and exit tray that holds one carries the word "Example", and headline figures add a dotted underline.

| File                                                 | What it holds                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [brief.md](brief.md)                                 | The visitor, the one idea, the two directions and the choice, type, colour, space and motion, how the verdicts differ without colour, doubt, revisions, marks on a photograph, the states, the words.                                                                                                                             |
| [contrast.md](contrast.md)                           | Every colour pair in both schemes, and every mark on the photographs, measured by `tools/contrast.py`.                                                                                                                                                                                                                            |
| [`site/src/tokens.css`](../../site/src/tokens.css)   | The tokens the site will import: both schemes, type, space, radius, motion with its reduced form, the two font faces.                                                                                                                                                                                                             |
| [`site/src/fonts/`](../../site/src/fonts)            | Geist and Geist Mono, variable, latin subset, each with its SIL Open Font Licence text.                                                                                                                                                                                                                                           |
| [`site/public/icon.svg`](../../site/public/icon.svg) | The icon: a lane that splits into three.                                                                                                                                                                                                                                                                                          |
| [mockups/](mockups)                                  | Ten pages of plain HTML. `mockups.css` (direction B) takes every colour, size, space and radius from the tokens, and `tools/test_design_shots.py` fails on a raw length there. `station.css` (direction A, not chosen) and `loop.css` keep their own lengths: A gets no more work, and the loop is one fixed 1280 × 720 artboard. |
| [screenshots/](screenshots)                          | 20 JPEG screenshots, listed below.                                                                                                                                                                                                                                                                                                |
| [loop.png](loop.png)                                 | An animated PNG, 8 s at 10 frames a second, 640 × 360: the loop, rendered from [mockups/loop.html](mockups/loop.html).                                                                                                                                                                                                            |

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
9. [Latency strip, desktop](screenshots/09-latency-1440-light.jpg): frame-to-box time of the last 300 frames against its budget, per-stage p50 and p95 against each stage's budget, and the step-down and dropped-frame events.
10. [Latency strip, phone](screenshots/10-latency-390-light.jpg).
11. [Make it worse, desktop](screenshots/11-worse-1440-light.jpg): Light at 24 %, capsules on HOLD "too dark", coverage down to 41 %, and coverage as the light falls; nothing there counts right or wrong.
12. [Make it worse, phone](screenshots/12-worse-390-light.jpg).
13. [Scorecard, desktop](screenshots/13-scorecard-1440-light.jpg): the sentence of plan section 1 first, then the two comparisons that look at the defect (same-photograph parts, the heatmap's peak against chance as unions). **The picture is older than its page:** it still says that light cannot win them (entry 20's line below). Whole-photograph figures stand beside the background's measured figure. Then behaviour under noise with coverage, devices, and real clips, of which there are none yet.
14. [Scorecard, phone](screenshots/14-scorecard-390-light.jpg).
15. [How it works, desktop](screenshots/15-how-1440-light.jpg): one frame's way through the pipeline with the plan's budget, the three exits' rules, the reasons for holding back, and the tiers.
16. [How it works, phone](screenshots/16-how-390-light.jpg).
17. [Live camera, before the permission, desktop](screenshots/17-camera-1440-light.jpg): the plan's words before the browser asks, Start and "Not now, keep the replay", and a cashew it knows.
18. [Live camera, phone](screenshots/18-camera-390-light.jpg).
19. [States, desktop](screenshots/19-states-1440-light.jpg): loading, too slow, no threads, camera refused, no part known, tab hidden, the end of the replay.
20. [States, phone](screenshots/20-states-390-light.jpg).
21. [The printed card](screenshots/21-card-1123-light.jpg): one A4 page, sideways, to print from [mockups/card.html](mockups/card.html) at 100 %. Six cashews of the pack, three good and three defective, on one dark field of 27.7 × 15.6 cm, with VisA's notice. Each is about 4.7 cm wide; `docs/spikes/g0-rule.md` has the reckoning. Entry 5 made it.

## The loop

[loop.png](loop.png) is rendered frame by frame from [mockups/loop.html](mockups/loop.html), a page of HTML and CSS keyframes on one 8-second timeline; open the page in a browser for the full-rate movement.

What happens: a photograph of four candles rides in from the left. Each candle's tag counts its views, one, two, three; the evidence gauge under #215 moves toward FAIL. At 4 s, #212 and #213 turn PASS, #215 turns FAIL with its defect boxed, and #214 follows at 4.6 s. Each verdict moves its count at once: Passed 35 → 37 → 38, Kicked out 4 → 5. As each part leaves the belt its crop slides into its tray, #215's kicked out. VisA's notice stands in the frame.

Drawn by hand: everything but the photograph. That is the boxes and their places, the views, the evidence, the verdicts, the moments they happen, the crops' paths and the counts. No model or tracker ran. The page takes its colours from the tokens, and the site will not use its CSS; entry 18 draws the real movement from real results.

## The pictures

All from the test pack, with the CC BY 4.0 notice wherever they are shown. They were chosen for a defect a visitor can see at the size shown:

- **`candle/anomaly-097`**: wax melted out of the bottom-right candle. It is the FAIL on the landing, the ledger and the loop.
- **`capsules/anomaly-059`**: a leaking, misshapen capsule. A kicked-out crop.
- **`candle/anomaly-068`**: extra wax on a rim. A kicked-out crop.
- **`cashew/anomaly-032`**: a cashew broken in its middle. The camera page's "what it knows".
- **Good parts** from `candle/normal-0029`, `candle/normal-0061` and `capsules/normal-022`. The latter is also dimmed and blurred by CSS for the HOLD crops and Make it worse.

The card shows `cashew/normal-016`, `-060` and `-074`, and `cashew/anomaly-012` (a piece missing), `-026` (a hole) and `-032` (a break).

PCB1 is not shown in the screens. Its print was read before choosing: "HC-SR04", "Vcc Trig Echo Gnd", "T", "R", and "LS2" under a missing transducer (041). There is no brand and no person. Its only role here is in the contrast measure (`pcb1/anomaly-013`).

## The media gate

The allow list `tools/allowed_media.json` now takes this project's own pictures: by path and SHA-256, with the source `this project` and the licence `MIT`, only under `docs/design/` and `site/public/`. It refuses one under `data/`, one with the bytes of a VisA picture, and an SVG that embeds a picture or runs a script. A screenshot or the loop names under `shows` each VisA picture it shows, every one of which must stand on the list, and `tools/test_design_shots.py` computes `shows` from each page and compares. Whose photograph a listed picture of ours is, and a hidden frame inside an animated picture, the gate does not see; that stays with the reader. `npm run dataset -- pack` keeps these entries when it writes the list again.

## What entries 18 to 22 must know

- **Words (entry 22).** No entry number, plan section, script name or plan term reaches page text. Say "frame to box on screen", not "glass to box", and "wrong when it decided", not "committed-wrong". A test that searches the built pages for such words would hold it.
- **Counts (entry 18).** Each verdict adds one to its exit at once; a crop joins its tray when the part leaves the stage. Test three things: the whole equals the exits plus the parts still collecting; each verdict adds one to its exit; a crop enters its tray only when its part leaves.
- **Image-level figures (entries 19 and 20).** "Make it worse" shows coverage alone, with coverage as the light falls; "wrong when it decided" stands only on the scorecard, beside the background's figure.
- **What a met gate shows (entry 20).** Screenshots 13 and 14 are out of date: they say "What shows that a defect was found" and "Only comparisons that the light and the cloth cannot win". The review of entry 7 showed the opposite: a pointer that knows only light and colour meets the peak's gate for candles and cashews. Entry 13's verifier meets it on test for candles alone, so the page may say of no other category that it points at the defect (the plan's amendment "what test took away"). The mock-up's text is changed; build from it and not from the pictures. The page says, in the words of the README's block: "A gate that is met shows that the defective part was ranked above its neighbours, or that the defect was pointed at and its part failed. It does not show that this took more than light and colour." Beside each of the verifier's two figures stands its difference to entry 13's light pointer, or light reader, on the same pictures, with its interval. Only that difference may carry "sees more than light and colour", and only as the third change of the rule in [verifier.md](../verifier.md) lays down: where the network runs, over the three levels, and by both figures. **Test closed it: no category may carry the sentence.** Where light is the verifier, its difference to the light pointer is nought by construction. What can stand beside it there is the network's difference to it, over clean, mild and moderate belts together ([verifier-test.md](../verifier-test.md)).
- **What the camera says it knows (entry 19).** The mock-up's caption under the pack's broken cashew reads "What it knows: cashews like this one, broken in the middle." Test took the claim that the verifier points at the defect of a cashew, so this sentence may not be built. Kane sees what stands there instead.
- **What the line shows (entry 18).** Kane decided on 2 January 2027: candles and cashews on the first screen, capsules for the visitor to choose. The mock-ups are older: the landing has capsules among the crops of its exits, and "Make it worse" shows capsules. For capsules the page says plainly that the network is of no use there yet, and for cashews that no claim stands. A cashew lies alone in its picture, so less of the tracking is seen at once than with four candles. On a phone the page says that neither capsules nor boards are inspected. Which pictures the line plays is open, with the question whether the page may use pictures of test. Kane sees the screen before it is merged.
- **What FAIL may say (entry 18).** The mock-ups label the exit "FAIL, with its defect boxed" and draw the box round "its defect". For candles alone may the label and the box say "defect", and for the whole inspector only if the candles' gates hold with the locator's boxes too. For the others the box is the place that the verifier found least like a good part.
- **"It holds back instead of guessing" (entries 18 and 22).** The landing and "Make it worse" say so as the light falls, and it may not be built as it stands. On test, before the light is so low that parts are held, more of the defective candles, cashews and boards that get a verdict are passed, and boards get more verdicts and not fewer (the plan's note at its demo script).
- **Focus, target size and screen readers (entries 18 and 22).**
  - Focus is drawn only for buttons and the slider's handle; the filters, chips, links and ledger rows need it too.
  - The handle is now 24 px; check every other target.
  - The ledger's crops need their track number in their label.
  - A revised verdict must say "revised from HOLD" in words, not only by a strike-through.
  - A verdict as it lands needs a polite live region.
- **States not drawn (entry 18).** The still frame with a play button under reduced motion, a model that fails to load, and the badge "WASM · 1 thread" of tier C.
- **Fonts (entries 18 and 21).** Ship the OFL texts beside the fonts in the build (18). Record Geist's upstream version and the source package's SHA-256 (21); the copyright lines name the italic source files, and the WOFF2 files hold no licence metadata.
- **The licence label.** A screenshot or the loop is listed as `MIT` for the drawing; the VisA photographs its `shows` names stay CC BY 4.0, with their notice.
- **What the media gate does not read (entry 21).** A picture inside a font passes, because the gate never classes a font as a picture.
- **Weight (whoever touches the loop next).** The loop is 3.7 MB for 8 s at 640 × 360; fewer frames or a palette would save most of it. Direction A's two screenshots stay in history.
- **The loop's credit (whoever touches the loop next).** It is 13 px on the artboard, so 6.5 px at the loop's 640 px; 22 px would keep it at the 11 px floor.
- **Every unit from tokens (entry 18).** The lengths test reads px, rem, em and ch only; let the site's own CSS check allow only tokens for every unit, and take the six raw line-heights of `mockups.css` from the leading tokens.
- **Two phrases (entries 20 and 22).** "Will come later, under its own sentence" names a sentence the visitor has not met, and "gate" is the build's word: say both in the visitor's words.
- **The background's figure in the noise table (entry 20).** It is an AUROC on the still photographs beside an error rate on moving sequences: name its measure and its pictures beside it, or give it in the error's own measure.
- **The phone's latency panel (entry 22).** Its value column is 3.5 rem, so "2.1 / 3.4 ms" breaks over two lines; give it room again.
- **Links in the media gate (entry 21).** The gate follows a symbolic link and git commits only its text; refuse mode `120000` in `git ls-files --stage`.
- **The SVG door's front step (entry 21).** The gate parses an SVG of ours only when its first character is `<`. An SVG that begins with a UTF-8 byte-order mark, or is written in UTF-16 with its mark, passes with a `<script>` that Chromium runs; and a `style` attribute or `<style>` element with `url(data:…)` draws a whole picture that the gate never sees. Parse every own `.svg` whatever its first byte, refuse `url(` in styles, and give each rule its own test, since each test today trips two rules at once.
- **The phone's noise table (entries 20 and 22).** With the numbers wrapping again, the fifth column, "Time to verdict p50 / p95", is out of view at 390 px with no sign that the table scrolls. It is one of the three rows that stay gated: show that it scrolls, or move the column.
