# Contrast of the design tokens

Written by `uv run python tools/contrast.py --write` from [`site/src/tokens.css`](../../site/src/tokens.css) and the test pack's pictures; `tools/test_contrast.py` fails when this page and the script disagree or when a pair falls below its floor. Ratios use the WCAG 2.2 relative-luminance formula and are rounded down. Text needs 4.5:1; boxes, chip edges, control borders and the focus ring need 3:1 (WCAG 2.2, 1.4.3 and 1.4.11).

## Tokens, in both schemes

| Foreground on background | Used for | Floor | Light | Dark |
| --- | --- | --- | --- | --- |
| `text` on `canvas` | body text and headings on the page | 4.5:1 | 15.85:1 | 15.92:1 |
| `text` on `surface` | text on panels | 4.5:1 | 17.55:1 | 14.86:1 |
| `text` on `raised` | text on cards and controls | 4.5:1 | 18.18:1 | 13.81:1 |
| `text` on `sunken` | text in wells and table heads | 4.5:1 | 14.30:1 | 16.46:1 |
| `text-muted` on `canvas` | secondary text on the page | 4.5:1 | 6.83:1 | 8.21:1 |
| `text-muted` on `surface` | secondary text on panels | 4.5:1 | 7.56:1 | 7.66:1 |
| `text-muted` on `raised` | secondary text on cards | 4.5:1 | 7.83:1 | 7.12:1 |
| `text-muted` on `sunken` | secondary text in wells | 4.5:1 | 6.16:1 | 8.49:1 |
| `on-inverse` on `inverse` | primary buttons, the mode banner | 4.5:1 | 16.62:1 | 15.28:1 |
| `pass` on `surface` | the word PASS and its tick on panels | 4.5:1 | 5.93:1 | 8.55:1 |
| `pass` on `canvas` | the word PASS on the page | 4.5:1 | 5.36:1 | 9.16:1 |
| `text` on `pass-tint` | text in the Passed exit | 4.5:1 | 15.31:1 | 13.43:1 |
| `pass` on `pass-tint` | the Passed exit's label | 4.5:1 | 5.17:1 | 7.72:1 |
| `on-pass` on `pass-fill` | a PASS chip | 4.5:1 | 6.15:1 | 9.12:1 |
| `fail` on `surface` | the words FAIL and kicked out on panels | 4.5:1 | 5.95:1 | 7.06:1 |
| `fail` on `canvas` | the word FAIL on the page | 4.5:1 | 5.38:1 | 7.56:1 |
| `text` on `fail-tint` | text in the Kicked-out exit | 4.5:1 | 14.61:1 | 14.47:1 |
| `fail` on `fail-tint` | the Kicked-out exit's label | 4.5:1 | 4.95:1 | 6.87:1 |
| `on-fail` on `fail-fill` | a FAIL chip | 4.5:1 | 6.17:1 | 7.71:1 |
| `hold` on `surface` | the words HOLD and set aside on panels | 4.5:1 | 6.67:1 | 9.95:1 |
| `hold` on `canvas` | the word HOLD on the page | 4.5:1 | 6.03:1 | 10.66:1 |
| `text` on `hold-tint` | text in the Set-aside exit | 4.5:1 | 15.86:1 | 13.22:1 |
| `hold` on `hold-tint` | the Set-aside exit's label | 4.5:1 | 6.03:1 | 8.85:1 |
| `on-hold` on `hold-fill` | a HOLD chip | 4.5:1 | 9.80:1 | 10.39:1 |
| `example` on `surface` | the word Example on panels | 4.5:1 | 6.46:1 | 8.46:1 |
| `example` on `example-tint` | an example value's tag | 4.5:1 | 5.67:1 | 7.79:1 |
| `text` on `example-tint` | an example value | 4.5:1 | 15.41:1 | 13.67:1 |
| `on-stage` on `stage` | text on the stage | 4.5:1 | 17.36:1 | 17.36:1 |
| `on-stage-muted` on `stage` | secondary text on the stage | 4.5:1 | 9.95:1 | 9.95:1 |
| `on-stage` on `belt` | text on the belt | 4.5:1 | 15.84:1 | 15.84:1 |
| `on-stage-muted` on `belt` | secondary text on the belt | 4.5:1 | 9.08:1 | 9.08:1 |
| `on-stage-example` on `stage` | the word Example on the stage | 4.5:1 | 9.26:1 | 9.26:1 |
| `on-stage-example` on `mark-halo` | the stage's example label | 4.5:1 | 9.32:1 | 9.32:1 |
| `on-tag-seen` on `tag-seen` | a track's tag while it is collecting | 4.5:1 | 16.33:1 | 16.33:1 |
| `on-tag-pass` on `tag-pass` | a PASS tag on the stage | 4.5:1 | 10.15:1 | 10.15:1 |
| `on-tag-fail` on `tag-fail` | a FAIL tag on the stage | 4.5:1 | 8.59:1 | 8.59:1 |
| `on-tag-hold` on `tag-hold` | a HOLD tag on the stage | 4.5:1 | 11.70:1 | 11.70:1 |
| `line-strong` on `canvas` | control borders, slider tracks on the page | 3:1 | 3.84:1 | 4.21:1 |
| `line-strong` on `surface` | control borders on panels | 3:1 | 4.26:1 | 3.93:1 |
| `line-strong` on `raised` | control borders on cards | 3:1 | 4.41:1 | 3.65:1 |
| `focus` on `canvas` | the focus ring on the page | 3:1 | 5.84:1 | 9.07:1 |
| `focus` on `surface` | the focus ring on panels | 3:1 | 6.46:1 | 8.46:1 |
| `hold` on `surface` | the 1 px border that edges a HOLD chip | 3:1 | 6.67:1 | 9.95:1 |
| `pass-fill` on `surface` | a PASS chip's edge on panels | 3:1 | 5.93:1 | 8.55:1 |
| `fail-fill` on `surface` | a FAIL chip's edge on panels | 3:1 | 5.95:1 | 7.06:1 |
| `mark-seen` on `mark-halo` | a box's two tones, collecting | 3:1 | 19.46:1 | 19.46:1 |
| `mark-pass` on `mark-halo` | a box's two tones, PASS | 3:1 | 10.69:1 | 10.69:1 |
| `mark-fail` on `mark-halo` | a box's two tones, FAIL | 3:1 | 8.59:1 | 8.59:1 |
| `mark-hold` on `mark-halo` | a box's two tones, HOLD | 3:1 | 12.33:1 | 12.33:1 |
| `mark-pass` on `stage` | a PASS box on the empty belt | 3:1 | 10.61:1 | 10.61:1 |
| `mark-fail` on `stage` | a FAIL box on the empty belt | 3:1 | 8.54:1 | 8.54:1 |
| `mark-hold` on `stage` | a HOLD box on the empty belt | 3:1 | 12.25:1 | 12.25:1 |

Closest to its floor in the light scheme: `fail` on `fail-tint`, 4.95:1. In the dark scheme: `line-strong` on `raised`, 3.65:1.

## Boxes and tags on the photographs

The stage keeps its own colours in both schemes. A box is drawn in two tones, its colour over a dark halo (`mark-halo`), and a tag is a solid chip with the same halo round it, so one of the two tones always stands out from the picture. Each region below is read from a test-pack picture: the middle half of every part box, or a frame 6 % of the shorter side round the picture's edge. Its 5th, 50th and 95th percentiles of luminance stand for its shadows, its body and its highlights; the table gives, for each mark, the weakest of the three, taking the better of its two tones.

| Region | Picture | Luminance at 5 %, 50 %, 95 % | `mark-seen` | `mark-pass` | `mark-fail` | `mark-hold` | `tag-seen` | `tag-pass` | `tag-fail` | `tag-hold` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| candle wax | `data/pack/candle/anomaly-097.jpg` | 0.632, 0.690, 0.716 | 12.63:1 | 12.63:1 | 12.63:1 | 12.63:1 | 12.63:1 | 12.63:1 | 12.63:1 | 12.63:1 |
| black cloth under candles | `data/pack/candle/anomaly-097.jpg` | 0.009, 0.014, 0.032 | 12.80:1 | 7.02:1 | 5.65:1 | 8.11:1 | 11.49:1 | 7.02:1 | 5.65:1 | 8.11:1 |
| green capsules | `data/pack/capsules/anomaly-059.jpg` | 0.100, 0.219, 0.643 | 4.99:1 | 3.85:1 | 3.09:1 | 4.44:1 | 4.99:1 | 3.85:1 | 3.09:1 | 4.44:1 |
| grey cloth under capsules | `data/pack/capsules/anomaly-059.jpg` | 0.112, 0.297, 0.519 | 6.42:1 | 3.55:1 | 3.00:1 | 4.10:1 | 5.81:1 | 3.55:1 | 3.00:1 | 4.10:1 |
| cashew | `data/pack/cashew/anomaly-032.jpg` | 0.340, 0.682, 0.758 | 7.23:1 | 7.23:1 | 7.23:1 | 7.23:1 | 7.23:1 | 7.23:1 | 7.23:1 | 7.23:1 |
| black grain under cashews | `data/pack/cashew/anomaly-032.jpg` | 0.005, 0.018, 0.086 | 7.74:1 | 4.25:1 | 3.41:1 | 4.90:1 | 6.95:1 | 4.25:1 | 3.41:1 | 4.90:1 |
| blue board | `data/pack/pcb1/anomaly-013.jpg` | 0.085, 0.333, 0.998 | 7.09:1 | 4.26:1 | 3.42:1 | 4.91:1 | 6.96:1 | 4.26:1 | 3.42:1 | 4.91:1 |
| grey cloth under boards | `data/pack/pcb1/anomaly-013.jpg` | 0.133, 0.191, 0.283 | 4.47:1 | 3.39:1 | 3.39:1 | 3.63:1 | 4.47:1 | 3.39:1 | 3.39:1 | 3.63:1 |

Weakest on a photograph: `mark-fail` on grey cloth under capsules, 3.00:1.
