# The evidence and the verdict

Plan entry 12. The question: **when do several looks at a part carry a word about it, and does every part leave with one?** Two mistakes matter: a verdict that the evidence does not carry, and a part that leaves without a word.

No locator and no verifier exist yet. The boxes come from the truth, as they are and bent on purpose as in [tracker.md](tracker.md), and the scores are made ones. Nothing is fitted in this entry, nothing is chosen on calibration, and **test has not been looked at:** it waits for entry 16.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The rule

1 January 2027, 08:26 UTC. Pushed before there is any code of it. **Its figures had been seen:** a script outside the repository had counted the plan's rule on all of calibration, and the coordinator gave the answers below with that count in hand. What had been seen stands at the end of the rule.

### A look, and when it is a view

A look is a crop of a part, and the verifier's answer to it: a **ratio** (the logarithm of how much likelier the crop is from a defective part than from a good one) with a box round the defect, or **"not a known part".**

A crop is taken only of a part that was found in this frame, lies wholly inside it, is at least 64 px wide and stands in a picture that the quality gate does not hold. Besides:

1. **The part has moved by at least a quarter of its width since its last view,** from the middle of one box to the middle of the other. Before that it is not in the draw for a crop.
2. **The gate knows whether the picture moved.** A frame of which it does not know that is no view, and nobody gets a crop in it. Not known of glare stays a view.

**The plan's other way to a view goes:** "or its crop differs from every counted crop (SSIM below 0.95)". It fires on noise and sleeps on clean pictures. Two crops of the same part of calibration's photographs, one frame apart, lie under 0.95 for none of 2,375 parts on clean frames and for 0.99 of them under mild noise, for all in mildly dim light and for 0.86 under mild compression (run 53105493290). So it would never find a new view on a good picture and would call every frame of a noisy one new, and a real camera's always is. What is lost: a part that does not move by a quarter of its width never has a second view.

Every look at a crop with a ratio is then a view. A look that says "not a known part" is none and adds nothing, and the part's place counts as looked at.

### The evidence of a number

- Each ratio is clipped to ±1.5 and added up.
- **FAIL:** the sum is at least log 19, and three views have defect boxes that agree by pairs, each two with an IoU of 0.3 or more, in the part's own coordinates. Only views with a ratio above nought have a box.
- **PASS:** the sum is at most −log 19, with at least four views.
- **What it still needs** is the fewest further views that can bring either. That number goes to entry 11's choice of crops in place of "three or four": who needs fewest goes first, and who cannot get that many any more goes last. With a verdict it needs none and asks for no crop.
- **Sticky:** a verdict stands until the evidence meets the other one's whole condition. Then it is "revised", and the first word is counted too. Since a part with a verdict gets no more crops, nothing reaches this today; whether it should get those that nobody else wants is the caller's switch, and entry 16 decides it with the real scorer.

### Every transition

One machine for each number that the tracker gives.

| State            | What happens                                                                    | Next       | The word                      |
| ---------------- | ------------------------------------------------------------------------------- | ---------- | ----------------------------- |
| –                | a number appears                                                                | seen       | none                          |
| seen, collecting | a view, and no threshold is reached                                             | collecting | none                          |
| collecting       | sum ≥ log 19, and three boxes agree                                             | FAIL       | FAIL                          |
| collecting       | sum ≥ log 19, and only two agree                                                | collecting | none, it asks on              |
| collecting       | sum ≤ −log 19, and four views                                                   | PASS       | PASS                          |
| collecting       | sum ≤ −log 19, and fewer than four views                                        | collecting | none, it asks on              |
| seen, collecting | the third look that says "not a known part", when these are more than its views | held       | HOLD, not a known part        |
| seen, collecting | 3 s since its first whole frame                                                 | held       | HOLD with its reason          |
| seen             | 3 s since it was first seen, and never whole                                    | held       | HOLD, partly out of view      |
| held             | a threshold is reached after all                                                | PASS, FAIL | the verdict                   |
| PASS, FAIL       | the other verdict's whole condition                                             | the other  | the other, "revised"          |
| PASS, FAIL       | anything else, the 3 s too                                                      | the same   | the same                      |
| any              | it is not found, or its box holds two, or its frame is no view                  | the same   | the same                      |
| seen, collecting | its track ends, or the run does                                                 | left       | HOLD with its reason          |
| PASS, FAIL, held | its track ends, or the run does                                                 | left       | its word                      |
| left             | the part comes back under a new number                                          | seen       | none: nothing is carried over |
| any              | a new run begins                                                                | –          | everything is forgotten       |

A number held as "not a known part" asks for no more crops. One that the clock holds goes on asking.

### Which reason a HOLD names

The first that holds, for the number's whole life up to then. The reason should be the one that would have to be mended.

| Order | Reason                       | When                                                                                                                                | What mends it                       |
| ----- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1     | partly out of view           | never whole in a frame                                                                                                              | the camera's place                  |
| 2     | too small                    | under 64 px in most of its whole frames                                                                                             | the distance                        |
| 3     | **not a known part**         | more looks say so than it has views                                                                                                 | nothing: it is another thing        |
| 4     | the gate's word              | the gate held so many of its frames that fewer were left than it needed                                                             | the light, the lens, the hand       |
| 5     | **movement not known** (new) | fewer than four of its whole frames had a known movement and no word of the gate, and at least one had a movement that is not known | more light, or more frames a second |
| 6     | **not sure** (new)           | four views or more, and no threshold                                                                                                | the verifier, or a clearer defect   |
| 7     | **did not move** (new)       | a second or more after its last view it was whole and had still not moved by a quarter of its width                                 | moving the part                     |
| 8     | not enough looks             | otherwise                                                                                                                           | a faster device, or fewer parts     |

1, 2, 4 and 8 are entry 11's words, and its choice of crops gives them. The three new words each answer for parts that would else be told "not enough looks", with the always right scorer on right boxes unless it is said:

- **Movement not known:** on clean belts 14 of 2,437 numbers at 173 ms and 255 at 223 ms; in moderately dim light 291, 936 and 1,424 at 30 frames a second, 173 and 223 ms. "Moving" would claim what the gate does not know.
- **Not sure:** with looks that are right in 0.8, on clean belts 17, 61 and 82 numbers; with the unsure scorer 74, 322 and 345. More crops would not mend that.
- **Did not move:** on no belt of calibration, for they all run. On the drawn films it is every part that is laid down and taken away, and it would be a visitor's.

### How it is measured

**The made scorers,** first the one that matters most:

| Scorer                            | What it stands for                                                 |
| --------------------------------- | ------------------------------------------------------------------ |
| wrong about 0.05 and 0.1 of parts | a verifier that is wrong about a part is wrong in every look at it |
| right in 0.9 and in 0.8 of looks  | each look errs by itself, which is what "19 to 1" supposes         |
| unsure                            | the right side with a ratio of 0.5                                 |
| silent                            | a ratio of nought                                                  |
| always right                      | tests the machine and says nothing of evidence                     |

On a box on nothing every one of them says "not a known part"; beside that stands one that calls nothing bad. A right "bad" has the true defect's box, a wrong one that errs by the look a box of 0.3 of the part's sides anywhere on it, and a scorer that is wrong about a whole part the same box each time.

**Every table has the phone's two sums,** 173 ms with one crop and 223 ms with two, beside 30 frames a second, and no table stands without its categories. First wrong verdicts, then how many parts and pictures get one, then the HOLDs by reason; the three add up to all numbers. Entry 7's scorer reads the hand-in. Its gates are read on calibration, on right boxes at 30 frames a second: coverage by condition, early verdicts, the time to a verdict. At the phone's sums there is no gate.

### What had been reckoned and seen before

- **Reckoned by hand, before any count,** at most ten looks with a ratio of 1.5: right in 0.9 of looks gives PASS on 0.004 of defective parts and FAIL on 0.0001 of good ones; right in 0.8 gives 0.036 and 0.002. Wrong about a share of parts gives that share, whatever the number of looks.
- **"19 to 1" is a promise about looks that err apart from each other.** Here all looks are at one still photograph. When a scorer is wrong about the part, three looks are worth one, at best 4.5 to 1 (e to the 1.5). So log 19 is the threshold of a sum and no error rate, and no page of this project gives it as one.
- **Counted on calibration** with the always right scorer, on right boxes, pictures covered at 30 frames a second with two crops, at 173 and at 223 ms: 0.94, 0.61 and 0.74 clean. Wrong verdicts with the other scorers at 30: 14 of 2,354 with 0.8 of looks right, 0.048 and 0.093 with 0.05 and 0.1 of parts wrong, and the coverage then rises from 0.94 to 0.98 and 0.99, since one FAIL covers a picture.
- **Four views a quarter of the width apart** are there for every candle, capsule and cashew at every rate, and for 1.00, 0.72 and 0.54 of the boards at 30 frames a second, 173 and 223 ms.
- **Shared numbers:** on bent boxes, with a scorer that is always right, at most 5 of 1,014 numbers carry a verdict that is untrue of one of their parts. Entry 7's scorer calls a verdict early whose looks were partly another part's, and that is so on 0.05 to 0.09 of the clean pictures at 30 frames a second, all of capsules.
- **Boxes on nothing:** if the scorer calls nothing bad, 75 numbers on nothing get FAIL on 400 clean pictures at 30 frames a second.
- **Every condition, with both answers on a movement that is not known,** 400 pictures in each cell, the always right scorer, right boxes. No floor is missed by one answer alone, so the answer is "no view". **Moderate motion misses its floor with both, 0.41 for 0.50,** and nothing here mends it: without the quarter of a width it would be 0.43. Severe compression and severe shake are over their ceilings with both; entry 10 has them on its list already. What the answer costs is light and the second crop: in moderately dim light 0.61 becomes 0.41 at 173 ms and 0.74 becomes 0.25 at 223, and clean belts go from 0.74 to 0.58 at 223.

| Pictures covered, a frame of no known movement as a view / as none | Asked at 30   | 30 a second, two crops  | 173 ms, one crop | 223 ms, two crops |
| ------------------------------------------------------------------ | ------------- | ----------------------- | ---------------- | ----------------- |
| clean                                                              | at least 0.90 | 0.94 / 0.94             | 0.61 / 0.61      | 0.74 / 0.58       |
| dim-mild                                                           | at least 0.75 | 0.94 / 0.94             | 0.61 / 0.58      | 0.74 / 0.51       |
| motion-mild                                                        | at least 0.75 | 0.92 / 0.92             | 0.50 / 0.51      | 0.50 / 0.43       |
| defocus-mild                                                       | at least 0.75 | 0.94 / 0.94             | 0.54 / 0.55      | 0.57 / 0.44       |
| noise-mild                                                         | at least 0.75 | 0.94 / 0.94             | 0.61 / 0.60      | 0.74 / 0.53       |
| jpeg-mild                                                          | at least 0.75 | 0.94 / 0.94             | 0.60 / 0.61      | 0.74 / 0.57       |
| glare-mild                                                         | at least 0.75 | 0.94 / 0.94             | 0.61 / 0.62      | 0.74 / 0.57       |
| drops-mild                                                         | at least 0.75 | 0.94 / 0.94             | 0.61 / 0.62      | 0.74 / 0.57       |
| shake-mild                                                         | at least 0.75 | 0.95 / 0.95             | 0.62 / 0.61      | 0.74 / 0.59       |
| dim-moderate                                                       | at least 0.50 | 0.94 / 0.76             | 0.61 / 0.41      | 0.74 / 0.25       |
| motion-moderate                                                    | at least 0.50 | 0.41 / 0.41, **missed** | 0.22 / 0.22      | 0.18 / 0.18       |
| defocus-moderate                                                   | at least 0.50 | 0.65 / 0.65             | 0.36 / 0.36      | 0.34 / 0.29       |
| noise-moderate                                                     | at least 0.50 | 0.94 / 0.93             | 0.60 / 0.54      | 0.73 / 0.44       |
| jpeg-moderate                                                      | at least 0.50 | 0.94 / 0.94             | 0.60 / 0.61      | 0.74 / 0.56       |
| glare-moderate                                                     | at least 0.50 | 0.94 / 0.94             | 0.57 / 0.58      | 0.71 / 0.55       |
| drops-moderate                                                     | at least 0.50 | 0.94 / 0.94             | 0.62 / 0.62      | 0.73 / 0.53       |
| shake-moderate                                                     | at least 0.50 | 0.60 / 0.60             | 0.53 / 0.41      | 0.73 / 0.40       |
| dim-severe                                                         | at most 0.20  | 0.01 / 0.00             | 0.00 / 0.00      | 0.00 / 0.00       |
| motion-severe                                                      | at most 0.20  | 0.15 / 0.15             | 0.06 / 0.06      | 0.03 / 0.03       |
| defocus-severe                                                     | at most 0.20  | 0.02 / 0.02             | 0.00 / 0.00      | 0.00 / 0.00       |
| noise-severe                                                       | at most 0.20  | 0.05 / 0.02             | 0.02 / 0.00      | 0.01 / 0.00       |
| jpeg-severe                                                        | at most 0.20  | 0.94 / 0.93, **missed** | 0.60 / 0.54      | 0.74 / 0.46       |
| glare-severe                                                       | at most 0.20  | 0.05 / 0.05             | 0.05 / 0.02      | 0.16 / 0.02       |
| shake-severe                                                       | at most 0.20  | 0.24 / 0.21, **missed** | 0.43 / 0.04      | 0.61 / 0.04       |
| drops-severe                                                       | at least 0.50 | 0.94 / 0.94             | 0.61 / 0.58      | 0.72 / 0.50       |

### What came up while this was written into the code

1 January 2027, 08:44 UTC, before the counts below were made with it.

- **Before its first view a part needs four,** as the plan's entry 11 decided, since nobody knows yet whether it is defective. The sentence above says "the fewest further views that can bring either", and that would be three. Every figure that had been seen was counted with four.
- **A number that the clock holds keeps its reason** until there is a verdict, also if its third look then says "not a known part". After that look it asks for no more crops, as any other.
- **The gate's word is the reason when fewer than four frames were left,** and not "fewer than it needed". With that, a part whose four views waver was told "blurred" for one held frame, and the reason to mend is the verifier. Found by bending the machine: nothing else had held that part of it.
- **A look that could not be a view is not taken,** whoever gives it: of a part that has not moved by a quarter of its width, is not whole or was not found, or in a frame that is held or of no known movement. So a caller who wants to look on after a verdict can do so without the machine's help and cannot break the rule.
- **A ratio that is no number** makes the sum none. There is no verdict after it, no crop is asked for, and the number leaves as HOLD.

### What is fixed before the code

Nothing here is chosen by a figure of calibration. If a count shows that one of the plan's numbers cannot work, that is asked and not fitted. The tracker, the choice of crops, the gate and their frozen files do not change. **After this page is pushed: the code, the counts, one reading by people who have not seen the design, one round of mends, and the independent review.** After that only a fault against the words above opens it; whatever else is found is a limit on this page.
