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

| Field     | Meaning                                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frame`   | the number of a frame that arrived, rising. A frame the inspector skipped, or in which it holds no track, may be left out                                                                                                                      |
| `track`   | a whole number that stands for one part for as long as the inspector follows it                                                                                                                                                                |
| `box`     | left, top, width and height in the frame's pixels, for this frame                                                                                                                                                                              |
| `verdict` | `"PASS"`, `"FAIL"`, `"HOLD"`, or `null` while it is still collecting evidence                                                                                                                                                                  |
| `reason`  | beside `"HOLD"` and nowhere else: `too dark`, `blurred`, `moving`, `too small`, `partly out of view` or `not a known part` (plan section 2)                                                                                                    |
| `score`   | how defective the part looks so far; any finite number, higher is worse; `null` when there is none yet                                                                                                                                         |
| `peak`    | the highest point of the heatmap in this frame: x and y in the frame's pixels, then its value; `null` when none was made. Values are compared across the whole sequence, so keep one scale                                                     |
| `stood`   | the time to verdict: the frame from which the sequence's verdict stood, or `null` if it has none. FAIL if any track's last word is FAIL, from the earliest such word; PASS if every track's last word is PASS, from the latest; otherwise none |

**Refused, in words, with the sequence and the frame named:** another format; a sequence nobody gave out, one handed in twice, one left out; a frame that never arrived, or out of order; a track twice in one frame; a box that is not four finite numbers, has no size, or lies wholly outside the frame; a verdict or a reason not listed above, a HOLD without a reason, a reason without a HOLD; a score or a peak that is not finite; a peak outside the frame; a track whose last word is `null`, since a part that leaves undecided is a HOLD with its reason; and a `stood` that the sequence's own frames contradict. A file with one refusal is not scored.

## How it is read

**Which part a track follows.** In each frame a track's box is set against the truth's upright part boxes, both cut to the frame. It lies on the part it agrees with best, if the agreement is at least 0.5: the overlap over the union (IoU), or, for a box that holds touching capsules, the share of the track's box that lies inside it. The track's part is the one it lay on in most frames, the first of them on a tie. A track that never lay on a part is **on nothing**.

**What a track says** is its verdict in its last frame, and it said so **since** the first frame of the last unbroken run of that verdict. A verdict **counts** only if by then enough frames that arrived had shown the part whole, with a share in view of 1: three for a FAIL and four for a PASS. Those are the distinct views plan section 2 asks for, and each needs a frame of its own, so an earlier verdict rests on a frame counted twice or on none. One that does not count is a HOLD, `early verdict`. A FAIL on nothing always counts.

**What a part gets.** FAIL if one of its tracks says FAIL; else PASS if one says PASS; else HOLD with its last track's reason, or `never tracked`. A box of touching capsules is PASS only if every track on it says PASS.

**What the picture gets,** which is the unit (plan section 4): FAIL if a part is FAIL or a track on nothing says FAIL; PASS if every part is PASS; else HOLD, with the reason most of its held parts have, the first in the picture's order on a tie. A picture's sequence is counted once per condition.

**The time to verdict** of a part runs from the first frame that showed it whole to the frame since which its verdict stands, both counted, on the clock of 30 frames a second, so a dropped frame costs time. A picture's is its slowest part's for PASS and its quickest FAIL's for FAIL. A HOLD has none, nor has a FAIL that lies on nothing.

**A part's score** is the last one its track handed in, the highest of its tracks'. **A picture's score** is the highest of its parts'. A part or a picture without a score loses every comparison it is in; leaving a score out never helps.

**The picture's one point.** Of all the peaks handed in for a sequence, one counts: the highest value among those in a frame where the track's part is whole in view, and those of tracks on nothing; the earliest on a tie. One picture has one try.

**On the defect.** The point is turned back into the photograph. It hits when it lies in a defect's box, grown on every side by 1/56 of the median longer side of the picture's part boxes, and at least half of that defect's box is in view in that frame. In the frame this is the turned box, not the upright one round it. The growth is half a cell of a 28 × 28 map laid over the part: without it a heatmap could name the right cell and miss a defect smaller than the cell. **Chance** uses the same shape in the same frame: the area of the grown boxes of the defects in view, over the area of those together with the part boxes that are whole in view, both as unions. That is the smallest area a heatmap that can hit must cover, so it is the highest chance, and an inspector cannot lower it by covering more.

**From what share in view a defect counts: 0.5.** That is the share at which the middle of its box enters the frame. At 0.5 the repair of entry 6's share moved no frame of the clean test set, where at 0.25, 0.75 and 0.9 it moved 14, 11 and 18.

## The figures

Every figure names its condition, its category, how many pictures it counts and the coverage beside it.

| Figure                   | What it is                                                                                                                                                                                                                                               | Interval, 95 %             |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| coverage                 | pictures with PASS or FAIL, over all pictures                                                                                                                                                                                                            | Wilson                     |
| defect recall            | anomalous pictures with FAIL, over all anomalous pictures; a HOLD is not found                                                                                                                                                                           | Wilson                     |
| false alarm              | normal pictures with FAIL, over all normal pictures                                                                                                                                                                                                      | Wilson                     |
| committed wrong          | PASS on an anomalous or FAIL on a normal picture, over the pictures with PASS or FAIL                                                                                                                                                                    | Wilson                     |
| time to verdict          | the median and the 95th percentile over the pictures that have one, by nearest rank                                                                                                                                                                      | none; the clock is virtual |
| same photograph          | in each anomalous picture, the share of pairs of a defective and a good part in which the defective one scores higher, a tie counting half; then the mean over pictures. Boxes of touching capsules are left out, and so is a picture without both kinds | bootstrap by picture       |
| peak on the defect       | anomalous pictures whose one point hits, over all anomalous pictures; no point is a miss                                                                                                                                                                 | Wilson                     |
| picture AUROC            | over pairs of an anomalous and a normal picture of one category, the share in which the anomalous one scores higher, a tie counting half                                                                                                                 | bootstrap by picture       |
| part recall, false alarm | defective parts with FAIL over all defective parts, good parts with FAIL over all good parts                                                                                                                                                             | bootstrap by picture       |

- **Wilson** intervals count pictures within one condition, which are independent.
- **The bootstrap** draws pictures, never parts, frames or sequences: 2,000 times from a fixed seed, the 50th and the 1,950th of the sorted values. A figure over several conditions draws the picture with all its sequences.
- **Comparisons** of two results are paired by picture: with _b_ pictures wrong only in the first and _c_ only in the second of _n_, the difference is (_b_ − _c_) / _n_ and its interval ± 1.96 × √(_b_ + _c_ − (_b_ − _c_)² / _n_) / _n_.
- **Also counted, never gated:** tracks on nothing; parts held by two tracks in one frame; parts that changed track; early verdicts; verdicts that were changed; the median distance between a track's box and its part's, middle to middle, in px, which is about one frame's travel when the boxes come a frame late; and the share of HOLD by reason.
