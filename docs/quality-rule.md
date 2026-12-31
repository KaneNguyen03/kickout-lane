# The rule for the quality gate's limits

Plan entry 10. This page and the code it describes (`core/src/quality.ts`, `core/src/gate.ts`, `evals/src/quality/rule.ts`, `evals/src/quality/otherwise.ts`) were committed and pushed before the limits were fitted. What the gate then came to stands on another page, `docs/quality.md`.

**This is the second rule, and the last on calibration.** The first, pushed as `fb6d6af` before any figure existed, gave each word up to two measures and was run unchanged. It held three of the seven severe kinds (dim 0.05, noise 0.05 and glare 0.15 of the pictures covered, of 400 each), missed defocus (0.20), motion (0.43), shake (0.55) and compression (1.00), and took white candles in good light for glare; its figures are in `evals/results/quality/calibration-first.json`. After seeing them three measures were changed, the one for compression was dropped, and the folds, the rail and the phone's rate were added; so this rule was written by somebody who had seen calibration once, and only test is still unseen.

What this rule does not hold is reported. There is no third set of measures.

**31 December 2026, before test was read:** the code did not do what two sentences of this page say. It asked only the later shift of a jerk to be sure, and it added shifts that it had thrown away to the picture's travel, so that a picture that stands still could get a word on glare. The code was mended to say what the page says, and the same rule, with nothing in it chosen anew, was run once more on calibration.

## What is measured

On the whole picture, with nothing known of the photograph, its parts or its label.

| Word           | Measure                                                                                                                                                                                                                                     | Holds when |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| too dark       | **light:** the mean of a small picture, 160 cells wide                                                                                                                                                                                      | low        |
| too much glare | **lifted:** a lamp's reflection stays while the picture moves on. The darkest moment of the last second at each place of 32 px; then how much of the headroom above the middle place the brightest place (the 99th percentile) has eaten up | high       |
| too noisy      | **grain:** the spread of the fine detail in the quietest tenth of the blocks of 16 × 16 px, at full size                                                                                                                                    | high       |
| moving         | **shaken:** the largest jerk of the last half second, where a jerk is how much the picture's shift differs from the shift before, in px for a thirtieth of a second                                                                         | high       |
| blurred        | **steps:** the squared steps between points 3 px apart over those between points 8 px apart, grain taken out, the weaker of the two directions                                                                                              | low        |
| too compressed | none. Neither measure of the first round survived a change of size. The word stays in the list, and nobody says it yet                                                                                                                      | –          |

Why each was changed:

- **Glare.** The first measure counted bright cells, and a white candle is bright. A white part travels out of its place; a white sheet lifts all places alike and gives 0; a lamp does neither.
- **Shake.** A shaken camera stands still for a moment again and again, and four such frames were enough for a verdict. Shake is a property of a moment and not of a frame.
- **Blur.** The first measures compared a photograph with other photographs. Steps over 3 px against steps over 8 compare it with itself.

The plan named three measures: brightness, Laplacian variance and frame difference. The first is here. The second belongs to the photograph more than to the lens, and the third cannot tell the belt's travel from a shake.

## Which word is said

A frame gets the first word in the table's order whose measure is over its limit. The order goes from cause to consequence, so that the word names what somebody can change:

- **too dark** first: a dark picture is also a noisy one and a flat one.
- **too much glare** next: a veil takes contrast from everything after it.
- **too noisy** before moving: noise upsets the reading of a shift.
- **moving** before blurred: a movement is why it is blurred.
- **too compressed** last, for the day when somebody finds its measure.

A part that ends as HOLD gets the word that most of its whole frames had; a tie goes to the word that stands first.

## What the gate does not know

"Not known" is no reason to hold and no reason to pass. The gate names it, and the page counts how many pictures were judged without a word on glare: those with a part whose deciding frames all came before the gate could know.

- **Movement:** the first two frames of a run have no jerk. A shift counts only when no other place, 8 px or more away, fits nearly as well (within a factor of 1.2): in a row of like parts on a plain belt a shift by one place looks like no shift at all, and from half their spacing on the measure is blind. The shift is looked for up to an eighth of the picture's width between two worked frames; at 1,280 px that is 160 px a frame at 30 worked frames a second, and 43 px for each frame of the camera at 8.
- **Glare:** until the picture has travelled a fifth of its width within the last second, nothing is known. A picture that stands still never gets a word on glare.
- **The memory** of half a second and of a second is counted in time, by the frame's own `at`, and ends with the run. At 8 frames a second half a second holds four frames. Everything is therefore read a second time with every fourth frame only, and printed with the same limits.

## The data

Calibration only: its 400 photographs under all 25 conditions, every frame that arrives, at no cost of time. The sequences are made on GitHub's runners and compared with their hashes in `data/sequences.json`. The pictures stay there; the artefacts hold figures only.

The inspector behind the gate is an oracle: its boxes and its verdicts are right. It gives FAIL at the third and PASS at the fourth frame that shows a part whole and that the gate lets through. Everything else is HOLD. Coverage is entry 7's, by pictures. A test holds the rule's own count to entry 7's scorer.

## Step 1: each measure alone

For each word only its own kinds count (dim; glare; noise; shake; motion and defocus; jpeg), with the clean sequences.

| Coverage          | Wanted here | Entry 7's gate | In each category alone |
| ----------------- | ----------- | -------------- | ---------------------- |
| clean             | ≥ 0.95      | ≥ 0.90         | ≥ 0.90                 |
| mild              | ≥ 0.85      | ≥ 0.75         | ≥ 0.75                 |
| moderate          | ≥ 0.60      | ≥ 0.50         | ≥ 0.50                 |
| severe, not drops | ≤ 0.10      | ≤ 0.20         | ≤ 0.20                 |

- **Which limit.** Of all limits that meet every line, the one that holds least. It is rounded to three digits towards holding.
- **When none does, but a limit meets entry 7's own lines over all categories,** that one is taken whose smallest margin over them is the largest. In step 2 its kinds are then asked for entry 7's lines only, so that the middle is not given away again. This step is new in the second rule: shake and motion were seen to lie there.
- **When not even that,** coverage comes first: the strictest limit that still meets the wanted coverage. That kind is reported as **not separated.**
- **One limit serves all four categories,** and each category's own line shows where it does not suit them. A later entry that knows the category may use it; this one does not.

## Step 2: all together

All at once, over all 25 conditions, with the same wanted lines. Drops at every level must be covered like the others, severe drops at ≥ 0.60: the gate judges a picture, and a gap is the matter of entries 11 and 12.

While a line is missed, clean first, then mild, moderate and severe drops, the word that holds most of the pictures missing there has its limit loosened by 2 %, and everything is counted again. What gives way, in this order:

1. **the margin under the severe ceiling,** from 0.10 to 0.20;
2. **the margin over the coverage floors,** from 0.95, 0.85 and 0.60 to 0.90, 0.75 and 0.50;
3. **the severe ceiling itself,** and the page names the kind that is not held.

The floors of entry 7 never give way. A gate that holds too much is the one that looks good and is useless.

## Step 3: an honest estimate before test

The limits for shake and blur lie at the edge, and the measures were chosen on the very pictures they are fitted on. So the whole fit, steps 1 and 2, is made five times more, each time without a fifth of the photographs (seed `kickout-lane-folds-1`; all conditions of a photograph and of its partner on one side), and the gate it gives is read on the fifth left out. The page prints both figures side by side. **A kind that meets its sides only when it is fitted on itself is named as such before test is opened.** Its sides are entry 7's: mild ≥ 0.75, moderate ≥ 0.50, severe ≤ 0.20.

This does not take back that the measures themselves were chosen after seeing all of calibration.

## Step 4: the same faults made in another way

Without a gate of its own, on 40 photographs of calibration (five of each label and category, drawn by the seed `kickout-lane-otherwise-1`). Is the picture still held, and with the right word? Where it is not, the page says that this measure recognises our kit's fault and that nobody knows yet about a camera's.

| Made so                                                        | Right word           |
| -------------------------------------------------------------- | -------------------- |
| severe noise, then smeared as a phone's own cleaning leaves it | too noisy            |
| compressed at 960 px wide, then enlarged to 1,280              | too compressed       |
| compressed at 1,920 px wide, then reduced to 1,280             | too compressed       |
| blurred downwards, across the belt's travel                    | blurred, or moving   |
| blurred softly by a bell curve, not by the kit's disc          | blurred              |
| a lamp's reflection that wanders by up to 60 px                | too much glare       |
| **clean, with a white rail that stands beside the belt**       | none: it is no fault |

The rail is the still bright thing that is no lamp. The measure's own test says that it will be taken for one; the page then says that the camera has to look at the belt alone.

**And without our belt.** Every frame of ours shows the same grey belt round the photograph, and a camera's does not. So the clean and the seven severe kinds are read once more with the photograph going on, mirrored, to the edge of the frame.

## What is printed whatever comes out

- The spread of every measure on clean sequences, by category.
- Coverage by condition and category, at every frame and at the phone's rate, and how often the word fits what was done to the picture.
- The held share for normal and anomalous pictures apart, with the paired difference and its interval, beside the trivial reader's figure: the cloth tells the label.

## Then

The measures, the order of the words and the limits are frozen: their SHA-256 goes into an amendment of the plan and is pushed, and the head goes to the coordinator. Test is read **once,** all 10,000 sequences, after their word. If a gate is missed there, it is reported as missed; no limit moves.
