# The rule for the quality gate's limits

Plan entry 10. This page and the code it describes (`core/src/quality.ts`, `core/src/gate.ts`, `evals/src/quality/rule.ts`, `evals/src/quality/otherwise.ts`) were committed and pushed **before any figure of calibration or test was seen.** What the gate then came to stands on another page, `docs/quality.md`. The coordinator's five conditions of 30 December 2026 are answered here under their letters.

## What is measured

On the whole picture, with nothing known of the photograph, its parts or its label. Where a word has two measures, the second is tried only by the test below.

| Word           | Measure                                                                                                       | Holds when | Second measure                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------- |
| too dark       | **light:** the mean of a small picture, 160 cells wide                                                        | low        | –                                                                                                                 |
| too much glare | **washed:** the share of the small picture's cells at 200 or brighter                                         | high       | **darkest:** the 5th percentile of the cells, which a veil of light lifts                                         |
| too noisy      | **grain:** the spread of the fine detail in the quietest tenth of the blocks of 16 × 16 px, at full size      | high       | –                                                                                                                 |
| moving         | **jerk:** how much the picture's shift differs from the shift before, in px for a thirtieth of a second       | high       | –                                                                                                                 |
| blurred        | **sharpness:** the small picture's Laplacian variance, less what the grain adds to it, over the light squared | low        | **detail:** steps between neighbours over steps eight px apart, grain taken out, the weaker of the two directions |
| too compressed | **flat:** the share of the blocks that have lost all fine detail                                              | high       | **blocks:** the steps on the grid of 8 px over those of the strongest other column                                |

The plan named three measures: brightness, Laplacian variance and frame difference. They do not see noise, glare or compression, and a plain frame difference cannot tell the belt's travel from a shake. The frame difference is recorded beside the others and decides nothing.

## Which word is said (c)

A frame gets the first word in the table's order whose measure is over its limit. The order goes from cause to consequence, so that the word names what somebody can change:

- **too dark** first: a dark picture is also a noisy one and a flat one.
- **too much glare** next: a veil takes contrast from everything after it.
- **too noisy** before moving: noise upsets the reading of a shift.
- **moving** before blurred: a movement is why it is blurred.
- **too compressed** last: compression takes detail too, but a picture that is also blurred is blurred.

A part that ends as HOLD gets the word that most of its whole frames had; a tie goes to the word that stands first.

## What the gate does not know (e)

- **The first two frames of a run have no shift before them.** The gate then answers `notKnown: ["moving"]` and does not hold for movement. What it remembers is one frame and its speed, and it ends with the run, because the inspector is made anew.
- **A row of like parts on a plain belt:** a shift by one place looks like no shift at all. When another place, 8 px or more away, fits nearly as well (within a factor of 1.2), the movement is not known, and the gate says so and does not hold.
- **Too fast:** the shift is looked for up to an eighth of the picture's width, 160 px at 1,280, between two worked frames. Beyond that the measure is blind. At 30 worked frames a second that is 160 px a frame, at 8 it is 43 px for each frame of the camera. On a plain belt of like parts it is blind from half their spacing on. How often it is wrong or unsure at 8 a second is read on calibration's clean sequences, where the true shift is known, and printed.

## The data

Calibration only: its 400 photographs under all 25 conditions, every frame that arrives, at no cost of time. The sequences are made on GitHub's runners and compared with their hashes in `data/sequences.json`. The pictures stay there; the artefacts hold figures only.

The inspector is an oracle: its boxes and its verdicts are right. It gives FAIL at the third and PASS at the fourth frame that shows a part whole and that the gate lets through. Everything else is HOLD. Coverage is entry 7's, by pictures. A test holds the rule's own count to entry 7's scorer.

## Step 1: each measure alone

For each word only its own kinds count (dim; glare; noise; shake; motion and defocus; jpeg), with the clean sequences.

| Coverage          | Wanted here | Entry 7's gate | In each category alone |
| ----------------- | ----------- | -------------- | ---------------------- |
| clean             | ≥ 0.95      | ≥ 0.90         | ≥ 0.90                 |
| mild              | ≥ 0.85      | ≥ 0.75         | ≥ 0.75                 |
| moderate          | ≥ 0.60      | ≥ 0.50         | ≥ 0.50                 |
| severe, not drops | ≤ 0.10      | ≤ 0.20         | ≤ 0.20                 |

- **Which limit (a).** Of all limits that meet every line, the one that holds least. It is rounded to three digits towards holding.
- **When none does (a).** The second measure is tried by the same test, and taken only if it fits (d). When neither fits, coverage comes first: the strictest limit that still meets the coverage lines, of the measure that then lets fewer severe pictures through. That kind is reported as **not separated.**
- **The test for changing the measure (d)** is this table and nothing else: one limit for all four categories, with each category's own line. A clean value that belongs to the photograph, a dark board beside a pale candle, shows as a category that misses its line.
- **"Too compressed" has one more test.** The measure must still hold at least half of the severely compressed pictures with that word when the picture changed its size after the compression, up and down (below). A measure that fails this knows our kit's grid and not the fault, and is not used. If both fail, there are five measures, compression is "not separated", and the coordinator is told before anything is frozen.

## Step 2: the six together (b)

All six at once, over all 25 conditions, with the same wanted lines. Drops at every level must be covered like the others, severe drops at ≥ 0.60: the gate judges a picture, and a gap is the matter of entries 11 and 12.

While a line is missed, clean first, then mild, moderate and severe drops, the word that holds most of the pictures missing there has its limit loosened by 2 %, and everything is counted again. What gives way, in this order:

1. **the margin under the severe ceiling,** from 0.10 to 0.20;
2. **the margin over the coverage floors,** from 0.95, 0.85 and 0.60 to 0.90, 0.75 and 0.50;
3. **the severe ceiling itself,** and the page names the kind that is not held.

The floors of entry 7 never give way. A gate that holds too much is the one that looks good and is useless.

## Step 3: the same faults made in another way

Without a gate of its own, on 40 photographs of calibration (five of each label and category, drawn by the seed `kickout-lane-otherwise-1`). Is the picture still held, and with the right word? Where it is not, the page says that this measure recognises our kit's fault and that nobody knows yet about a camera's.

| Fault                                                          | Right word         |
| -------------------------------------------------------------- | ------------------ |
| severe noise, then smeared as a phone's own cleaning leaves it | too noisy          |
| compressed at 960 px wide, then enlarged to 1,280              | too compressed     |
| compressed at 1,920 px wide, then reduced to 1,280             | too compressed     |
| blurred downwards, across the belt's travel                    | blurred, or moving |
| blurred softly by a bell curve, not by the kit's disc          | blurred            |

**And without our belt.** Every frame of ours shows the same grey belt round the photograph, and a camera's does not. So the clean and the seven severe kinds are read once more with the photograph going on, mirrored, to the edge of the frame.

## What is printed whatever comes out

- The spread of every measure on clean sequences, by category (d).
- Coverage by condition and category, and how often the word fits what was done to the picture.
- The held share for normal and anomalous pictures apart, with the paired difference and its interval, beside the trivial reader's figure: the cloth tells the label.

## Then

The measures, the order of the words and the limits are frozen: their SHA-256 goes into an amendment of the plan and is pushed. After that test is read **once,** all 10,000 sequences. If a gate is missed there, it is reported as missed; no limit moves.
