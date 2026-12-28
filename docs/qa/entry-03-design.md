# Entry 3: the design brief and the mock-ups

Plan entry 3 (`docs/plan.md`, section 7), run on 28 December 2026 (UTC) on Linux aarch64. Node 26, uv 0.13.13 and CPython 3.12.16 were used, each command under `nice -n 10`, on a shared machine with a load of 12 to 20. Mock-ups were rendered by Playwright's `chrome-headless-shell` (Chromium build 1255), headless, with a scratch profile, by its path. [docs/design/](../design/README.md) holds the design; this log holds the evidence.

## The closing review of entry 2

- **S7.** Plan section 1's "Claimed" column now claims a defect found only through the same photograph's parts and the heatmap's peak, and reports single-frame scores for comparison with papers. Section 4 now says which gated rows the pull-request subset applies; the interval at 0.90 is gone.
- **Notes 1 to 3** are limits in `docs/data.md`: the probe's written figures that no CI test holds, and the one probe the background's figure belongs to, under entry 7; the paired comparisons as differences of image-level error, under entry 16. Commit `b6a4d13`.

## The gates, green

| Command             | Exit | Result                                                                     |
| ------------------- | ---- | -------------------------------------------------------------------------- |
| `npm run lint`      | 0    | 34 s; both ESLint passes, Prettier, Ruff, the twin and the media gate pass |
| `npm run typecheck` | 0    | 15 s; mypy `Success: no issues found in 34 source files`                   |
| `npm test`          | 0    | 87 s; `Tests 189 passed (189)` and `344 passed`                            |
| `npm run evals`     | 0    | the same four lines                                                        |
| `npm run build`     | 0    | the placeholder page builds                                                |

## New gates, red on a planted fault

| Gate                                                  | Planted fault                                                                         | Red                                                                                                                                        | Green                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `tools/test_contrast.py`, every pair at its floor     | `--text-muted` set to `#8a9196` in the light scheme                                   | `assert ['text-muted …'] == []`, first item `text-muted on canvas: 2.78:1 in light`                                                        | `4 passed`                                |
| `tools/test_contrast.py`, the page matches the script | (the same run) the page is written only by `--write`                                  | —                                                                                                                                          | passed                                    |
| media gate, own pictures                              | the new tests on the old gate                                                         | `3 failed, 52 passed`: `this project-MIT` refused, a screenshot that names its VisA pictures refused, the repository's screenshots refused | `55 passed` once the pictures were listed |
| media gate, `shows`                                   | in the real allow list, `03-b-exits-1440-light.jpg` naming `data/unreviewed/desk.jpg` | `docs/design/screenshots/03-b-exits-1440-light.jpg: an image that is neither signed off … nor listed …`, exit 1                            | exit 0 after the list was put back        |

The four tests of the gate that guard VisA's pictures, signed-off files, a changed hash and a name at another path still pass.

## Looked at, and changed after the first version

Every screenshot was looked at, at both widths, before it was committed:

- **Inspector:**
  - Desktop: the trays left a gap under their headers, and the ledger's thumbnails collapsed to dots. The crops now sit under the header, one row of three, with the latest verdict at the foot.
  - Phone: a tag from a part outside the cropped view was clamped over #215. Only parts in view carry tags now, and the frame and example labels moved to the bottom.
  - Both: the stage's labels ran past its edge; their width now counts the letter spacing.
  - Both: Prettier's line breaks inside SVG text added a space that clipped "seen" and "PASS"; the tags now leave room for it.
- **Dark inspector:** extra crops made the exits taller than the stage and stretched the reason chips. Each tray now holds one row, and the chips keep their own height.
- **Direction A:** the readouts left half the bar empty and pushed the monitor down on a phone. They now fill the bar, and only two show on a phone.
- **Track ledger:** on a phone the decision came before the ledger. The ledger now follows the video, then the decision.
- **Latency strip:** none after the first version.
- **Make it worse:** on a phone, five tags overlapped at the top of the stage. Three remain, on parts away from the edge.
- **Scorecard:** the example "chance" values disagreed with the measured defect-to-part-box medians. They now sit near them (0.3 % to 0.7 %).
- **How it works, Live camera and States:** none after the first version.
- **The loop:** the brackets never changed colour, because the shared timeline did not reach pseudo-elements. It does now.

## Three people

- **On a train, with a phone and thirty seconds.**
  - They see the video in the first screen, four candles tagged PASS, FAIL and "3 views", and three counts under it.
  - The intro paragraph took four lines before the video. It is now one sentence: "Every part is followed frame by frame, then passed, kicked out, or set aside when the picture cannot settle it."
- **Someone who cannot tell red from green.**
  - The landing was rendered through a deuteranopia matrix (Machado, Oliveira and Fernandes, 2009). PASS and FAIL tags, brackets and tray tints turn the same olive.
  - The glyph's shape (circle with a tick, square with a cross), the word, the tray and the dashed defect box still tell them apart.
  - Changed: the three branches of the switch into the exits are now solid, dashed and dotted, not only green, red and yellow.
- **Someone who builds such systems and looks for the lie.**
  - "Verdict after 11 usable frames (0.37 s)" cannot hold beside a badge of 14 fps. It now reads 0.79 s, and the other times follow.
  - The latency note said the next step-down would halve the verifier's cadence, but the plan steps the locator down to 256 px first. The note now says so.
  - They missed what the review found: the exits' footers and reason chips carried no example mark, and committed-wrong stood without the background's figure. Round 2 below closes both.

## Sizes added

| What                                                |         Bytes |
| --------------------------------------------------- | ------------: |
| 20 screenshots (JPEG, quality 88)                   |     6,717,011 |
| `docs/design/loop.png` (APNG, 80 frames, 640 × 360) |     3,676,615 |
| Mock-up HTML and CSS                                | about 660,000 |
| Geist and Geist Mono (WOFF2)                        |        52,528 |
| Tokens, icon, scripts and documents                 | under 120,000 |

## Fonts and sources

- **Geist and Geist Mono.** Variable weight, latin subset, as Fontsource packages them from Vercel's `geist-font`, under the SIL Open Font Licence 1.1. Copyright 2024 The Geist Project Authors.
  - The files and their licence texts were copied from a local copy on this machine; nothing was downloaded.
  - Their exact upstream version was not read, because the WOFF2 name tables need Brotli, which is not installed.
- **No stock or generated picture.** Every photograph is from the test pack, under its CC BY 4.0 notice.

## Departures

1. **Screenshots are JPEG**, not PNG, to keep 20 full pages near 6.7 MB.
2. **The loop is an animated PNG at 10 frames a second and half size**, rendered from a CSS page. The page itself runs at full rate.
3. **`tools/allowed_media.json` joins `.prettierignore`.** Two tools write it with `json.dumps`, like `data/`. `docs/design/contrast.md` is written by `tools/contrast.py` and joins it for the same reason.
4. **Direction A has its own stylesheet with fixed graphite colours.** It is not recommended, so its colours are not tokens and are not in the contrast table.
5. **The mock-ups were written by a generator kept out of the repository.** The HTML is the record, and entry 18 builds the screens in React.

## Not verified

- **Rendering in Safari or Firefox, and on a real phone.** Every screenshot comes from headless Chromium on Linux.
- **Geist's exact upstream version.**
- **Whether every visitor reads "Set aside" as respectable.** No visitor has seen it.

## Round 2: the review of `b50c425`

The review (https://github.com/KaneNguyen03/kickout-lane/pull/3#pullrequestreview-6536228758) passed the design with five conditions and eight notes. Kane chose direction B, three exits, on 29 December 2026; it is recorded in `docs/design/brief.md` and at entry 3 of the plan. Direction A got no more work.

### Red, then green

| Point                     | Test                                                                    | Red                                                                                      | Green       |
| ------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------- |
| S1, the door              | `test_refuses_what_comes_through_the_door_of_this_project`, seven cases | on the old gate: `7 failed, 58 passed`                                                   | `65 passed` |
| S1, `shows` from the page | `test_each_picture_of_ours_names_what_its_page_shows`                   | one name taken out of `03-b-exits-1440-light.jpg`'s `shows`: `1 failed`                  | passed      |
| S5, lengths from tokens   | `test_the_mockups_take_every_length_from_the_tokens`                    | before the tokens: `Left contains 106 more items`, first `text-underline-offset: 0.2em;` | passed      |

The case that listed `this project` under `data/pack/` in the old licence test now expects a refusal, as S1 asks.

### The review's probes, now

| Probe                                                       | Now                                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------- |
| A camera frame under `data/unreviewed/`, `shows: []`        | refused: no picture of ours under `data/`                                    |
| A VisA picture without its notice, listed as ours           | refused: a picture of ours may not carry a VisA picture's bytes              |
| The same picture naming itself under `shows`                | refused, for the same reason                                                 |
| An SVG that embeds a VisA picture                           | refused: an SVG of ours may not embed a picture                              |
| An SVG with a script                                        | refused: an SVG of ours may not run a script                                 |
| A stranger's photograph listed as ours under `docs/design/` | not seen; named in rule 6 and in `docs/design/README.md`, left to the reader |
| An APNG with a hidden second frame                          | not seen; named the same way                                                 |

### What else changed

- **S2.** The loop's frame now carries "Photographs: VisA (Zou et al., ECCV 2022), CC BY 4.0", and it was rendered again.
- **S3.** "Make it worse" and the landing show coverage alone; the worse page adds coverage as the light falls (94, 83, 41, 9 %, examples). The scorecard's table puts "wrong when it decided" beside the background's measured figure, 0.72 to 0.86.
- **S4.** Each exit tray's footer and the reason chips carry the word "Example"; so do each of the scorecard's cards and tables. The README's sentence and this log's sentence that every figure was marked were not true, and now say what is.
- **S5.** `mockups.css` takes every length from the tokens. The tokens gained strokes, two spaces, sizes and a 4 px radius. The crop's label is 11 px, and the slider's handle is 24 px. `loop.css` and `station.css` keep their own lengths, as the README says.
- **N1.** Words a visitor would not know are gone from the pages of B:
  - "as plan section 1 asks", "entry 25", the script's name and "if the spike keeps it" are gone;
  - "glass to box" is "frame to box on screen", and "committed-wrong" is "wrong when it decided".
- **N4.** Counts move at each verdict, and crops join a tray only when their part leaves. The trays on the landing hold no part still on the stage. The ledger reads All 51 = 37 + 5 + 6 + 3, and the end of the replay reads 51. The loop's Passed goes 35 → 37 → 38, and each crop flies as its part leaves the belt.
- **The ledger's card** now ends with its rows, in both schemes.
- **Candles or capsules.** A capsule line was drawn on the landing and rendered beside the candles at both widths. Candles stay:
  - their defect, melted wax, is plain at 390 px, where the capsule's leak is a few pixels among twenty crowded brackets;
  - three photographs on the belt read as a moving line, where one capsule photograph covers the belt.
  - Capsules keep their green in the exits' crops and in "Make it worse".
- **N2, N3 and N5 to N8** are limits for entries 18 to 22 in `docs/design/README.md`, "What entries 18 to 22 must know".

### Pictures rendered again

`tools/design_shots.py shots` and `… loop` rendered:

- screenshots `03` to `20`, both schemes of the inspector included;
- `docs/design/loop.png`.

Direction A's `01` and `02` came out byte for byte the same.

## Round 3: the closing review of #3, closed in the first commit of entry 4

- **S4.** Both "Make it worse" panels and the worse page's bars carry the word "Example", and so do the phone's trays (beside the count) and the loading card. Screenshots `03` to `06`, `11`, `12`, `14`, `19` and `20` were rendered again.
- **S6.**
  - `tools/test_design_shots.py` now holds the list's pictures of ours equal to what `design_shots.py allow` writes. A 23rd entry listed by hand turned it red (`1 failed, 2 passed`).
  - An SVG of ours is parsed as XML. Two of the three new cases were red on the old pattern (`2 failed, 68 passed`): the namespaced script and the data address behind an entity. The third, an `on…` attribute, the old pattern already caught.
  - With the parse, all are green (`70 passed`). Rule 6 names a VisA picture changed by one byte, and a link, as left to the reader.
- **S7.** Below 48 rem the scorecard's numbers wrap again, so the background's figure stands in view beside the error on a phone.
- **N9 to N15** are one line each in `docs/design/README.md`, "What entries 18 to 22 must know". Plan entries 18 to 22 and the design row of `docs/README.md` now point there.
