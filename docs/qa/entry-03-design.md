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
  - What they did not find: a number without its example mark, apart from the background's measured figures on the scorecard, which carry their sample size and probe.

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
