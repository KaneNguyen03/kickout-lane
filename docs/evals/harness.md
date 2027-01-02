# The evaluation

Plan entry 7 (`docs/plan.md`, section 4). It says whether an inspector is good, and its gates were frozen before any inspector existed. The question it was built round: **who can pass without finding a defect?**

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## What an inspector is given, and what it hands in

**Given:** the category on the line, and the frames that arrive, one after another: the frame's number, its time in microseconds and its 1280 × 720 pixels. Not the picture's name, its label, its file, its condition or its truth. A sequence is called by an opaque name, 16 hexadecimal digits of a SHA-256, because the pack's names hold the label and a condition's name says how bad the light is.

**Handed in:** one JSON file, for every sequence it was given.

```json
{
  "format": 1,
  "inspector": "a name",
  "sequences": [
    {
      "sequence": "5f1c0e9a2b7d4c38",
      "stood": 41,
      "frames": [
        {
          "frame": 31,
          "tracks": [
            {
              "track": 1,
              "box": [612, 200.5, 217, 218],
              "verdict": null,
              "score": 0.2,
              "peak": [700.1, 310.2, 0.8]
            }
          ]
        }
      ]
    }
  ]
}
```

| Field     | Meaning                                                                                                                                                                                                                                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frame`   | the number of a frame that arrived, rising. A frame the inspector skipped, or in which it holds no track, may be left out                                                                                                                                                                                                          |
| `track`   | a whole number that stands for one part for as long as the inspector follows it                                                                                                                                                                                                                                                    |
| `box`     | left, top, width and height in the frame's pixels, for this frame                                                                                                                                                                                                                                                                  |
| `verdict` | `"PASS"`, `"FAIL"`, `"HOLD"`, or `null` while it is still collecting evidence                                                                                                                                                                                                                                                      |
| `reason`  | beside `"HOLD"` and nowhere else: `too dark`, `blurred`, `moving`, `too small`, `partly out of view` or `not a known part` (plan section 2), since entry 10 also `too noisy`, `too much glare` and `too compressed`, and since entry 11 `not enough looks`, and since entry 12 `movement not known`, `not sure` and `did not move` |
| `score`   | how defective the part looks so far; any finite number, higher is worse; `null` when there is none yet                                                                                                                                                                                                                             |
| `peak`    | the highest point of the heatmap in this frame: x and y in the frame's pixels, then its value; `null` when none was made. Values are compared across the whole sequence, so keep one scale                                                                                                                                         |
| `stood`   | when the sequence was decided, by the inspector's own words: the frame from which its verdict stood, or `null` if it has none. FAIL if any track's last word is FAIL, from the earliest such word; PASS if every track's last word is PASS, from the latest; otherwise none                                                        |

**Refused, in words, with the sequence and the frame named:** another format; a sequence nobody gave out, one handed in twice, one left out; a frame that never arrived, or out of order; a track twice in one frame; a box that is not four finite numbers, has no size, or lies wholly outside the frame; a verdict or a reason not listed above, a HOLD without a reason, a reason without a HOLD; a score or a peak that is not finite; a peak outside the frame; a track whose last word is `null`, since a part that leaves undecided is a HOLD with its reason; and a `stood` that the sequence's own frames contradict. A file with one refusal is not scored.

## How it is read

**Which part a track follows.** In each frame a track's box is set against the truth's upright part boxes, both cut to the frame. It lies on the part it agrees with best, if the agreement is at least 0.5: the overlap over the union (IoU). For a box that holds touching capsules the share of the track's box that lies inside it takes the place of the IoU. There the track's box must have a least area, cut to the frame: a quarter of the median area of the picture's single parts. The median is again the lower of two middle ones, and the area is the part's own, not that of the upright box round it. A smaller box lies on nothing, even at an IoU over 0.5. In a picture without a single part there is no least. The track's part is the one it lay on in most frames, the first in the picture's order on a tie, and it must have lain there in at least half of the frames it was handed in for. Otherwise it is **on nothing**.

**What a track says** is its verdict in its last frame, and it said so **since** the first frame of the last unbroken run of that verdict; frames it was not handed in for do not break a run. A verdict **counts** only if by then enough frames had shown the part whole: three for a FAIL and four for a PASS. **Whole** here and below means a share in view of at least 0.9: an inspector knows a part's edge only to a few pixels, and a part moves 14 to 26 a frame. Only frames that arrived count, and only those in which this track was handed in and its box lay on the part, so no other track can lend it a view. A word given too soon and taken back is early all the same, and is counted as such; the last word counts if it had its views. Those are the distinct views plan section 2 asks for, and each needs a frame of its own, so an earlier verdict rests on a frame counted twice or on none. One that does not count is a HOLD, `early verdict`. A word on nothing is never early: its FAIL counts and its PASS passes nothing.

**What a part gets.** FAIL if one of its tracks says FAIL; else PASS if one says PASS; else HOLD, with the reason of the holding track seen last (of two, the one that began later; of two that began and ended together, the later in the file), or `never tracked`. Its word stands from the earliest track that says it. A box of touching capsules is PASS only if every track on it says PASS, and then from the latest.

**What the picture gets,** which is the unit (plan section 4): FAIL if a part is FAIL or a track on nothing says FAIL; PASS if every part is PASS; else HOLD, with the reason most of its held parts have, the first in the picture's order on a tie. A picture failed only by a track on nothing was failed for no part of it: that is a false alarm on a normal picture, and gives neither coverage nor recall on any. A picture's sequence is counted once per condition. `stood` may differ from this reading, since the inspector does not know which parts it missed.

**The time to verdict** of a part runs from the first frame that showed it whole to the frame since which its verdict stands, both counted, on the clock of 30 frames a second, so a dropped frame costs time. A picture's is its slowest part's for PASS and its quickest FAIL's for FAIL. A HOLD has none, nor has a FAIL that lies on nothing.

**A part's score** is the last number its track handed in, whatever its verdict, the highest of its tracks'. **A picture's score** is the highest of its parts'; a score on nothing is not looked at. A comparison in which either side has no score counts 0, so leaving a score out never helps.

**The picture's one point.** Of all the peaks handed in for a sequence, one counts: the highest value among those in a frame where the track's part is whole in view, and those of tracks on nothing; on a tie the earliest frame, then the first in the file. One picture has one try, and one without any point misses.

**On the defect.** The point is turned back into the photograph. It hits when the track that handed it in fails its own part, with a word that counts, when that part is a defective one (or no defect of the picture touches a part), and when the point lies in a defect's box, grown on every side by 1/56 of the median longer side of the picture's part boxes (the lower of the two middle ones when their number is even), and at least half of that defect's box is in view in that frame. "In view" is asked of the defect's own box, before it is grown, and the edge of the grown box belongs to it. In the frame this is the turned box, not the upright one round it. The FAIL is asked for because a line that knows and says PASS has let the defect through; a point of a track on nothing never hits. The growth is half a cell of a 28 × 28 map laid over the part: without it a heatmap could name the right cell and miss a defect smaller than the cell. **Chance** uses the same shape in the same frame: the area of the grown boxes of the defects in view, over the area of those together with the part boxes that are whole in view, both as unions. A part whole at 0.9 but cut by the frame's edge is taken with its whole box. That is the smallest area a heatmap that can hit must cover, so an inspector cannot lower its chance by covering more. It is the chance of a point thrown evenly over that area, not of a clever blind one: a point at the middle of a part, or on its brightest spot, hits several times as often. So the gate stands on what the blind pointers get and not on chance. With no defect in view in that frame it is 0; for a picture without a point it is reckoned over the whole photograph.

**From what share in view a defect counts: 0.5.** That is the share at which the middle of its box enters the frame. At 0.5 the repair of entry 6's share moved no frame of the clean test set, where at 0.25, 0.75 and 0.9 it moved 14, 11 and 18.

**Small print.** A single part with two tracks handed in for one frame is a double, and then not also a change of track. A box that agrees equally with two parts lies on the first in the picture's order. The frame's edge belongs to the frame: a peak at x = 1,280 is inside, and a box that only touches the edge is outside. A sequence may have no track at all, with `stood` null, and a frame an empty list. A track on nothing beside a right FAIL changes nothing but its own count.

## The figures

Every figure names its condition, its category, how many pictures it counts (for a figure of parts, the pictures that hold such a part) and the coverage beside it. A figure over nothing is left out.

| Figure                   | What it is                                                                                                                                                                                                                                               | Interval, 95 %             |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| coverage                 | pictures with PASS, or with FAIL on one of their parts, over all pictures                                                                                                                                                                                | Wilson                     |
| early verdicts           | pictures in which a track's word came before the views it needs, over all pictures                                                                                                                                                                       | Wilson                     |
| defect recall            | anomalous pictures with FAIL on one of their parts, over all anomalous pictures; a HOLD is not found                                                                                                                                                     | Wilson                     |
| false alarm              | normal pictures with FAIL, over all normal pictures                                                                                                                                                                                                      | Wilson                     |
| committed wrong          | PASS on an anomalous picture, FAIL on a normal one, or a FAIL that lies on nothing, over the pictures with PASS or FAIL                                                                                                                                  | Wilson                     |
| time to verdict          | the median and the 95th percentile over the pictures that have one, by nearest rank                                                                                                                                                                      | none; the clock is virtual |
| same photograph          | in each anomalous picture, the share of pairs of a defective and a good part in which the defective one scores higher, a tie counting half; then the mean over pictures. Boxes of touching capsules are left out, and so is a picture without both kinds | bootstrap by picture       |
| peak on the defect       | anomalous pictures whose one point hits, over all anomalous pictures; no point is a miss                                                                                                                                                                 | Wilson                     |
| chance                   | the mean, over the anomalous pictures, of the chance above                                                                                                                                                                                               | none                       |
| picture AUROC            | over pairs of an anomalous and a normal picture of one category, the share in which the anomalous one scores higher, a tie counting half                                                                                                                 | bootstrap by picture       |
| part recall, false alarm | defective parts with FAIL over all defective parts, good parts with FAIL over all good parts                                                                                                                                                             | bootstrap by picture       |

- **Wilson** intervals count pictures within one condition, which are independent.
- **The bootstrap** draws pictures, never parts, frames or sequences: 2,000 times from a fixed seed, the 50th and the 1,950th of the sorted values. A figure over several conditions draws the picture with all its sequences.
- **Comparisons** of two results are paired by picture: wrong, right and held are compared apart, since a HOLD is neither right nor wrong; with _b_ pictures wrong only in the first and _c_ only in the second of _n_, the difference is (_b_ − _c_) / _n_ and its interval ± 1.96 × √(_b_ + _c_ − (_b_ − _c_)² / _n_) / _n_.
- **Also counted, never gated:** tracks on nothing; single parts with two tracks in one frame; single parts with two tracks that never met; the times a track's PASS or FAIL was followed by anything else; the median distance between a track's box and its part's, both cut to the frame, middle to middle in px, over every frame in which a track lies on its own single part, which is about one frame's travel when the boxes come a frame late; and the share of HOLD by reason.

## The two gates that look at the defect

On VisA no figure of the whole picture can show that a defect was found, because the photographs of the two labels differ apart from it (plan section 4, amendment of 28 December 2026). Two figures look at the defect itself, and each has a gate, on the clean test sequences and in each category apart. Both were set before any inspector existed, from the readers of light, size and place that had been tried until then.

| Gate                                                                                    | Figure asked for                     | Floor | What it was set from                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------ | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Same photograph:** candles (50 pictures) and capsules (44)                            | lower end of the 95 % interval above |  0.85 | a ridge on the light, size and place of each part beside its neighbours': 0.849 at most on pictures it had not learned from (capsules, test), 0.817 for candles                                                                                                                  |
| **Peak on the defect:** candles, capsules, cashews and PCB1, 50 anomalous pictures each | lower end of the 95 % interval above |  0.30 | a point on the brightest spot of any part, looked for in the still photograph: 0.30 of the capsule pictures of test (0.16 in the moving frames). A point on the darkest: 0.30 of PCB1's. The commonest place, learned on calibration: 0.22 at most on test. Chance: 0.02 to 0.12 |

**What a gate that is met shows.** That the inspector ranked the defective part above the good ones of its photograph, or that it pointed at the defect and failed that part. **It does not show that this took more than light and colour.** The independent review of this entry ([review](https://github.com/KaneNguyen03/kickout-lane/pull/6#pullrequestreview-6550120947), S16) showed that with a pointer of its own:

- **What it knows:** each part's box is laid on a map of 28 × 28 cells. A cell holds five numbers: lightness and two colour values against the part's own median, the spread of grey, and the contrast with the cells around it. From the good parts of calibration's normal pictures it learns each cell's mean and spread, and it points at the cell least like them. It never sees a defect or a defect's box.
- **What it gets,** with perfect boxes, one frame a part and FAIL for every part:

| Anomalous pictures of test it hits, 50 each, a verdict on every one |                  Candles |  Capsules |                  Cashews |            PCB1 |
| ------------------------------------------------------------------- | -----------------------: | --------: | -----------------------: | --------------: |
| on the still photographs                                            |          0.44, from 0.31 |      0.14 |          0.54, from 0.40 | 0.38, from 0.26 |
| on the clean moving frames, through this scorer                     | **0.50, from 0.37: met** | not tried | **0.46, from 0.33: met** | 0.36, from 0.24 |

**The recipe of that pointer,** as its author gives it in the [closing review](https://github.com/KaneNguyen03/kickout-lane/pull/6#pullrequestreview-6551135553) (S18):

1. For each part, take the middle one of the frames that show it whole. Cut out its upright box.
2. Turn the pixels into 8-bit Lab as OpenCV does. Shrink the cut-out by area to 112 × 112, then to 28 × 28, so a cell is 4 × 4 pixels.
3. A cell's five numbers: L, a and b, each less its median over the part's 784 cells; the standard deviation of L over the cell's 16 pixels; and the cell's L less the mean of the 5 × 5 cells round it.
4. Learn from the parts of calibration's 50 normal pictures of the category. Scale each picture to 0.85 × 720 px in height and turn it by −4.5, −2, 0, 2 and 4.5 degrees. Take the upright box round each turned box.
5. Keep the mean and the standard deviation of each number in each cell. Smooth the map of deviations by a Gaussian of 1 cell and add 2.0.
6. A cell's unlikeness is the mean over the five numbers of |value − mean| / deviation. Smooth that map by a Gaussian of 1 cell. The point is the middle of the highest cell, and that value is its height.

**What the words above leave open is worth up to 30 hits.** The reviewer wrote the pointer again in 64 readings that the description before this recipe allowed. Each learned from calibration's normal pictures and was tried on one clean moving frame for each part of calibration's defective pictures, a verdict on every one:

| Hits of 50 anomalous pictures                                                                              |    Candles |    Cashews |       PCB1 |
| ---------------------------------------------------------------------------------------------------------- | ---------: | ---------: | ---------: |
| the pointer by the recipe, calibration                                                                     |         29 |         22 |         20 |
| the pointer by the recipe, test                                                                            |         25 |         23 |         18 |
| 32 readings learned from upright parts: least, median, most                                                |  9, 22, 30 | 15, 24, 31 | 10, 15, 25 |
| 32 readings learned from tilted parts: least, median, most                                                 | 26, 37, 39 | 22, 33, 37 | 19, 25, 32 |
| the plainest tilted reading: each cell's own spread, no smoothing, the root of the mean square of the five |         39 |         35 |         31 |

The recipe is written again rightly when it hits the first two rows. It is not the strongest: most tilted readings beat it on calibration. How strong the 32 are on test is not known, for nobody has looked. The strongest pointer of this kind that entry 13 found on calibration was read on test once, on the moving pictures: its one point lies on the defect in 31 of 50 pictures of candles, 31 of cashews and 31 of boards, whatever the word ([verifier.md](../verifier.md)).

- **For cashews the peak is the only one of the two gates there is.** So there a reader of light and colour alone meets all that is asked about the defect. That is the review's pointer, which fails every part. Entry 13's verifier runs light for cashews too, with the machine's word, and misses this gate on test ([verifier.md](../verifier.md)).
- **Within the photograph** the review's strongest reader of light, colour, size and place, a kernel machine, reached 0.873 on capsules (from 0.814, 44 pictures) and 0.795 on candles (from 0.722, 50). It met that gate nowhere.

**Why the floors were not raised.** The pointer is no cheat. It never saw a defect and does point at one in about half the pictures, which makes it the simplest honest inspector there is. At a floor of 0.55 an inspector would need 35 hits of 50, and the gate would still not say what it took. So the sentence "sees more than light and colour" never rests on a gate. It rests on a **comparison with this pointer on the same pictures**, which entry 13 brings in.

**The photograph does not take light away.** The defective and the good parts lie on one cloth under one light, and light still tells them apart: within a capsule photograph the 95th percentile of a part's grey alone ranks the defective capsule over a good one 0.83 of the time on test and 0.71 on calibration. Part of that is the defect itself, since a crushed capsule shines. Part of it is not: with the defect's box blanked out in every part of the photograph, the same ridge still gets 0.70 and 0.72 on capsules and 0.66 and 0.75 on candles (test, calibration). A gate at "better than chance", 0.5, would have been met by a light meter.

**How the floors were set.** By one rule, once, before any inspector existed: the highest figure that a reader of light, size or place had got in the looks logged until then, on either set, on pictures it had not learned from, rounded up to the next 0.05. The readers were single numbers, a ridge, seven kinds of blind pointer and two-step pointers that let light pick the part. The rule was not applied again to the review's stronger readers: it would ask for 0.90 and 0.55. Every look at test or calibration is in the [log](../qa/entry-07-harness.md), the review's among them. The floor of the peak is one number for all four categories, although candles and cashews gave those pointers less (0.12 and 0.22), because 50 pictures cannot tell one category's luck from another's.

**Why this form of the photograph gate.** A test paired with the light reader is no better: in the review's 1,500 simulated trials it let another light reader of a true 0.85 through 34 % of the time on candles, and on capsules it passed an honest inspector of a true 0.90 only 19 % of the time, where the fixed floor passes 32 %. A test that pools both categories passes an inspector that is perfect in one and at 0.80 in the other 45 to 80 % of the time.

**How often a gate errs,** by calculation with exactly these pictures (`node evals/src/run.ts power`):

| Gate                      | An inspector no better than what the floor was set from passes | A good one fails                                               |
| ------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- |
| same photograph, candles  | 5.7 % at a true 0.85                                           | 70 % at a true figure of 0.90, 16 % at 0.95, 3 % at 0.97       |
| same photograph, capsules | 4.6 %                                                          | 68 %, 15 %, 3 %                                                |
| peak, each category       | 2.5 % at a true 0.30; it needs 22 of 50                        | 16 % if it truly hits 0.50, 0.8 % at 0.60, under 0.1 % at 0.70 |

- For the peak the figures are exact binomials. For the photograph they are 1,000 simulated inspectors on the pictures' real numbers of good parts; each finds a share of the defects outright and ranks the rest by lot. The review's own calculation gives 69 % and 68 % at 0.90, and 18 % and 16 % at 0.95.
- **A stronger reader of light passes more often.** If the review's 0.873 on capsules were its true figure, it would meet the photograph's gate in 18 % of draws.
- **The price:** an inspector whose true figure is 0.90 within the photograph fails more often than not. The scorecard can then say "not shown", which is not "does not work".

**What rests on the pack's part boxes** (N31). The same-photograph gate rests on them twice: they decide which part is defective and what the inspector's track is matched to. The peak's gate rests on them for the match and for chance, not for the defect, whose box is the mask's own. Sixty pictures of test (seed `kickout-lane-parts-60-1`: 30 capsule, 10 of each other category, all anomalous, 617 boxes) were looked at twice, by the builder and by an agent that was not told why, neither knowing the other's answer:

| Fault                                                                      | Boxes     | Pictures                                                               |
| -------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------- |
| a box on nothing, or a part without a box                                  | 0         | 0 of 60                                                                |
| a single box that holds two capsules                                       | 3 of 617  | 2 of 30 capsule pictures                                               |
| a box that leaves out more than a twentieth of its part                    | 43 of 617 | 22 of 30 capsule pictures, mostly the dark tip; 2 of 10 PCB1, the pins |
| of these, a badly cut **defective** capsule, a fifth to two thirds missing | 4         | 4 of 30: the leaking ones, where the dark leak falls out of the box    |
| candles, cashews                                                           | none      | 0 of 20; a cashew's right rim is short by about 2 %                    |

The two readings agree on every fault but the smallest tips. What follows: an inspector that finds a leaking capsule whole may match its cut box by less than 0.5 and be told it lies on nothing. In the worst of the sixty the box holds a third of the capsule and the defect lies outside it, so the picture has no defective part and is left out of the same-photograph gate. That costs a good inspector up to about one capsule picture in thirty, and gives a useless one nothing.

## Who was made to fail

Nineteen inspectors were made, eighteen of them to fail. Each has the gate it must fail at written beside it in `evals/src/harness/made.ts` before it runs, and each run is red when one of them meets that gate, or when the oracle misses any. They are given perfect boxes, take the views they need, and hold in the severe conditions, unless not doing so is their fault. So each fails by its fault alone. The review's pointer is not among them, because it is no cheat; entry 13 brings it in as a baseline. [results.md](results.md) has their figures.

| Made inspector                                                                                                                      | Must fail at                 | Why it is there                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| the oracle                                                                                                                          | nothing                      | shows that the gates can all be met at once                                                     |
| the oracle that never holds                                                                                                         | committed, severe            | right and loud where people no longer see the defect                                            |
| knows and never says                                                                                                                | peak on the defect           | scores and points perfectly and passes every part: the line lets the defect through             |
| fails thin air                                                                                                                      | coverage, clean              | FAIL on a box where nothing is, from the first frame                                            |
| always PASS, random at the prior                                                                                                    | same photograph              | nothing in the score                                                                            |
| always FAIL                                                                                                                         | peak on the defect           | no place                                                                                        |
| always HOLD                                                                                                                         | coverage, clean              | says nothing                                                                                    |
| holds when unsure                                                                                                                   | coverage, clean              | right on six pictures of ten and silent on the rest                                             |
| decides on the first frame                                                                                                          | coverage, clean              | knows the truth and says it before the part is in view                                          |
| counts a frame twice across a gap                                                                                                   | early verdicts, severe drops | knows the truth and fills each dropped frame with the one before; coverage alone let it through |
| reads the frame's border, reads the file's size                                                                                     | same photograph              | the cloth and the camera's file: one score for all parts of a picture                           |
| reads the light of the parts                                                                                                        | same photograph              | ten numbers of light and size beside the neighbours', learned on calibration                    |
| points at the middle, the brightest spot, the darkest spot, where defects are commonest, the brightest spot of the part light picks | peak on the defect           | each fails every part, so that only the place counts                                            |

**What a scorer can get wrong.** `cases.ts` holds thirty small cases worked out by hand and pushed before the scorer existed. Four more came from the other hand's search for ways through, and seven stand just inside and just outside the scorer's constants, as the rows of `gates.test.ts` do for each kind of limit. Three more, from the closing review, name the two medians and the early figure. Ten hand-ins with one fault each, in `data/other-hand/`, come from an agent that worked from this page, four small scenes and the builder's answers to its questions, and never saw the scorer or its figures. `broken.test.ts` bends the scorer's own source in seventeen ways, and a named case catches each: the interval of another figure; frames counted instead of pictures; a HOLD taken out of the denominator; chance over the picture instead of the parts; sequences of one photograph treated as independent; the first word instead of the last; a missing score left out; touching capsules left in; the last point instead of the highest; overlapping defects counted twice; an early verdict counted; time in frames that arrived; a point that hits although its track says PASS; coverage earned on nothing; a defect grown by the largest part; a touching box measured by the smallest; and a picture early only from two early tracks. `trial.test.ts` holds that a run stops at a hand-in that is refused.

**What a hit in a capsule picture means.** The middle of a defective capsule lies on its defect in 0.63 (calibration) and 0.71 (test) of the pictures, where a candle's does in 0.16 and 0.23: the defects of capsules are large beside a capsule. So for capsules the peak's gate says mostly that the inspector named the right capsule out of twelve to twenty, and little about where on it. For candles, cashews and PCB1 it says both.

**What a figure of the whole picture still hides.** An inspector that senses that a picture is odd and fails a good part of it has a perfect recall, a perfect false alarm and a perfect AUROC. Only the two gates and the figures of parts show it. That is one more reason why no gate rests on the whole picture.

**What the scorer cannot see,** and whoever drives an inspector must hold:

- **Hindsight.** A hand-in is a file, and a file can be written after the last frame. The harness of entry 16 has to write down each frame's answer before it gives the next.
- **Memory.** An inspector that has seen the clean sequence of a photograph knows the dark one. Start it anew for each sequence.
- **The names.** An opaque name hides a label from an accident, not from an inspector that hashes all the pack's names itself.
- **Trying often.** Each score on test is a look. Log it, as this entry did.

## What a pull request sees, and what only the night sees

Making frames is what costs; reading a hand-in costs nothing beside it. Four processes at once on GitHub's runners; the chosen row was measured on three of them, the first two are reckoned from it:

| What could be had                                                     | Sequences |           Frames alone | Verdict                                                                                            |
| --------------------------------------------------------------------- | --------: | ---------------------: | -------------------------------------------------------------------------------------------------- |
| the 80 pictures of the subset under all 25 conditions                 |     2,000 |         1 to 1.5 hours | no: the job has 15 minutes                                                                         |
| all 400 pictures clean                                                |       400 |         5 to 8 minutes | possible, but nothing would hold the noise                                                         |
| fewer conditions a day, in turn                                       |         – |       as few as wanted | no: the same pull request would be green on Monday and red on Tuesday                              |
| frames kept between runs                                              |       288 |                      0 | no: a clean frame is 1.4 MB losslessly packed, so these are about 45 GB, and the cache holds 10 GB |
| the gate's small grey pictures, 160 × 120, kept                       |     2,000 |                      0 | about 3 GB: possible for entry 10, whose gate reads nothing else                                   |
| truth without pixels                                                  |    10,000 |                      0 | yes, wherever no pixel is needed: it runs over the subset in every pull request                    |
| **every anomalous picture and 40 normal ones clean, 48 spoiled ones** |   **288** | **4.4 to 7.1 minutes** | **chosen**                                                                                         |

- **With pixels,** 288 sequences: the 200 anomalous test pictures and the subset's 40 normal ones, clean; and 48 spoiled ones, two for each of the 24 other conditions, one anomalous and one normal, each from another photograph of the subset. Those photographs are in the clean ones too, so start the inspector anew for each sequence.
- **Without pixels,** the subset's 80 pictures under all 25 conditions, for every inspector that needs none. Trackers and the state machine with an oracle's detections belong here (entries 11 and 12).
- **Every sequence made is compared with its hash** in `data/sequences.json`. The run is red when one is missing, wrong, made twice or not asked for, or when a condition is left out (N32), and `timeout-minutes: 15` holds the time. This replaces the two tests of entry 6 that remade 25 sequences.
- **What a pull request sees:** both gates that look at the defect, in full, on the same 200 pictures as the night; coverage and time on 240 clean pictures; and by level, on 16 pictures each, whether noise makes the inspector fall silent.
- **What it cannot see:** a single condition. Two pictures say nothing about "moderate glare", so an inspector that breaks under one kind of noise passes, and the night finds it. Nor the false alarms of the other 160 normal pictures. It prints no figure of the whole picture, because the background has none on so few.
- **What is left for an inspector:** the frames took 4.4, 5.9 and 7.1 minutes on three runners, and all the rest about half a minute. That leaves 7 to 10 of the 15 minutes: with four processes, some 50 to 70 ms for each of 33,000 frames.

**The nightly run** (`.github/workflows/evals-nightly.yml`) makes all 10,000 test sequences and the 400 clean ones of calibration on nine runners, and scores everything. It takes about an hour and 27 process-hours, and is skipped when `main` has not moved since the last green one.

## What the scorecard will be able to say

- **One day:** that on these photographs, set in motion and spoiled in known ways, the inspector points at the defect and fails that part in so many pictures of a hundred; by how much that is more, on the same pictures, than a pointer that knows only the light and colour of good parts, if it is more; how often it stays silent, and why, as the picture gets worse; and how long it takes.
- **Never:** that a gate which is met proves more than light and colour could do; how many defects it would find on a real line or through a real camera; that its recall or its false alarm on whole VisA pictures means that it saw a defect; or, for cashews and PCB1, that it tells a defective part from a good one, since each of their photographs holds one part.

## What later entries must know

- **Entry 10, the quality gate.**
  - The floors and ceilings are in `thresholds.json`: coverage of at least 0.90 clean, 0.75 under each mild and 0.50 under each moderate condition, and at most 0.20 under each severe one but drops. **Severe drops have a floor of 0.50**: do not hold because frames are missing.
  - Since entry 10 the reasons for HOLD hold "too noisy", "too much glare" and "too compressed" as well. The made inspectors still say `blurred` there; no gate reads a reason.
  - The pull request sees 16 pictures a level. Calibrate and judge on the nightly run, or on the kept small pictures (above).
- **Entries 11 and 12, the tracker and the state machine.** Drive them without pixels, over all 10,000 sequences. Count a view only when the inspector's own box lies wholly inside the frame. An edge misjudged by 10 px gives early verdicts in 0.050 of the pictures, exactly the limit, and one misjudged by 15 px in 0.22. A part lost and found again under a new number once in each sequence brings the 95th percentile of the time to 41 of the 45 frames allowed. One slip of a view turns four gates red, so read the early one first (the review's honest inspectors, 400 test pictures, clean and under severe drops). A verdict before three or four whole views is an early verdict and has its own gate. A track's views are its own: a part followed again under a new number needs three or four new ones. Every track must end with a word.
- **Entry 13, the verifier's fit.**
  - What it has to meet: 0.85 and 0.30, each with the lower end of the interval. In counts that is at least 22 of 50 defects hit in every category.
  - **Meeting them does not show more than light and colour.** Build the light pointer on calibration alone and take the strongest that you find there. The first candidate is the plainest tilted reading of the table above (39, 35 and 31 of 50); the recipe stands beside it as the check that you read the pictures as the review did. Commit the chosen pointer with its hash **before** the verifier's first look at test. It is a baseline without a gate. Print its hits beside the verifier's on the same pictures, with the paired difference and its interval, and claim "more than light and colour" only from that difference. (Done, and test closed it: it may be said of no category. Where light runs as the verifier the difference to the pointer is nought by construction, and what can be printed there is the network's, over the three levels: [verifier-test.md](../verifier-test.md).)
  - Within the photograph light alone got 0.71 to 0.87, so print the paired difference with the light reader beside the verifier's figure there too, without a gate.
  - The results file keeps each picture's verdict and not yet its hit or its share within the photograph. The paired differences need both, picture by picture.
  - The planned backbone does not clear the bar on capsules, on calibration or on test. So the category's claim is gone, by the plan's amendment "what test took away", and the gate has not moved.
  - Keep every value of the peaks on one scale: one point counts, the highest of the whole sequence.
  - Log every look at test. Calibrate on calibration, where the cheats learned too.
- **Entry 15, the locator.** A track counts only if it lies on its part's box in half of its frames, by an IoU of 0.5. A box that breathes by up to 5 px on every side turns nothing red; an edge misjudged by 15 px does (entries 11 and 12). Two single capsules held as one leave a part that nobody followed, and coverage falls to 0.865. Two tracks on a touching box are both on it. In four of 30 capsule pictures the defective capsule's pack box is badly cut, so a right box may be told it lies on nothing: count `tracks on nothing` by hand there before blaming the locator.
- **Entry 16, end to end.**
  - **Since 2 January 2027 it is gated on calibration,** and not every gate above can be asked of it: the plan's amendment "what test took away" names those that are missed already with boxes from the truth, and what is red in their place.
  - Hold the four things the scorer cannot see (above).
  - **A red night tells nobody and comes back every night.** The nightly workflow sends no message but GitHub's own. A red run is not the last green one, so its 27 process-hours are spent again each night until somebody looks. When one of the eight shards fails, nothing is scored. It does not compare its figures with the committed `nightly.json`. Say on the scorecard which run it shows and from when, and decide who is told.
  - The single-frame inspector of section 4's comparison decides after one view, which this scorer calls early. Read both sides of that comparison with `views` of one, say so beside it, and leave the gates out of it.
  - `node evals/src/run.ts compare a.json b.json --first … --second …` pairs by picture and prints wrong, right and held together. On VisA claim only the difference.
  - Recall, false alarm and AUROC are published on clean sequences, beside the background's figure. For another condition the trivial reader's figures by condition have to be written out first (`data/sequence-reader.json` keeps the clean ones and the extremes).

## Commands

- `npm run evals`: the pull request's run, as CI runs it. It ends with `node evals/src/run.ts behind`, which reads the looks just made and puts the oracle behind the quality gate to the pull request's gates; with paths it reads those looks instead.
- `node evals/src/run.ts look --run nightly|calibration|pull-request --shard <i> --of <n> --out <file>`: make a share of the sequences, with their hashes and what a cheat can see of them.
- `node evals/src/run.ts nightly --name <run> --out evals/results/nightly.json <looks…>`: check every hash, read every made inspector and write the results. The looks of a nightly run are its artefacts, kept by GitHub for 90 days, so a change of the scorer does not need another night: download them and run this again. A test is red until that is done, because the results carry the hash of `score.ts`, `statistics.ts` and `gates.ts`.
- `node evals/src/run.ts page`: [results.md](results.md) and the README's table, from the results.
- `node evals/src/run.ts compare`, `power` and `learn`: two results paired by picture; how often a gate errs; what the cheats learn from calibration.
