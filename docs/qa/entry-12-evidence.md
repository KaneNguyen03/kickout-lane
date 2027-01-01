# Entry 12: evidence and the state machine

Plan entry 12 (`docs/plan.md`, section 7), begun on 1 January 2027 (UTC) on Linux aarch64 with Node 26, on a machine shared with other agents, so no time on this page is a speed of the project.

## Three rules of entry 11 that only a hash held

The independent review of entry 11 (note N72) bent the tracker and its report in twenty ways. Three bends were red by the hash of the file and by nothing else. `evals/src/tracker/held.test.ts` holds them now; no frozen file changed. Each test was seen red under the reviewer's bend, one at a time, and green without it:

| Bend                                                                                            | Red                                                                                                  |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| a coasting track's box is not moved on (`core/src/track.ts`)                                    | a track without a box is said to be where its part has gone                                          |
| intervals by photographs and not by pairs (`evals/src/tracker/figures.ts`)                      | the intervals are drawn by pairs of photographs: one pair alone has no spread, though its two differ |
| the report asks no longer whether its shifts are those of its set (`evals/src/tracker/main.ts`) | the report refuses shifts that are not those of its set                                              |

Nothing of test was opened for these: the second test makes one pair of calibration's photographs, the third gives the report 200 shifts of calibration and one that is of no set.

## The log of looks

| When                                                             | What was looked at                                                                                                                                                                                                                                                            | What it changed                                                                                                                                                            |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 January 2027, 06:20 to 07:06 UTC                               | **Calibration, clean, under severe drops and severe shake,** by a script outside the repository: the plan's rule with made scorers, on right and on bent boxes, at 30 frames a second, 74, 173 and 223 ms; how many views a quarter of the width leaves; SSIM on drawn parts. | the page of design                                                                                                                                                         |
| 1 January 2027, 07:14 to 07:52 UTC, run 53105493290 at `0fdc2cd` | **Calibration, all 25 conditions, read on the runners:** the picture's shift, the gate's word and whether a movement is known, at 30 frames a second, 74, 173 and 223 ms; how alike two crops of a part are, clean and under the mild conditions.                             | SSIM goes                                                                                                                                                                  |
| 1 January 2027, 07:55 to 08:25 UTC                               | **Calibration, all 25 conditions,** by the same script over that reading: coverage with a movement that is not known as a view and as none, how often each reason of a HOLD comes up, moderate motion without the quarter of a width. Then the drawn films.                   | a frame of no known movement is no view; "did not move" asks for a second without a quarter of the width, for it had been said of ten short pieces of tracks that did move |

**Test** has not been looked at for this entry.
