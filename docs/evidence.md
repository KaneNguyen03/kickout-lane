# The evidence and the verdict

Plan entry 12. The question: **when do several looks at a part carry a word about it, and does every part leave with one?** Two mistakes matter: a verdict that the evidence does not carry, and a part that leaves without a word.

No locator and no verifier exist yet. The boxes come from the truth, as they are and bent on purpose as in [tracker.md](tracker.md), and the scores are made ones. Nothing is fitted in this entry, nothing is chosen on calibration, and **test has not been looked at:** it waits for entry 16.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## The answer

**The figures of this answer and of the tables are of the machine before [the round of mends](#the-round-of-mends).** They are being counted again.

Every figure is from **calibration,** 400 photographs: 400 candles, 1,837 capsules, 100 cashews and 100 boards. They are on right boxes and clean belts unless it is said, and stand in the order of the phone's two sums, **173 ms a frame with one crop, 223 ms with two, and then 30 frames a second with two.** Counted on GitHub's runner by run 53115587426 on `9ab16fe`; the tables are [below](#the-figures).

1. **The evidence mends looks that err by themselves, and not a scorer that is wrong about a part.** If each look is right in 0.8 of cases, 2 of 763, 2 of 852 and 12 of 2,346 verdicts are wrong, and on bent boxes 8 of 669, 6 of 717 and 9 of 2,333. If the scorer is wrong about 0.1 of the parts, 89 of 907, 94 of 1,040 and 224 of 2,370 are: 0.098, 0.090 and 0.095. More looks change nothing there, and **the coverage gets better with such a scorer,** from 0.61, 0.58 and 0.94 of the pictures to 0.69, 0.66 and 0.98, for one wrong FAIL decides a picture. So no coverage on this page is good news without the wrong verdicts beside it, and how good a verdict is will be known with entry 13's verifier.
2. **On a phone most capsules leave without a verdict, and no category gets one for every part at both sums.** With a scorer that is always right, which tests the machine and nothing else, 0.76, 0.94 and 1.00 of the candles get one, 0.22, 0.28 and 0.96 of the capsules, 1.00, 0.80 and 1.00 of the cashews and 0.85, 0.49 and 1.00 of the boards. Of the pictures it is 0.61, 0.58 and 0.94. **The plan asks for 0.90 on clean belts, and that is met at 30 frames a second only;** there the average hides the capsules, 0.77 of whose pictures get a verdict.
3. **The second crop costs cashews and boards their verdicts.** At 223 ms the gate knows less often whether the picture moved, and such a frame is no view: 20 of 100 cashews and 31 of 100 boards leave with "movement not known", and none at 173 ms. Only the candles gain much by it.
4. **Every number leaves with exactly one word,** in each of the report's 1,032 rows. On a phone the word without a verdict is mostly "not enough looks": of 1,837 capsules 1,349 and 1,056.
5. **A box on nothing must be told from a part by the verifier.** On bent boxes, if it calls nothing bad, 2, 0 and 89 numbers on nothing get a FAIL. If it says "not a known part", none does.
6. **Entry 7's gates,** read at 30 frames a second on right boxes: **three of the 25 for coverage are missed.** Moderate motion covers 0.41 where 0.50 are asked, and nothing here mends it: without the quarter of a width it would be 0.43. Severe compression covers 0.93 and severe shake 0.21 where at most 0.20 are allowed; both are on entry 10's list. The time to a verdict is 14 frames at the median, of 15 allowed, and 29 at the 95th percentile, of 45.
7. **The gate on early verdicts is met on right boxes, and would be red on bent ones.** On right boxes one picture of 400 has an early verdict, and 0.05 are allowed. On bent ones it is 4, 8 and 33 of 400, the last being 0.08, and every one of those 33 is of capsules. The scorer there takes the word of 35 capsules away. For 33 of them the number had looked at another capsule as well, which is so for 180 of the 1,791 others with a verdict; the other two lie against a neighbour. Entry 7 counts a verdict as early when by then fewer than three or four frames had shown the part that it gives the number to. So what it calls early there is **the other part's share of a number,** and not a verdict on too few looks. That only 5 of 1,862 such numbers are untrue of one of their parts is no comfort: 1,808 of them are PASS, for nearly all capsules are good.

**What looks good here and is worth nothing.** The scorer that is wrong about one part in ten covers more pictures than the one that is always right (answer 1). And the one that is always right shows that the machine adds no mistake of its own, and nothing about evidence. Neither may be shown as a result of the product.

## The rule

1 January 2027, 08:26 UTC. Pushed before there is any code of it. **Its figures had been seen:** a script outside the repository had counted the plan's rule on all of calibration, and the coordinator gave the answers below with that count in hand. What had been seen stands at the end of the rule. **It was changed once more on the same day, in five places,** after three people who had not seen the design had read it, a fourth had tried to refute them and the coordinator had decided: [the round of mends](#the-round-of-mends) has each change with what had been seen. The words below are the changed ones.

### A look, and when it is a view

A look is a crop of a part, and the verifier's answer to it: a **ratio** (the logarithm of how much likelier the crop is from a defective part than from a good one) with a box round the defect, or **"not a known part".**

A crop is taken only of a part that was found in this frame, lies wholly inside it, is at least 64 px wide and stands in a picture that the quality gate does not hold. Besides:

1. **The part stands at least a quarter of its width away from every view that it has,** from the middle of one box to the middle of the other, and from its last look too if that was none. Before that it is not in the draw for a crop.
2. **The gate knows whether the picture moved.** A frame of which it does not know that is no view, and nobody gets a crop in it. Not known of glare stays a view.

**The plan's other way to a view goes:** "or its crop differs from every counted crop (SSIM below 0.95)". It fires on noise and sleeps on clean pictures. Two crops of the same part of calibration's photographs, one frame apart, lie under 0.95 for none of 2,375 parts on clean frames and for 0.99 of them under mild noise, for all in mildly dim light and for 0.86 under mild compression (run 53105493290). So it would never find a new view on a good picture and would call every frame of a noisy one new, and a real camera's always is. What is lost: a part that does not move by a quarter of its width never has a second view.

Every look at a crop with a ratio is then a view. A look that says "not a known part" is none and adds nothing, and its place counts as looked at until the next look.

### The evidence of a number

- Each ratio is clipped to ±1.5 and added up.
- **FAIL:** the sum is at least log 19, and three views have defect boxes that agree by pairs, each two with an IoU of 0.3 or more, in the part's own coordinates. Only views with a ratio above nought have a box.
- **PASS:** the sum is at most −log 19, and at least four views speak for a good part, with a ratio below nought.
- **Neither** while as many looks say "not a known part" as the number has views.
- **What it still needs** is the fewest further views that can bring either. That number goes to entry 11's choice of crops in place of "three or four": who needs fewest goes first, and who cannot get that many any more goes last. A view more than the looks that say "not a known part" is part of it. With a verdict it needs none and asks for no crop, and a number held as "not a known part" gets only what everybody else has left.
- **Sticky:** a verdict stands until the evidence meets the other one's whole condition. Then it is "revised", and the first word is counted too. Since a part with a verdict gets no more crops, nothing reaches this today; whether it should get those that nobody else wants is the caller's switch, and entry 16 decides it with the real scorer.

### Every transition

One machine for each number that the tracker gives.

| State                               | What happens                                                                                       | Next       | The word                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------ |
| –                                   | a number appears                                                                                   | seen       | none                                       |
| seen, collecting                    | a view, and no threshold is reached                                                                | collecting | none                                       |
| collecting                          | sum ≥ log 19, and three boxes agree                                                                | FAIL       | FAIL                                       |
| collecting                          | sum ≥ log 19, and only two agree                                                                   | collecting | none, it asks on                           |
| collecting                          | sum ≤ −log 19, and four views that speak for a good part                                           | PASS       | PASS                                       |
| collecting                          | sum ≤ −log 19, and fewer than four that do                                                         | collecting | none, it asks on                           |
| collecting, held                    | either condition, and as many looks "not a known part" as views                                    | the same   | the same, it asks on                       |
| seen, collecting, held by the clock | the third look that says "not a known part", when these are more than its views                    | held       | HOLD, not a known part                     |
| seen, collecting                    | 3 s since its first whole frame                                                                    | held       | HOLD with its reason                       |
| seen                                | 3 s since it was first seen, and never whole                                                       | held       | HOLD, partly out of view                   |
| held by the clock                   | a frame later, and another reason is the first that holds                                          | held       | HOLD with that reason                      |
| held as "not a known part"          | anything but a verdict, the 3 s too                                                                | the same   | the same; it asks on, after everybody else |
| held                                | either condition after all, with more views than looks "not a known part"                          | PASS, FAIL | the verdict                                |
| PASS, FAIL                          | the other verdict's whole condition                                                                | the other  | the other, "revised"                       |
| PASS, FAIL                          | anything else, the 3 s too                                                                         | the same   | the same                                   |
| any                                 | it is not found, or not handed in, or its box holds two or is under 64 px, or its frame is no view | the same   | the same, and a look at it is not taken    |
| seen, collecting                    | its track ends, or the run does                                                                    | left       | HOLD with its reason                       |
| PASS, FAIL, held                    | its track ends, or the run does                                                                    | left       | its word                                   |
| left                                | the part comes back under a new number                                                             | seen       | none: nothing is carried over              |
| any                                 | a new run begins                                                                                   | –          | everything is forgotten                    |

Both kinds of a held number go on asking: one that the clock holds like any other, one held as "not a known part" after everybody else.

### Which reason a HOLD names

The first that holds, for the number's whole life up to then. While the clock holds a number it is asked again in every frame, and once more when the number leaves. The reason should be the one that would have to be mended.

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

These are the figures of that script, which drew its scorers in its own way. Where they differ from [the machine's](#the-figures), the machine's hold.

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
- **A number that the clock holds keeps its reason** until there is a verdict, also if its third look then says "not a known part". After that look it asks for no more crops, as any other. (Both changed in the round of mends.)
- **The gate's word is the reason when fewer than four frames were left,** and not "fewer than it needed". With that, a part whose four views waver was told "blurred" for one held frame, and the reason to mend is the verifier. Found by bending the machine: nothing else had held that part of it.
- **A look that could not be a view is not taken,** whoever gives it: of a part that has not moved by a quarter of its width, is not whole or was not found, or in a frame that is held or of no known movement. So a caller who wants to look on after a verdict can do so without the machine's help and cannot break the rule.
- **A ratio that is no number** makes the sum none. There is no verdict after it, no crop is asked for, and the number leaves as HOLD.

### The round of mends

1 January 2027, 10:37 UTC, pushed before the code of it. Three people who had not seen the design read `0488c93`, a fourth tried to refute them, and the coordinator decided. **Every figure in this list had been seen when it was decided.** They are of calibration, of drawn films or reckoned, and were counted by the readers; the figures of this page are counted anew with the changed machine. This is the rule's last change: after it only a fault against these words opens it.

1. **PASS asks for four views that speak for a good part,** as FAIL asks for three that speak for a bad one. Until now it was any four. Two full looks net are over log 19 (3.0 for 2.94), so three "good" and one "bad" made a PASS, even at the very look that said "bad". Seen: of 68 defective parts that a scorer right in 0.8 of its looks passed, in four draws at the phone's two sums, 61 went out at exactly four looks. No number was fitted to that: the plan's "at least 4 distinct views" is read for a good part as its "3 distinct views" is for a bad one.
2. **A new view is a quarter of the width away from every view the number has,** and not from the last one alone. Seen: a phone that sways by 40 px either way over a part of 150 px that lies still passed it in 60 of 60 drawn films, on two places seen in turn.
3. **"Not a known part" is not for life, and it stops a verdict while it is as frequent as the views.** Seen: three looks with a visitor's hand in the crop locked a good part for as long as its number lived, and a number could pass with three such looks of seven. The word stands until there is a verdict.
4. **The clock's reason is asked again.** Seen: a part half in the picture for 4 s and then wholly in it was told "partly out of view" to the end.
5. **Two faults against the words.** Three boxes without an area "agreed" wherever they lay, for nought is at least 0.3 times nought. And the machine took a caller's look at a part under 64 px, and at a number that was not handed in with the frame.

What the words leave open, decided here before the code: a look that says "not a known part" keeps its place only until the next look, as before, for the change speaks of views; a part that does not move is so still looked at once and not in every frame. And "the first that holds" stays said of the whole life, so "too small" gives way only when the number has been 64 px wide in half of its whole frames.

### What is fixed before the code

Nothing here is chosen by a figure of calibration. If a count shows that one of the plan's numbers cannot work, that is asked and not fitted. The tracker, the choice of crops, the gate and their frozen files do not change. **After this page is pushed: the code, the counts, one reading by people who have not seen the design, one round of mends, and the independent review.** After that only a fault against the words above opens it; whatever else is found is a limit on this page.

## The figures

Made by `node evals/src/evidence/main.ts tables` from `evals/results/evidence/calibration.json`; a test holds this page to them, and another counts the capsules at 173 ms again.

**Wrong verdicts first.** A verdict on a part is wrong when a bad part gets PASS or a good one FAIL. All of it is on clean belts. The silent scorer is not in the table: it gets no verdict anywhere.

| Wrong of all verdicts on parts, clean                              | candle    | capsules    | cashew   | pcb1     | all                | bad parts passed | pictures covered |
| ------------------------------------------------------------------ | --------- | ----------- | -------- | -------- | ------------------ | ---------------- | ---------------- |
| wrong about 0.05 of the parts, 173 ms, one crop, right boxes       | 16 of 307 | 22 of 412   | 5 of 100 | 3 of 85  | 46 of 904: 0.051   | 5                | 0.67             |
| wrong about 0.05 of the parts, 173 ms, one crop, bent boxes        | 11 of 292 | 18 of 342   | 5 of 100 | 2 of 75  | 36 of 809: 0.044   | 3                | 0.65             |
| wrong about 0.05 of the parts, 223 ms, two crops, right boxes      | 17 of 379 | 23 of 519   | 2 of 80  | 2 of 50  | 44 of 1028: 0.043  | 3                | 0.63             |
| wrong about 0.05 of the parts, 223 ms, two crops, bent boxes       | 18 of 334 | 23 of 422   | 2 of 78  | 2 of 41  | 45 of 875: 0.051   | 4                | 0.57             |
| wrong about 0.05 of the parts, 30 a second, two crops, right boxes | 18 of 400 | 86 of 1770  | 5 of 100 | 3 of 100 | 112 of 2370: 0.047 | 10               | 0.97             |
| wrong about 0.05 of the parts, 30 a second, two crops, bent boxes  | 18 of 400 | 88 of 1758  | 5 of 100 | 3 of 100 | 114 of 2358: 0.048 | 10               | 0.97             |
| wrong about 0.1 of the parts, 173 ms, one crop, right boxes        | 32 of 310 | 42 of 414   | 9 of 100 | 6 of 83  | 89 of 907: 0.098   | 10               | 0.69             |
| wrong about 0.1 of the parts, 173 ms, one crop, bent boxes         | 28 of 296 | 38 of 348   | 9 of 100 | 5 of 74  | 80 of 818: 0.098   | 8                | 0.68             |
| wrong about 0.1 of the parts, 223 ms, two crops, right boxes       | 37 of 380 | 46 of 528   | 5 of 80  | 6 of 52  | 94 of 1040: 0.090  | 8                | 0.66             |
| wrong about 0.1 of the parts, 223 ms, two crops, bent boxes        | 36 of 335 | 46 of 427   | 5 of 78  | 6 of 43  | 93 of 883: 0.105   | 9                | 0.59             |
| wrong about 0.1 of the parts, 30 a second, two crops, right boxes  | 38 of 400 | 169 of 1770 | 9 of 100 | 8 of 100 | 224 of 2370: 0.095 | 19               | 0.98             |
| wrong about 0.1 of the parts, 30 a second, two crops, bent boxes   | 38 of 400 | 170 of 1760 | 9 of 100 | 8 of 100 | 225 of 2360: 0.095 | 19               | 0.98             |
| right in 0.9 of the looks, 173 ms, one crop, right boxes           | 1 of 292  | 0 of 392    | 0 of 100 | 0 of 81  | 1 of 865: 0.001    | 1                | 0.59             |
| right in 0.9 of the looks, 173 ms, one crop, bent boxes            | 0 of 281  | 0 of 321    | 0 of 100 | 0 of 67  | 0 of 769: 0.000    | 0                | 0.56             |
| right in 0.9 of the looks, 223 ms, two crops, right boxes          | 1 of 362  | 0 of 496    | 0 of 79  | 0 of 37  | 1 of 974: 0.001    | 0                | 0.53             |
| right in 0.9 of the looks, 223 ms, two crops, bent boxes           | 0 of 325  | 0 of 396    | 0 of 75  | 0 of 37  | 0 of 833: 0.000    | 0                | 0.48             |
| right in 0.9 of the looks, 30 a second, two crops, right boxes     | 0 of 400  | 0 of 1770   | 1 of 100 | 1 of 97  | 2 of 2367: 0.001   | 2                | 0.94             |
| right in 0.9 of the looks, 30 a second, two crops, bent boxes      | 0 of 400  | 0 of 1754   | 0 of 100 | 0 of 95  | 0 of 2349: 0.000   | 0                | 0.91             |
| right in 0.8 of the looks, 173 ms, one crop, right boxes           | 0 of 259  | 0 of 343    | 1 of 95  | 1 of 66  | 2 of 763: 0.003    | 2                | 0.53             |
| right in 0.8 of the looks, 173 ms, one crop, bent boxes            | 0 of 247  | 1 of 270    | 5 of 93  | 2 of 59  | 8 of 669: 0.012    | 8                | 0.51             |
| right in 0.8 of the looks, 223 ms, two crops, right boxes          | 0 of 326  | 1 of 416    | 1 of 75  | 0 of 35  | 2 of 852: 0.002    | 1                | 0.47             |
| right in 0.8 of the looks, 223 ms, two crops, bent boxes           | 0 of 277  | 1 of 338    | 4 of 74  | 1 of 28  | 6 of 717: 0.008    | 6                | 0.41             |
| right in 0.8 of the looks, 30 a second, two crops, right boxes     | 5 of 399  | 6 of 1770   | 0 of 97  | 1 of 80  | 12 of 2346: 0.005  | 4                | 0.89             |
| right in 0.8 of the looks, 30 a second, two crops, bent boxes      | 2 of 397  | 3 of 1752   | 0 of 97  | 4 of 87  | 9 of 2333: 0.004   | 4                | 0.88             |
| unsure, 173 ms, one crop, right boxes                              | 0 of 153  | 0 of 143    | 0 of 99  | 0 of 0   | 0 of 395: 0.000    | 0                | 0.32             |
| unsure, 173 ms, one crop, bent boxes                               | 0 of 133  | 0 of 126    | 0 of 93  | 0 of 0   | 0 of 352: 0.000    | 0                | 0.28             |
| unsure, 223 ms, two crops, right boxes                             | 0 of 218  | 0 of 169    | 0 of 76  | 0 of 0   | 0 of 463: 0.000    | 0                | 0.29             |
| unsure, 223 ms, two crops, bent boxes                              | 0 of 163  | 0 of 136    | 0 of 56  | 0 of 0   | 0 of 355: 0.000    | 0                | 0.22             |
| unsure, 30 a second, two crops, right boxes                        | 0 of 400  | 0 of 1764   | 0 of 100 | 0 of 32  | 0 of 2296: 0.000   | 0                | 0.77             |
| unsure, 30 a second, two crops, bent boxes                         | 0 of 400  | 0 of 1730   | 0 of 100 | 0 of 24  | 0 of 2254: 0.000   | 0                | 0.72             |
| always right, 173 ms, one crop, right boxes                        | 0 of 304  | 0 of 406    | 0 of 100 | 0 of 85  | 0 of 895: 0.000    | 0                | 0.61             |
| always right, 173 ms, one crop, bent boxes                         | 0 of 290  | 0 of 340    | 0 of 100 | 0 of 76  | 0 of 806: 0.000    | 0                | 0.59             |
| always right, 223 ms, two crops, right boxes                       | 0 of 378  | 0 of 511    | 0 of 80  | 0 of 49  | 0 of 1018: 0.000   | 0                | 0.58             |
| always right, 223 ms, two crops, bent boxes                        | 0 of 332  | 0 of 417    | 0 of 78  | 0 of 40  | 0 of 867: 0.000    | 0                | 0.50             |
| always right, 30 a second, two crops, right boxes                  | 0 of 400  | 0 of 1770   | 0 of 100 | 0 of 100 | 0 of 2370: 0.000   | 0                | 0.94             |
| always right, 30 a second, two crops, bent boxes                   | 0 of 400  | 0 of 1756   | 0 of 100 | 0 of 100 | 0 of 2356: 0.000   | 0                | 0.93             |
| calls nothing bad, 173 ms, one crop, right boxes                   | 0 of 304  | 0 of 406    | 0 of 100 | 0 of 85  | 0 of 895: 0.000    | 0                | 0.61             |
| calls nothing bad, 173 ms, one crop, bent boxes                    | 0 of 291  | 0 of 340    | 0 of 100 | 0 of 77  | 0 of 808: 0.000    | 0                | 0.59             |
| calls nothing bad, 223 ms, two crops, right boxes                  | 0 of 378  | 0 of 511    | 0 of 80  | 0 of 49  | 0 of 1018: 0.000   | 0                | 0.58             |
| calls nothing bad, 223 ms, two crops, bent boxes                   | 0 of 332  | 0 of 417    | 0 of 77  | 0 of 41  | 0 of 867: 0.000    | 0                | 0.50             |
| calls nothing bad, 30 a second, two crops, right boxes             | 0 of 400  | 0 of 1770   | 0 of 100 | 0 of 100 | 0 of 2370: 0.000   | 0                | 0.94             |
| calls nothing bad, 30 a second, two crops, bent boxes              | 1 of 400  | 2 of 1758   | 0 of 100 | 0 of 100 | 3 of 2358: 0.001   | 0                | 0.86             |

**Who gets a verdict,** with the scorer that is always right, which tests the machine and says nothing of evidence. It gives no wrong verdict in any row of the report. In brackets the 95 % interval, drawn by pairs of photographs. "Early" counts pictures; "frames to it" are frames of a film of 30 a second on right boxes, and are there for pictures that got a verdict.

| Who gets a verdict, always right               | Parts, right boxes  | Parts, bent boxes   | Pictures, right boxes | Pictures, bent boxes | Early, right / bent | Frames to it, p50 / p95 |
| ---------------------------------------------- | ------------------- | ------------------- | --------------------- | -------------------- | ------------------- | ----------------------- |
| candle, clean, 173 ms, one crop                | 0.76 (0.71 to 0.81) | 0.72 (0.68 to 0.77) | 0.48 (0.39 to 0.57)   | 0.49 (0.41 to 0.57)  | 0 / 0               | 37 / 64                 |
| candle, clean, 223 ms, two crops               | 0.94 (0.90 to 0.98) | 0.83 (0.77 to 0.88) | 0.92 (0.86 to 0.97)   | 0.69 (0.60 to 0.78)  | 0 / 2               | 37 / 47                 |
| candle, clean, 30 a second, two crops          | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 11 / 15                 |
| candle, clean, 74 ms, two crops                | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 14 / 19                 |
| capsules, clean, 173 ms, one crop              | 0.22 (0.21 to 0.24) | 0.19 (0.17 to 0.20) | 0.12 (0.06 to 0.18)   | 0.11 (0.06 to 0.17)  | 0 / 4               | 45 / 65                 |
| capsules, clean, 223 ms, two crops             | 0.28 (0.24 to 0.31) | 0.23 (0.19 to 0.26) | 0.10 (0.05 to 0.16)   | 0.14 (0.08 to 0.20)  | 0 / 6               | 49 / 64                 |
| capsules, clean, 30 a second, two crops        | 0.96 (0.95 to 0.98) | 0.96 (0.94 to 0.97) | 0.77 (0.70 to 0.84)   | 0.70 (0.62 to 0.77)  | 1 / 33              | 9 / 18                  |
| capsules, clean, 74 ms, two crops              | 0.94 (0.92 to 0.96) | 0.89 (0.87 to 0.91) | 0.71 (0.64 to 0.78)   | 0.50 (0.44 to 0.56)  | 1 / 21              | 32 / 53                 |
| cashew, clean, 173 ms, one crop                | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 20 / 29                 |
| cashew, clean, 223 ms, two crops               | 0.80 (0.68 to 0.90) | 0.78 (0.66 to 0.88) | 0.80 (0.68 to 0.90)   | 0.78 (0.66 to 0.88)  | 0 / 0               | 23 / 29                 |
| cashew, clean, 30 a second, two crops          | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 15 / 21                 |
| cashew, clean, 74 ms, two crops                | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 16 / 23                 |
| pcb1, clean, 173 ms, one crop                  | 0.85 (0.79 to 0.91) | 0.76 (0.68 to 0.83) | 0.85 (0.79 to 0.91)   | 0.76 (0.68 to 0.83)  | 0 / 0               | 29 / 39                 |
| pcb1, clean, 223 ms, two crops                 | 0.49 (0.39 to 0.60) | 0.40 (0.30 to 0.51) | 0.49 (0.39 to 0.60)   | 0.40 (0.30 to 0.51)  | 0 / 0               | 35 / 49                 |
| pcb1, clean, 30 a second, two crops            | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 23 / 32                 |
| pcb1, clean, 74 ms, two crops                  | 1.00 (1.00 to 1.00) | 0.99 (0.97 to 1.00) | 1.00 (1.00 to 1.00)   | 0.99 (0.97 to 1.00)  | 0 / 0               | 24 / 36                 |
| candle, severe drops, 173 ms, one crop         | 0.66 (0.60 to 0.72) | 0.61 (0.56 to 0.67) | 0.43 (0.35 to 0.51)   | 0.41 (0.33 to 0.49)  | 0 / 0               | 38 / 68                 |
| candle, severe drops, 223 ms, two crops        | 0.74 (0.66 to 0.82) | 0.60 (0.52 to 0.68) | 0.69 (0.59 to 0.79)   | 0.46 (0.36 to 0.56)  | 0 / 1               | 39 / 54                 |
| candle, severe drops, 30 a second, two crops   | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 15 / 25                 |
| candle, severe drops, 74 ms, two crops         | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 16 / 28                 |
| capsules, severe drops, 173 ms, one crop       | 0.18 (0.16 to 0.20) | 0.15 (0.13 to 0.17) | 0.14 (0.08 to 0.20)   | 0.07 (0.03 to 0.12)  | 0 / 5               | 53 / 73                 |
| capsules, severe drops, 223 ms, two crops      | 0.21 (0.17 to 0.24) | 0.17 (0.14 to 0.20) | 0.10 (0.05 to 0.16)   | 0.12 (0.06 to 0.18)  | 0 / 2               | 47 / 66                 |
| capsules, severe drops, 30 a second, two crops | 0.96 (0.95 to 0.97) | 0.93 (0.91 to 0.95) | 0.75 (0.68 to 0.82)   | 0.63 (0.56 to 0.71)  | 1 / 17              | 18 / 40                 |
| capsules, severe drops, 74 ms, two crops       | 0.83 (0.78 to 0.87) | 0.75 (0.71 to 0.80) | 0.53 (0.45 to 0.60)   | 0.39 (0.32 to 0.46)  | 0 / 13              | 35 / 57                 |
| cashew, severe drops, 173 ms, one crop         | 1.00 (1.00 to 1.00) | 0.94 (0.89 to 0.98) | 1.00 (1.00 to 1.00)   | 0.94 (0.89 to 0.98)  | 0 / 0               | 22 / 37                 |
| cashew, severe drops, 223 ms, two crops        | 0.76 (0.65 to 0.86) | 0.66 (0.54 to 0.77) | 0.76 (0.65 to 0.86)   | 0.66 (0.54 to 0.77)  | 0 / 0               | 27 / 40                 |
| cashew, severe drops, 30 a second, two crops   | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 17 / 30                 |
| cashew, severe drops, 74 ms, two crops         | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00) | 1.00 (1.00 to 1.00)   | 1.00 (1.00 to 1.00)  | 0 / 0               | 18 / 30                 |
| pcb1, severe drops, 173 ms, one crop           | 0.75 (0.65 to 0.84) | 0.66 (0.56 to 0.76) | 0.75 (0.65 to 0.84)   | 0.66 (0.56 to 0.76)  | 0 / 0               | 30 / 44                 |
| pcb1, severe drops, 223 ms, two crops          | 0.46 (0.35 to 0.57) | 0.41 (0.30 to 0.52) | 0.46 (0.35 to 0.57)   | 0.41 (0.30 to 0.52)  | 0 / 0               | 34 / 48                 |
| pcb1, severe drops, 30 a second, two crops     | 0.99 (0.97 to 1.00) | 0.95 (0.90 to 0.99) | 0.99 (0.97 to 1.00)   | 0.95 (0.90 to 0.99)  | 0 / 0               | 25 / 38                 |
| pcb1, severe drops, 74 ms, two crops           | 0.98 (0.95 to 1.00) | 0.93 (0.87 to 0.98) | 0.98 (0.95 to 1.00)   | 0.93 (0.87 to 0.98)  | 0 / 0               | 26 / 42                 |
| candle, severe shake, 173 ms, one crop         | 0.04 (0.02 to 0.07) | 0.04 (0.01 to 0.06) | 0.09 (0.04 to 0.15)   | 0.05 (0.01 to 0.10)  | 0 / 0               | 43 / 60                 |
| candle, severe shake, 223 ms, two crops        | 0.07 (0.03 to 0.12) | 0.04 (0.01 to 0.09) | 0.07 (0.02 to 0.12)   | 0.04 (0.01 to 0.08)  | 0 / 0               | 27 / 46                 |
| candle, severe shake, 30 a second, two crops   | 0.13 (0.05 to 0.23) | 0.13 (0.05 to 0.22) | 0.13 (0.05 to 0.23)   | 0.12 (0.04 to 0.22)  | 0 / 0               | 14 / 44                 |
| candle, severe shake, 74 ms, two crops         | 0.09 (0.03 to 0.17) | 0.09 (0.02 to 0.16) | 0.09 (0.02 to 0.17)   | 0.08 (0.02 to 0.15)  | 0 / 0               | 20 / 47                 |
| capsules, severe shake, 173 ms, one crop       | 0.01 (0.01 to 0.02) | 0.01 (0.00 to 0.01) | 0.00 (0.00 to 0.00)   | 0.00 (0.00 to 0.00)  | 0 / 0               | – / –                   |
| capsules, severe shake, 223 ms, two crops      | 0.01 (0.00 to 0.02) | 0.01 (0.00 to 0.01) | 0.00 (0.00 to 0.00)   | 0.00 (0.00 to 0.00)  | 1 / 1               | – / –                   |
| capsules, severe shake, 30 a second, two crops | 0.26 (0.16 to 0.37) | 0.24 (0.14 to 0.34) | 0.20 (0.10 to 0.31)   | 0.15 (0.08 to 0.23)  | 0 / 4               | 14 / 67                 |
| capsules, severe shake, 74 ms, two crops       | 0.09 (0.04 to 0.14) | 0.08 (0.04 to 0.12) | 0.10 (0.04 to 0.16)   | 0.05 (0.01 to 0.09)  | 0 / 1               | 49 / 70                 |
| cashew, severe shake, 173 ms, one crop         | 0.06 (0.01 to 0.13) | 0.04 (0.00 to 0.10) | 0.06 (0.01 to 0.13)   | 0.04 (0.00 to 0.10)  | 0 / 0               | 46 / 60                 |
| cashew, severe shake, 223 ms, two crops        | 0.03 (0.00 to 0.08) | 0.02 (0.00 to 0.05) | 0.03 (0.00 to 0.08)   | 0.02 (0.00 to 0.05)  | 0 / 0               | 25 / 39                 |
| cashew, severe shake, 30 a second, two crops   | 0.35 (0.23 to 0.47) | 0.35 (0.23 to 0.47) | 0.35 (0.23 to 0.47)   | 0.35 (0.23 to 0.47)  | 0 / 0               | 16 / 36                 |
| cashew, severe shake, 74 ms, two crops         | 0.13 (0.05 to 0.23) | 0.11 (0.03 to 0.20) | 0.13 (0.05 to 0.23)   | 0.11 (0.03 to 0.20)  | 0 / 0               | 20 / 49                 |
| pcb1, severe shake, 173 ms, one crop           | 0.02 (0.00 to 0.05) | 0.02 (0.00 to 0.05) | 0.02 (0.00 to 0.05)   | 0.02 (0.00 to 0.05)  | 0 / 0               | 16 / 27                 |
| pcb1, severe shake, 223 ms, two crops          | 0.05 (0.01 to 0.09) | 0.04 (0.01 to 0.08) | 0.05 (0.01 to 0.09)   | 0.04 (0.01 to 0.08)  | 0 / 0               | 21 / 43                 |
| pcb1, severe shake, 30 a second, two crops     | 0.15 (0.06 to 0.26) | 0.15 (0.06 to 0.26) | 0.15 (0.06 to 0.26)   | 0.15 (0.06 to 0.26)  | 0 / 0               | 21 / 32                 |
| pcb1, severe shake, 74 ms, two crops           | 0.04 (0.00 to 0.10) | 0.04 (0.00 to 0.10) | 0.04 (0.00 to 0.10)   | 0.04 (0.00 to 0.10)  | 0 / 0               | 25 / 40                 |

**With which word the numbers leave.** PASS, FAIL and the reasons of a HOLD add up to all numbers. On bent boxes a part can have several, and a box on nothing has one too.

| With which word the numbers leave                                               | Numbers | PASS | FAIL | partly out of view | too small | not a known part | the gate's word | movement not known | not sure | did not move | not enough looks |
| ------------------------------------------------------------------------------- | ------- | ---- | ---- | ------------------ | --------- | ---------------- | --------------- | ------------------ | -------- | ------------ | ---------------- |
| candle, clean, 173 ms, one crop, right boxes, always right                      | 400     | 262  | 42   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 96               |
| candle, clean, 223 ms, two crops, right boxes, always right                     | 400     | 324  | 54   | 0                  | 0         | 0                | 0               | 4                  | 0        | 0            | 18               |
| candle, clean, 30 a second, two crops, right boxes, always right                | 400     | 344  | 56   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 0                |
| capsules, clean, 173 ms, one crop, right boxes, always right                    | 1837    | 395  | 12   | 0                  | 67        | 0                | 0               | 14                 | 0        | 0            | 1349             |
| capsules, clean, 223 ms, two crops, right boxes, always right                   | 1837    | 504  | 10   | 0                  | 67        | 0                | 0               | 200                | 0        | 0            | 1056             |
| capsules, clean, 30 a second, two crops, right boxes, always right              | 1837    | 1725 | 49   | 0                  | 63        | 0                | 0               | 0                  | 0        | 0            | 0                |
| cashew, clean, 173 ms, one crop, right boxes, always right                      | 100     | 50   | 50   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 0                |
| cashew, clean, 223 ms, two crops, right boxes, always right                     | 100     | 40   | 40   | 0                  | 0         | 0                | 0               | 20                 | 0        | 0            | 0                |
| cashew, clean, 30 a second, two crops, right boxes, always right                | 100     | 50   | 50   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 0                |
| pcb1, clean, 173 ms, one crop, right boxes, always right                        | 100     | 35   | 50   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 15               |
| pcb1, clean, 223 ms, two crops, right boxes, always right                       | 100     | 14   | 35   | 0                  | 0         | 0                | 0               | 31                 | 0        | 0            | 20               |
| pcb1, clean, 30 a second, two crops, right boxes, always right                  | 100     | 50   | 50   | 0                  | 0         | 0                | 0               | 0                  | 0        | 0            | 0                |
| candle, clean, 173 ms, one crop, bent boxes, always right                       | 612     | 244  | 46   | 12                 | 0         | 56               | 0               | 27                 | 0        | 0            | 227              |
| candle, clean, 223 ms, two crops, bent boxes, always right                      | 626     | 285  | 50   | 24                 | 0         | 71               | 0               | 44                 | 0        | 0            | 152              |
| candle, clean, 30 a second, two crops, bent boxes, always right                 | 644     | 347  | 56   | 1                  | 0         | 234              | 0               | 3                  | 0        | 0            | 3                |
| capsules, clean, 173 ms, one crop, bent boxes, always right                     | 2327    | 341  | 11   | 80                 | 78        | 38               | 0               | 64                 | 1        | 0            | 1714             |
| capsules, clean, 223 ms, two crops, bent boxes, always right                    | 2323    | 424  | 14   | 87                 | 79        | 31               | 0               | 333                | 0        | 0            | 1355             |
| capsules, clean, 30 a second, two crops, bent boxes, always right               | 2198    | 1808 | 54   | 35                 | 19        | 214              | 0               | 3                  | 0        | 0            | 65               |
| cashew, clean, 173 ms, one crop, bent boxes, always right                       | 259     | 50   | 51   | 5                  | 0         | 108              | 0               | 19                 | 0        | 0            | 26               |
| cashew, clean, 223 ms, two crops, bent boxes, always right                      | 255     | 38   | 40   | 10                 | 0         | 93               | 0               | 68                 | 0        | 0            | 6                |
| cashew, clean, 30 a second, two crops, bent boxes, always right                 | 306     | 50   | 50   | 1                  | 0         | 202              | 0               | 2                  | 0        | 0            | 1                |
| pcb1, clean, 173 ms, one crop, bent boxes, always right                         | 280     | 28   | 48   | 15                 | 0         | 132              | 0               | 15                 | 0        | 0            | 42               |
| pcb1, clean, 223 ms, two crops, bent boxes, always right                        | 267     | 10   | 30   | 23                 | 0         | 91               | 0               | 82                 | 0        | 0            | 31               |
| pcb1, clean, 30 a second, two crops, bent boxes, always right                   | 327     | 50   | 50   | 2                  | 0         | 218              | 0               | 5                  | 0        | 0            | 2                |
| candle, clean, 173 ms, one crop, right boxes, right in 0.8 of the looks         | 400     | 221  | 38   | 0                  | 0         | 0                | 0               | 0                  | 16       | 0            | 125              |
| candle, clean, 223 ms, two crops, right boxes, right in 0.8 of the looks        | 400     | 280  | 46   | 0                  | 0         | 0                | 0               | 4                  | 33       | 0            | 37               |
| candle, clean, 30 a second, two crops, right boxes, right in 0.8 of the looks   | 400     | 342  | 57   | 0                  | 0         | 0                | 0               | 0                  | 1        | 0            | 0                |
| capsules, clean, 173 ms, one crop, right boxes, right in 0.8 of the looks       | 1837    | 334  | 9    | 0                  | 67        | 0                | 0               | 14                 | 34       | 0            | 1379             |
| capsules, clean, 223 ms, two crops, right boxes, right in 0.8 of the looks      | 1837    | 407  | 11   | 0                  | 67        | 0                | 0               | 200                | 56       | 0            | 1096             |
| capsules, clean, 30 a second, two crops, right boxes, right in 0.8 of the looks | 1837    | 1720 | 53   | 0                  | 63        | 0                | 0               | 0                  | 1        | 0            | 0                |
| cashew, clean, 173 ms, one crop, right boxes, right in 0.8 of the looks         | 100     | 49   | 46   | 0                  | 0         | 0                | 0               | 0                  | 5        | 0            | 0                |
| cashew, clean, 223 ms, two crops, right boxes, right in 0.8 of the looks        | 100     | 37   | 38   | 0                  | 0         | 0                | 0               | 20                 | 5        | 0            | 0                |
| cashew, clean, 30 a second, two crops, right boxes, right in 0.8 of the looks   | 100     | 48   | 49   | 0                  | 0         | 0                | 0               | 0                  | 3        | 0            | 0                |
| pcb1, clean, 173 ms, one crop, right boxes, right in 0.8 of the looks           | 100     | 30   | 36   | 0                  | 0         | 0                | 0               | 0                  | 12       | 0            | 22               |
| pcb1, clean, 223 ms, two crops, right boxes, right in 0.8 of the looks          | 100     | 12   | 23   | 0                  | 0         | 0                | 0               | 31                 | 4        | 0            | 30               |
| pcb1, clean, 30 a second, two crops, right boxes, right in 0.8 of the looks     | 100     | 39   | 41   | 0                  | 0         | 0                | 0               | 0                  | 20       | 0            | 0                |
| candle, clean, 173 ms, one crop, bent boxes, right in 0.8 of the looks          | 612     | 205  | 42   | 12                 | 0         | 60               | 0               | 27                 | 19       | 0            | 247              |
| candle, clean, 223 ms, two crops, bent boxes, right in 0.8 of the looks         | 626     | 234  | 45   | 24                 | 0         | 67               | 0               | 44                 | 41       | 0            | 171              |
| candle, clean, 30 a second, two crops, bent boxes, right in 0.8 of the looks    | 644     | 342  | 58   | 1                  | 0         | 233              | 0               | 3                  | 3        | 0            | 4                |
| capsules, clean, 173 ms, one crop, bent boxes, right in 0.8 of the looks        | 2327    | 274  | 10   | 80                 | 78        | 39               | 0               | 64                 | 30       | 0            | 1752             |
| capsules, clean, 223 ms, two crops, bent boxes, right in 0.8 of the looks       | 2323    | 344  | 11   | 87                 | 79        | 32               | 0               | 333                | 53       | 0            | 1384             |
| capsules, clean, 30 a second, two crops, bent boxes, right in 0.8 of the looks  | 2198    | 1785 | 54   | 35                 | 21        | 200              | 0               | 3                  | 10       | 0            | 90               |
| cashew, clean, 173 ms, one crop, bent boxes, right in 0.8 of the looks          | 259     | 50   | 43   | 5                  | 0         | 103              | 0               | 19                 | 7        | 0            | 32               |
| cashew, clean, 223 ms, two crops, bent boxes, right in 0.8 of the looks         | 255     | 41   | 33   | 10                 | 0         | 93               | 0               | 68                 | 4        | 0            | 6                |
| cashew, clean, 30 a second, two crops, bent boxes, right in 0.8 of the looks    | 306     | 48   | 49   | 1                  | 0         | 202              | 0               | 2                  | 3        | 0            | 1                |
| pcb1, clean, 173 ms, one crop, bent boxes, right in 0.8 of the looks            | 280     | 27   | 32   | 15                 | 0         | 131              | 0               | 15                 | 9        | 0            | 51               |
| pcb1, clean, 223 ms, two crops, bent boxes, right in 0.8 of the looks           | 267     | 8    | 20   | 23                 | 0         | 91               | 0               | 83                 | 5        | 0            | 37               |
| pcb1, clean, 30 a second, two crops, bent boxes, right in 0.8 of the looks      | 327     | 49   | 38   | 2                  | 0         | 218              | 0               | 5                  | 13       | 0            | 2                |

**What goes wrong with numbers on bent boxes,** with the scorer that is always right of parts.

| Numbers that lie, bent boxes                         | Numbers with a verdict | Untrue of one of their parts | FAIL on nothing if the scorer calls nothing bad | Pictures with an early verdict |
| ---------------------------------------------------- | ---------------------- | ---------------------------- | ----------------------------------------------- | ------------------------------ |
| candle, clean, 173 ms, one crop, bent                | 290                    | 0                            | 1                                               | 0                              |
| candle, clean, 223 ms, two crops, bent               | 335                    | 1                            | 0                                               | 2                              |
| candle, clean, 30 a second, two crops, bent          | 403                    | 0                            | 37                                              | 0                              |
| capsules, clean, 173 ms, one crop, bent              | 352                    | 0                            | 0                                               | 4                              |
| capsules, clean, 223 ms, two crops, bent             | 438                    | 0                            | 0                                               | 6                              |
| capsules, clean, 30 a second, two crops, bent        | 1862                   | 5                            | 45                                              | 33                             |
| cashew, clean, 173 ms, one crop, bent                | 101                    | 0                            | 1                                               | 0                              |
| cashew, clean, 223 ms, two crops, bent               | 78                     | 0                            | 0                                               | 0                              |
| cashew, clean, 30 a second, two crops, bent          | 100                    | 0                            | 4                                               | 0                              |
| pcb1, clean, 173 ms, one crop, bent                  | 76                     | 0                            | 0                                               | 0                              |
| pcb1, clean, 223 ms, two crops, bent                 | 40                     | 0                            | 0                                               | 0                              |
| pcb1, clean, 30 a second, two crops, bent            | 100                    | 0                            | 3                                               | 0                              |
| candle, severe drops, 173 ms, one crop, bent         | 244                    | 0                            | 0                                               | 0                              |
| candle, severe drops, 223 ms, two crops, bent        | 241                    | 2                            | 0                                               | 1                              |
| candle, severe drops, 30 a second, two crops, bent   | 402                    | 0                            | 14                                              | 0                              |
| capsules, severe drops, 173 ms, one crop, bent       | 289                    | 2                            | 0                                               | 5                              |
| capsules, severe drops, 223 ms, two crops, bent      | 331                    | 1                            | 0                                               | 2                              |
| capsules, severe drops, 30 a second, two crops, bent | 1788                   | 5                            | 22                                              | 17                             |
| cashew, severe drops, 173 ms, one crop, bent         | 96                     | 0                            | 0                                               | 0                              |
| cashew, severe drops, 223 ms, two crops, bent        | 66                     | 0                            | 0                                               | 0                              |
| cashew, severe drops, 30 a second, two crops, bent   | 101                    | 0                            | 2                                               | 0                              |
| pcb1, severe drops, 173 ms, one crop, bent           | 66                     | 0                            | 0                                               | 0                              |
| pcb1, severe drops, 223 ms, two crops, bent          | 41                     | 0                            | 0                                               | 0                              |
| pcb1, severe drops, 30 a second, two crops, bent     | 95                     | 0                            | 0                                               | 0                              |
| candle, severe shake, 173 ms, one crop, bent         | 14                     | 0                            | 0                                               | 0                              |
| candle, severe shake, 223 ms, two crops, bent        | 17                     | 0                            | 0                                               | 0                              |
| candle, severe shake, 30 a second, two crops, bent   | 51                     | 0                            | 4                                               | 0                              |
| capsules, severe shake, 173 ms, one crop, bent       | 17                     | 0                            | 0                                               | 0                              |
| capsules, severe shake, 223 ms, two crops, bent      | 12                     | 0                            | 0                                               | 1                              |
| capsules, severe shake, 30 a second, two crops, bent | 479                    | 3                            | 8                                               | 4                              |
| cashew, severe shake, 173 ms, one crop, bent         | 4                      | 0                            | 0                                               | 0                              |
| cashew, severe shake, 223 ms, two crops, bent        | 2                      | 0                            | 0                                               | 0                              |
| cashew, severe shake, 30 a second, two crops, bent   | 36                     | 0                            | 3                                               | 0                              |
| pcb1, severe shake, 173 ms, one crop, bent           | 2                      | 0                            | 0                                               | 0                              |
| pcb1, severe shake, 223 ms, two crops, bent          | 4                      | 0                            | 0                                               | 0                              |
| pcb1, severe shake, 30 a second, two crops, bent     | 15                     | 0                            | 0                                               | 0                              |

**Every condition,** 400 pictures in each cell, in brackets the four categories in the order candle, capsules, cashew, pcb1, 100 pictures each.

| Pictures covered, always right, right boxes | Asked at 30           | 173 ms, one crop                  | 223 ms, two crops                 | 30 a second, two crops            |
| ------------------------------------------- | --------------------- | --------------------------------- | --------------------------------- | --------------------------------- |
| clean                                       | at least 0.90         | 0.613 (0.48 / 0.12 / 1.00 / 0.85) | 0.578 (0.92 / 0.10 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| dim-mild                                    | at least 0.75         | 0.578 (0.36 / 0.10 / 1.00 / 0.85) | 0.507 (0.62 / 0.12 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| dim-moderate                                | at least 0.50         | 0.407 (0.13 / 0.06 / 0.62 / 0.82) | 0.245 (0.17 / 0.05 / 0.33 / 0.43) | 0.760 (0.61 / 0.57 / 0.86 / 1.00) |
| dim-severe                                  | at most 0.20          | 0.000 (0.00 / 0.00 / 0.00 / 0.00) | 0.000 (0.00 / 0.00 / 0.00 / 0.00) | 0.000 (0.00 / 0.00 / 0.00 / 0.00) |
| motion-mild                                 | at least 0.75         | 0.505 (0.14 / 0.09 / 1.00 / 0.79) | 0.427 (0.15 / 0.15 / 0.88 / 0.53) | 0.915 (0.91 / 0.75 / 1.00 / 1.00) |
| motion-moderate                             | at least 0.50, missed | 0.220 (0.00 / 0.02 / 0.76 / 0.10) | 0.177 (0.00 / 0.01 / 0.64 / 0.06) | 0.407 (0.07 / 0.11 / 0.98 / 0.47) |
| motion-severe                               | at most 0.20          | 0.060 (0.00 / 0.00 / 0.24 / 0.00) | 0.028 (0.00 / 0.00 / 0.11 / 0.00) | 0.145 (0.01 / 0.00 / 0.53 / 0.04) |
| defocus-mild                                | at least 0.75         | 0.550 (0.20 / 0.15 / 1.00 / 0.85) | 0.443 (0.30 / 0.12 / 0.81 / 0.54) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| defocus-moderate                            | at least 0.50         | 0.360 (0.00 / 0.01 / 0.98 / 0.45) | 0.287 (0.00 / 0.02 / 0.83 / 0.30) | 0.647 (0.20 / 0.42 / 1.00 / 0.97) |
| defocus-severe                              | at most 0.20          | 0.003 (0.00 / 0.00 / 0.01 / 0.00) | 0.000 (0.00 / 0.00 / 0.00 / 0.00) | 0.018 (0.00 / 0.00 / 0.07 / 0.00) |
| noise-mild                                  | at least 0.75         | 0.600 (0.40 / 0.15 / 1.00 / 0.85) | 0.532 (0.73 / 0.11 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| noise-moderate                              | at least 0.50         | 0.535 (0.29 / 0.07 / 0.94 / 0.84) | 0.440 (0.50 / 0.11 / 0.69 / 0.46) | 0.927 (1.00 / 0.71 / 1.00 / 1.00) |
| noise-severe                                | at most 0.20          | 0.000 (0.00 / 0.00 / 0.00 / 0.00) | 0.000 (0.00 / 0.00 / 0.00 / 0.00) | 0.018 (0.05 / 0.00 / 0.02 / 0.00) |
| jpeg-mild                                   | at least 0.75         | 0.608 (0.45 / 0.13 / 1.00 / 0.85) | 0.570 (0.89 / 0.10 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| jpeg-moderate                               | at least 0.50         | 0.610 (0.45 / 0.14 / 1.00 / 0.85) | 0.560 (0.85 / 0.10 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| jpeg-severe                                 | at most 0.20, missed  | 0.540 (0.37 / 0.12 / 0.82 / 0.85) | 0.463 (0.68 / 0.10 / 0.57 / 0.50) | 0.930 (1.00 / 0.76 / 0.96 / 1.00) |
| glare-mild                                  | at least 0.75         | 0.620 (0.48 / 0.15 / 1.00 / 0.85) | 0.570 (0.89 / 0.10 / 0.80 / 0.49) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| glare-moderate                              | at least 0.50         | 0.578 (0.44 / 0.16 / 1.00 / 0.71) | 0.545 (0.84 / 0.13 / 0.80 / 0.41) | 0.935 (1.00 / 0.77 / 1.00 / 0.97) |
| glare-severe                                | at most 0.20          | 0.020 (0.01 / 0.00 / 0.07 / 0.00) | 0.015 (0.02 / 0.00 / 0.04 / 0.00) | 0.050 (0.06 / 0.05 / 0.09 / 0.00) |
| drops-mild                                  | at least 0.75         | 0.618 (0.49 / 0.13 / 1.00 / 0.85) | 0.573 (0.89 / 0.10 / 0.80 / 0.50) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| drops-moderate                              | at least 0.50         | 0.620 (0.50 / 0.11 / 1.00 / 0.87) | 0.532 (0.80 / 0.11 / 0.77 / 0.45) | 0.943 (1.00 / 0.77 / 1.00 / 1.00) |
| drops-severe                                | at least 0.50         | 0.580 (0.43 / 0.14 / 1.00 / 0.75) | 0.502 (0.69 / 0.10 / 0.76 / 0.46) | 0.935 (1.00 / 0.75 / 1.00 / 0.99) |
| shake-mild                                  | at least 0.75         | 0.610 (0.48 / 0.12 / 1.00 / 0.84) | 0.590 (0.87 / 0.13 / 0.78 / 0.58) | 0.948 (1.00 / 0.79 / 1.00 / 1.00) |
| shake-moderate                              | at least 0.50         | 0.405 (0.34 / 0.06 / 0.69 / 0.53) | 0.400 (0.72 / 0.09 / 0.36 / 0.43) | 0.595 (0.46 / 0.59 / 0.70 / 0.63) |
| shake-severe                                | at most 0.20, missed  | 0.043 (0.09 / 0.00 / 0.06 / 0.02) | 0.037 (0.07 / 0.00 / 0.03 / 0.05) | 0.207 (0.13 / 0.20 / 0.35 / 0.15) |

**The gates of entry 7 that are not about coverage.**

| Entry 7's other gates, always right | Asked        | Found  | Met |
| ----------------------------------- | ------------ | ------ | --- |
| early verdicts, clean               | at most 0.05 | 0.0025 | yes |
| early verdicts, drops-severe        | at most 0.05 | 0.0025 | yes |
| time p50, clean                     | at most 15   | 14     | yes |
| time p95, clean                     | at most 45   | 29     | yes |

## What it costs

Milliseconds a frame in Chrome on eight GitHub runners (run 53122342694 on `1b230db`), 200 frames at 6 a second on the drawn belt of [tracker.md](tracker.md). Every frame was worked twice, in turns: by the tracker with the choice of crops, and by the tracker with the verdicts, which make that choice themselves. There each frame has two crops, the looks never agree, so that no part is ever done, and the word of every number is asked for as the screen would. The slowest runner in each cell; "4×" is S1's throttle, and no phone.

| Slowest of eight runners                              | Even belt, p50 / p95 | Even belt, at 4× | Shaken by up to 25 px, p50 / p95 | Shaken by up to 25 px, at 4× |
| ----------------------------------------------------- | -------------------- | ---------------- | -------------------------------- | ---------------------------- |
| 18 on the belt: tracker and choice of crops           | 0.22 / 0.46          | 0.54 / 1.05      | 0.13 / 0.18                      | 0.65 / 1.28                  |
| 18 on the belt: tracker, choice of crops and verdicts | 0.25 / 0.50          | 0.63 / 1.05      | 0.14 / 0.19                      | 0.68 / 1.11                  |
| 40 on the belt: tracker and choice of crops           | 0.42 / 0.82          | 1.90 / 3.11      | 0.43 / 0.90                      | 1.90 / 2.53                  |
| 40 on the belt: tracker, choice of crops and verdicts | 0.44 / 0.84          | 2.01 / 3.11      | 0.46 / 0.88                      | 1.96 / 2.73                  |

**With 18 parts the whole row stays in the plan's 1 and 2 ms: 0.50 at the 95th percentile, and 1.11 at 4×.** With 40 it is 0.88 and 3.11, and at 4× that is over it, as it is without the verdicts. At the median the verdicts add at most 0.02 ms with 18 parts and 0.05 with 40, and 0.14 and 0.16 at 4×. At the 95th percentile what they add is lost in the spread between two takes of the same frame: in 14 of 64 pairs the tracker with the verdicts was the faster one. These runners were faster than those of entry 11, where the tracker alone took up to 0.60 and 1.34 with 18 parts; the most that the verdicts added here, 0.05 and 0.09, would fit there too.

## What of the counting is used again

`evals/src/evidence/` has 1,664 lines at `0488c93`.

| Part                                                | Lines | What for                                                                                                                                                                                                                          |
| --------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `judge.ts`, `count.ts`, `scorers.ts`, `seen.ts`     | 668   | **for entry 16 to use again:** how the machine's words become a hand-in that the harness takes, what is counted of it, the made scorers to set the real one beside, and the reading of shift, gate and movement without a picture |
| `judge.test.ts`, `seen.test.ts`                     | 364   | the tests of these                                                                                                                                                                                                                |
| `report.ts`, `tables.ts`, `main.ts`, `page.test.ts` | 557   | **for this page alone,** and to count once more if the machine changes                                                                                                                                                            |
| `alike.ts`                                          | 75    | **for one question of the rule,** whether SSIM finds a new view. It is answered; only `seen.ts` still calls it                                                                                                                    |

Entry 16 has the locator's boxes and the verifier's looks in place of the truth's and the made ones, so of `judge.ts` it takes the second half.

## What later entries must know

- **How it is called.** `verdictsOf()` once for each run. For every worked frame `choose(tracked, at, { word, notKnown }, crops)` with what the tracker and the gate said, which answers with the numbers that get a crop; `looked(number, look)` for each of them; `told(number)` for the screen; `leave(ended)` for the tracks that ended, and `leave(tracker.end())` when the run does. `evals/src/evidence/judge.ts` does all of it.
- **Entry 13, the verifier's fit.**
  - A look gives back a `ratio` and `defectInPart`, or "not a known part". The ratio is the logarithm of how much likelier the crop is from a defective part than from a good one, so it has to be calibrated; anything beyond 1.5 on either side counts as 1.5. The box is left, top, width and height in shares of the part's own box, and three of them have to lie on each other by an IoU of 0.3 or there is no FAIL.
  - **Three looks at one part are not three witnesses.** Report how often the verifier is wrong about a part in all its looks, and not only how often it is wrong in a look: the first is the share of wrong verdicts (answer 1).
  - Something has to say "not a known part" of a box on nothing (answer 5). Three such looks are enough, if there are more of them than views.
- **Entry 15, the locator.** The way between two views is measured from the middle of one box to the middle of the next, in the newer box's width. A box that jumps by a quarter of its width makes a view of nothing new. Bent boxes cost a phone 0.02 and 0.08 of the pictures, and what they do to numbers stands in [tracker.md](tracker.md).
- **Entry 16, end to end.**
  - Test has not been opened for this entry and waits for you.
  - **The switch is yours:** whether a part with a verdict gets the crops that nobody else wants. Today it gets none, so nothing is ever revised; the transition is there and held by its tests. More looks help only where looks err by themselves.
  - Moderate motion will miss its floor, and the early verdicts will be red as soon as the boxes are as bent as here (answers 6 and 7). Read the second by category before blaming the evidence.
  - Put the wrong verdicts beside every coverage.
- **Entry 17, the browser runtime.** A second crop is no gain by itself: it costs cashews and boards their verdicts (answer 3). With 18 parts the tracker and the verdicts stay in their row of the plan's budget, and with 40 at 4× they do not ([above](#what-it-costs)).
- **Entry 18, the replay inspector.** A phone does not inspect capsules. Of the boards at most 0.72 at 173 ms and 0.54 at 223 can be passed, for the others have no four views a quarter of their width apart. Show the sum as evidence, never as "19 to 1".
- **Entries 19 and 25.** A part that is held still never gets a verdict. Tell the visitor to move it, and draw the cashew across the picture by its own width at least.

**Notes to this entry that were not taken up.** [tracker.md](tracker.md) asks to tell `looksOf` after each crop how many more the part needs: the machine gives the choice of crops its own number instead, and `looksOf` keeps only the word. Entry 11's figures of who gets "enough looks" are therefore not this page's figures of who gets a verdict: a look there needs no quarter of a width and no known movement.
