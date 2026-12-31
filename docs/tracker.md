# The tracker

Plan entry 11. The question: **does a part keep its number from the first frame it is seen in until it leaves, and do the crops go to the parts that can still get a verdict?** Entry 12 builds its evidence on these numbers. A part that is lost and found again needs three or four new views; two parts under one number give a verdict on a part that nobody saw.

**This page holds only the rule so far.** It was committed and pushed before there was a tracker and before any figure of one existed. What comes out will stand above it, and the rule stays as it is.

## The rule

### What had been looked at before it was written

No tracker, no figure of one, and nothing of test. Of calibration these facts about the inputs, from the truth's paths and boxes:

- The parts' width on the made frames, 5th percentile, median and 95th: candles 204, 219 and 231 px; capsules 60, 124 and 159; cashews 312, 336 and 359; boards 512, 552 and 584. A photograph holds 4 candles, 18 capsules on average, one cashew or one board.
- The way between two worked frames, median and largest: 20 and 27 px at 30 frames a second, 77 and 110 at 7.5, 96 and 137 at 6. Under severe shake at 6 up to 227, and across the longest gap of severe drops up to 488.
- The longest gap between two worked frames under severe drops: 23 camera frames at 30 a second and 27 at 6. The 99th percentile is 9 and 14.
- The upright boxes of neighbouring capsules overlap: half of the capsules have a neighbour whose box begins before their own ends.
- Entry 9's trial of who gets the crops (`docs/qa/entry-09-scheduler.md`), whose rule the plan has taken.

### What the tracker is given

For each **worked** frame its time `at`, the boxes that the locator found, in any order, and, if there is a quality gate before it, the picture's shift with how sure it is. It is not given the category, the number of parts, or which way the belt runs.

**A box here** is the part's upright box from the truth, cut to the frame, for every part of which at least a quarter is in view.

**Three rates.** At 30 a second every frame that arrives is worked. At 7.5 and at 6, after a worked frame the next one is the first that arrives at least four, or five, camera frames later. The crops are also tried in `play`, with the plan's sums as the cost of a frame.

**Bent boxes.** Entry 15's locator will not be right, so everything is measured on true boxes and on boxes bent in four ways at once. The draws come from the seed `kickout-lane-tracker-bent-1` with the photograph's name and the camera frame, so a frame is bent alike at every rate and for every candidate.

| Bend                    | How                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| edges that breathe      | each of the four sides, in each frame, moves by its own even draw of up to 5 px either way, before the box is cut to the frame                                                                                                                                                                                       |
| parts missed            | each part, in each frame, is missing one time in ten                                                                                                                                                                                                                                                                 |
| boxes on nothing        | in each camera frame, one time in fifty, a box of the size of one of the picture's parts appears anywhere in the frame. It stays for one to ten camera frames, by lot; with even odds it travels with the belt, like dirt, or stands still, like a light                                                             |
| two parts under one box | in each photograph the two pairs of single parts whose boxes overlap most, no part in both; in each span of ten camera frames such a pair is handed in, with even odds, as the one box round both. S1's locator errs the other way and splits what the truth holds as one; a pair that comes and goes is both faults |

### What is counted

Every box remembers which part it came from. The tracker never sees that.

- **A whole view** of a part is a worked frame in which at least 0.9 of it is in view, as in entry 7's harness, and in which a box of it alone was handed in. A box round two parts is a whole view of neither.
- **Kept:** all whole views of the part carry one number, and that number never had a box of another part or of nothing. A box round two parts may carry the number of either.
- **Shared:** a number that the part had in a whole view also had a box of another part, or of nothing.
- **Lost:** neither; the views are spread over several numbers, or some have none.

Beside these, for the page: **exchanged,** a part goes on under a number whose last own box was another part's that is still in view; **found again,** a part that has had more than one number; **two parts under one number,** the numbers that have had two; **tracks on nothing,** those of which more than half of the boxes were on nothing.

### Which figure decides

**The cost of a candidate: a lost part counts 1, a shared part 3, a kept part 0; the mean over the parts of a category, then over the four categories, then over the 24 cells:** clean, severe drops, severe shake and severe motion, at three rates, on true and on bent boxes. All 400 photographs of calibration. The lowest cost wins.

- **What gives way when two aims pull against each other: a lost number before a shared one.** A lost number costs looks, and a part has seven to twelve whole views at 6 frames a second, so it may still get its verdict. A shared number gives a verdict on a part that nobody saw. That is why it counts three.
- **A tie** is a difference in cost whose interval holds 0, drawn 2,000 times by pairs of photographs, for the two of a pair run on the same path. Among tied candidates the simplest wins, in the order of the table below; among tied numbers the one named there.
- **A candidate is dropped, whatever its cost,** when it breaks a property of the list below, or when in any cell and category its share of kept parts lies more than 0.01 under that of either simple tracker ("centre" and "still" below) and the interval of that difference, drawn in the same way, does not hold 0.

### The candidates

Every one pairs tracks and boxes greedily, the best pair first. They differ in where they look for a track in the next frame. In the order of simplicity:

| Name              | Where a track is looked for                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| centre            | **nearest centre, no prediction:** the box whose centre is nearest to the track's last, within a reach              |
| still             | **IoU, no prediction:** at its last box                                                                             |
| own               | IoU, at its last box moved on by the track's own speed. A track without a speed stands still                        |
| others            | as "own", and a track without a speed takes the median of the others' speeds                                        |
| first by boxes    | as "others", and while no track has a speed, the boxes themselves are asked for a common shift                      |
| always by boxes   | the same question in every frame, for what is left over after the tracks' own speeds: a shake moves all parts alike |
| first by picture  | as "first by boxes", with the gate's shift of the picture in place of the boxes', where it is sure (1.2 or more)    |
| always by picture | as "always by boxes", likewise                                                                                      |
| always by both    | the boxes' shifts and the picture's stand for election together                                                     |

**The election of a common shift.** Each candidate shift, and first of all none, is given points: one for each track that finds a box there (IoU at the least or more), less one for each track that should be in view and finds none, less one for each box that no track explains although it would have been in view in the frame before. A box that comes in over an edge needs no explanation. The most points win; a tie goes to no shift, then to the smaller. The boxes propose the shifts between at most four tracks, those seen longest, and every box, up to 45 px for a thirtieth of a second, 1.7 times the fastest belt here, and up to 100 px however short the time, for a shake. A pair that a common shift leaves over is tried once more without it, for a part that moves by itself.

So the picture's shift is never believed alone. Where it is not known, it does not stand for election. Where it is wrong and called sure, it wins only if the boxes agree with it better than with the tracks' own speeds.

**Where a track is looked for, and its speed.** A part that comes in or goes out is cut by the frame: that side of its box stands still while the part moves. So a side within 8 px of the frame's border stays where it is, the others move on, and only sides that are free in both frames tell a speed: the mean of the two, or the one. When the two differ by more than 20 px, which breathing alone cannot do, two parts have come under one box or have left it, and the side nearer to the expected one counts; without an expectation, their mean.

### The free numbers

| Number                                                  | Tried                                                                 | On a tie                                                                                      |
| ------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| the least IoU of a pair                                 | 0.1, 0.2, 0.3, 0.4, 0.5                                               | the middle one of the tied                                                                    |
| how long a track coasts without a box                   | 200, 333, 500, 750, 1,000 ms                                          | the shortest: a long memory meets more strangers, and an evenly running film never shows that |
| when a track begins                                     | at its first box; at its second, and until then the box has no number | the first: a part has its number from the first frame it is seen in                           |
| over how long a speed is read                           | the last 133, 267, 533 ms                                             | the shortest                                                                                  |
| for "centre" alone, its reach between two worked frames | 50, 100, 150, 200, 300 px                                             | the shortest                                                                                  |

1. **The form,** with 0.3, 333 ms (the plan's ten frames), the first box and 267 ms. "centre" and "still" get the best numbers that their own grid of reach or IoU, coasting and beginning gives, so that nobody beats a straw man.
2. **The numbers** of the form that won: least IoU and coasting together, then the beginning and the time of a speed together.
3. **The form once more,** with those numbers. If another wins, step 2 is done once more for it, and that is the end.
4. **The pairing.** For the winner alone, the pairing with the greatest sum of IoU is tried beside the greedy one. It is taken only if it is better and no tie.

A track also ends, without waiting, when less than a quarter of the place where it is looked for lies in the frame. **That and the coasting time are all that ends a track,** but for the end of the run.

### Who gets the crops

Decided in the plan and not found here; there is no free number. For each worked frame, among the tracks whose box was found in this frame, lies wholly inside it (no side within 1 px of the border) and is at least 64 px wide, and when the gate does not hold the frame:

1. those that can still reach a verdict before those that cannot;
2. the fewest looks still needed first: four for a part that nobody has looked at yet, since nobody knows that it is defective; after that what the caller says, three or four less the looks it has had;
3. the one that leaves first, then by lot.

A part that needs no more looks gets none. **"Can still reach":** at least as many worked frames as it needs looks are left in which its box, at its own speed, will lie inside the frame, this one among them; the time between worked frames is the mean of the last five. A track without a speed counts as one that can.

Measured on calibration, clean and under severe drops, by category, at one and at two crops, at the camera's rate and in `play` at 74 ms a frame with two crops (the laptop's sum), 173 with one (the phone's) and 223 with two (the phone's with a second crop of 50 ms); and at 125 ms with one crop, to stand beside the plan's 35 %. With the true numbers and with the tracker's, on true and on bent boxes. A **look** is a crop in a whole view, and looks count for a part only under one number that is not shared. Beside it stand fair turns (`takeTurns`) and a bound that no choice can pass: a crop for every worked frame with a part to look at, shared out in fours. For the forecast: the crops spent on parts that then left without enough looks, and the parts that were passed over as unable to reach a verdict and could have, by the truth.

**An eye that is always right** stands for the verifier: after its first look it knows whether the part is defective, and asks for three looks then and four otherwise. Printed: the share of parts with three looks, with four, and with as many as their own verdict needs. **Where fewer than half of a category's parts get enough at the phone's sum, the page says in plain words that a phone does not inspect that category.**

### The word with which a track ends

Every track ends with one:

1. never wholly in the frame: **partly out of view;**
2. in most of its whole frames under 64 px wide: **too small;**
3. as many looks as it needed: **enough looks.** This is no reason to hold; the verdict is entry 12's;
4. enough frames in which it could have been looked at, or none that the gate held: **not enough looks;**
5. otherwise the gate's word that most of its held whole frames had.

### Where the plan leaves two readings

| The plan says                              | It could also mean                                                                                    | Taken here                                                                                                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "coasts 10 frames" (section 2)             | ten worked frames, 1.7 s at 6 a second; ten of the camera's, 333 ms                                   | time by the clock, as entry 9 told this entry, and how long is found above; 333 ms is one of the five                                                                      |
| "IoU matching"                             | the best pair first; the greatest sum                                                                 | the best pair first; the sum is tried in step 4                                                                                                                            |
| "ties go to the one that leaves first"     | the shorter time; the fewer worked frames                                                             | the fewer worked frames, for the lot has a meaning only then: in the shorter time a photograph that lies aslant would serve one side of the belt before the other          |
| "then by lot"                              | drawn anew in each frame; drawn once                                                                  | once for each track, when it begins, from its time, height and size. A lot drawn anew would spread the looks. It knows neither the number nor the side the belt comes from |
| a look (section 2, "Distinct view")        | any whole view in a frame of its own, as entry 7 counts; only one after a quarter of the part's width | the first. The second is printed beside it: entry 12 decides, and can leave a part out of the draw until it has moved                                                      |
| "at least 64 px wide"                      | the box's width; the shorter side                                                                     | the width. The shares are printed without this line too                                                                                                                    |
| "enough of the frames that will be worked" | how many crops go to others meanwhile                                                                 | only the part's own frames, as the plan's trial counted                                                                                                                    |
| "HOLD: … or 3 s pass"                      | the forecast ends there too                                                                           | that clock is entry 12's; the page says how many parts are in view for longer                                                                                              |

### The properties

Each gets a test on drawn belts, and at least one broken tracker that it catches.

1. A box belongs to one track at most, and a track takes one box a frame.
2. A number is never given twice in a run.
3. The order in which the boxes come in changes nothing, the numbers included.
4. The belt running the other way and the picture mirrored change nothing but the mirror, and which part gets a crop is not changed either.
5. Other numbers on the tracks, the same parts get the crops.
6. A part that runs evenly keeps its number through any gap shorter than the coasting time, at 30, 7.5 and 6 frames a second.
7. After a gap longer than the coasting time it does not.
8. Two parts that lie close or touch, running evenly, never exchange their numbers, on true boxes and when one box holds both for a while.
9. A new part that comes in where another has just left gets a number of its own.
10. Every track ends, once, with one word, and none is left when the run ends.
11. No crop goes to a part that can no longer reach a verdict while another still can; never more than `rung.crops`; no part twice in a frame; none is left over while a part could use it.
12. Nothing is carried from one run to the next.
13. A shift of the picture that is not sure changes nothing, and one that is wrong and called sure costs an evenly running belt no number.

14. Among parts equally near to a verdict the one that leaves first goes first, then the lot decides, and the lot serves neither side of the belt. (Added with the changes below.)
15. In a row of parts that are all alike, on an even belt, each keeps its number while the first ones leave. (Added with change 11.)

### What the drawn belts changed, before any figure of calibration

31 December 2026. The properties were asked of every candidate on drawn belts first. Each of these changes answers a belt on which numbers were lost, and holds for every candidate alike. The sentences above stand as they were pushed at 15:34 UTC; where they differ, these count.

1. **A side that the frame cuts is not known.** It was to stay at the border. Between two worked frames the belt can carry it 130 px into the picture, and the part then fitted its follower better than itself. Now that side may lie anywhere from the border to where the belt has carried it, and when the other side is free, the box is compared from there.
2. **A track ends when less than an eighth of its place is in the frame,** not a quarter. A box is handed in from a quarter on, and a breath of 5 px decided between the two. The place is reckoned with the size that the part had when no side was cut. It ends before the boxes are given out, so that a leaving part cannot take a box on its last frame.
3. **A box that holds two tracks' places belongs to neither for that frame.** When another track without a box has three quarters of its place inside, as has the one that the box fits best, that one stays where it was looked for and learns no speed from it. It counts as not found, so no crop shows two parts under one number. The other coasts.
4. **In the election a track gives as many points as the IoU of the box it finds,** not one: a lucky touch outvoted an exact fit. **A box that the frame's border cuts needs no explanation,** as the rule says and the first code did not do. **A shift costs up to half a point, at the farthest one allowed:** with a single track in view the noise chose between a near box and a far one, and a belt that starts with a wrong speed keeps it.

### What the first count on calibration changed

31 December 2026, 17:30 UTC, after runs 53005003010 and 53007740782 had ended without a choice. Step 1 above compares the two simple trackers at their own best numbers with every other form at the starting numbers. "Still" and "centre" had been given a beginning at the second box and 200 ms, all others began at the first and coasted 333 ms, and each of the seven was dropped for keeping fewer parts than a simple one in two to six of the 96 cells and categories. The two simple ones then fell for the properties, and nothing was left.

**So every form now gets its own best numbers first,** by the grids and ties of step 2, as the simple ones did; then the forms are compared, with the same cost, the same ties and the same two reasons to drop one; then the pairing. "The form once more" has no work left and goes. Nothing else changes: no figure, no weight, no grid, no candidate. **What had been seen by then:** for each dropped form the cells and the differences (0.06 to 0.18 fewer parts kept), and the numbers of the two simple trackers. No cost of any form had been seen.

### What the second count on calibration changed

31 December 2026, after run 53009181229. With its own best numbers every form that looks ahead was dropped again, now for a cause of its own: at 30 frames a second on bent boxes it kept 7 to 13 fewer of 100 boards and cashews than the simple tracker. No cost had been printed. Looking at how those parts were lost, on calibration's 200 clean boards and cashews, showed that most of them had views with no number at all, and that change 3 above was to blame: a track begun on a false box coasted inside the real part's box, and the box was taken for one that holds two. Looking further on drawn belts, at every coasting time of the grid, showed five more places where the code did not do what the words say. All of it holds for every candidate alike.

5. **A box holds two only if it fits the outline of both places better than the one place alone.** A real box round two parts does; a part's own box with a ghost inside does not.
6. **A hidden side is reckoned from the size, once the part has been seen whole.** Until then it may lie wherever change 1 allows, and in the question of change 3 as well.
7. **A lone free side that has moved more than 20 px from what is expected tells no speed.** Before, it was believed when the other side was hidden.
8. **In the election a track explains only the box that it fits best;** it can take no other. A box "would have been in view" when at least half of it would have been, since boxes are handed in from a quarter on. And a track that finds no box costs no point: a missed part is common, one in ten here, and a box out of nowhere is rare.
9. **No pair may lie farther apart than a shift may reach:** 45 px for a thirtieth of a second, and 100 px however short the time. An IoU of 0.1 let a board 552 px wide jump 300 px to a box on nothing.
10. **A gap exactly as long as the coasting time is not longer than it.** The last bit of a floating number used to decide.

### What the third count on calibration changed

31 December 2026, after run 53017144154. It ended without a choice once more. Every form that looks ahead was dropped for boards under severe shake at 30 frames a second on bent boxes, where it keeps 5 to 7 fewer of 100 than a simple tracker, and the two that hold an election in every frame with the boxes also for clean boards there (4 fewer). In the other 94 or 92 of the 96 cells and categories none lies under a simple one. And both simple trackers were dropped too: on drawn belts they give a part a second number without any gap, let close parts exchange theirs, and give a new part the number of the one that has just left.

**So the veto now holds only against a simple tracker that is itself still in the running.** It was to keep gains at 6 frames a second from being paid for elsewhere, by falling back on something simpler. Where the simpler thing breaks what a tracker has to hold, there is nothing to fall back on, and the veto left no tracker at all. The properties are therefore asked first, of all nine, and the veto after them. This is a change to the rule made after its outcome was seen, and it is told as such: what a simple tracker keeps more of stands in every table beside the one that was taken. **Still not seen by then:** the cost of any form.

### What a drawn film changed after the first choice

31 December 2026. Run 53019756590 ended with a choice: "always by both", at a cost of 0.173. Before anything was frozen, the drawn films below were run with it, and a row of parts that are all alike lost every number at 7.5 and 6 frames a second as soon as its first part left the picture.

11. **Only a track that should be in view at its own speed has a vote in the election.** A part that had just left got its vote back under any shift that pulled the whole row back by one place, and so the wrong shift won by one vote. Now the same tracks vote on every shift. A property and a broken tracker hold it.

**The whole choice is then made once more, by the same rule and the same grids.** This change came from a film and not from a figure of calibration, but the costs of the nine forms had been seen by then.

### Films that are drawn and not guessed

A photograph on a belt runs evenly on a straight path. These do not, and are made of boxes alone: a hand that brings one part, turns back and stops; a belt that stops for a second and runs on; a belt that goes by steps; two parts at different speeds, one overtaking the other; a part taken away and another laid on its place after 100 to 900 ms; a row of like parts whose shift the picture reads one place wrong and calls sure. No candidate is chosen by them. What they show stands on the page.

### Then

The tracker, the choice of crops, the numbers and every file that decides a figure are frozen by SHA-256 in an amendment of the plan and pushed. Somebody who has not seen the design reads them. Test is reported once, after the coordinator's word, on all 400 photographs under the same four conditions, and what it shows is published as it comes out. No figure of this page has a gate.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
