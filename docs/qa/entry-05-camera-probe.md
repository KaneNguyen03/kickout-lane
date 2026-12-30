# Entry 5: the camera probe kit

Plan entry 5 (`docs/plan.md`, section 7), built on 29 December 2026 (UTC) on Linux aarch64 with Node 26, uv 0.13.13, CPython 3.12.16 and OpenCV 5.1.0, after entries 6 and 7. The question: will Kane's one session answer the three decisions, whatever the clips show? It was mended on 30 December after the review of the pull request (last section but three). The rule, the shots and the limits are in [../spikes/g0-rule.md](../spikes/g0-rule.md), the sheet for the filming in [../spikes/g0-shots.vi.md](../spikes/g0-shots.vi.md).

No clip of Kane's exists. No frame of any clip, made or found, is in the repository.

## The order of the work

| Commit    | What stood when it was pushed                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `546ab72` | what the closing review of entry 7 left (below)                                                                                                                        |
| `a3e2b2e` | the three decisions with their figures, limits and in-between answers, as a page and as code with a test for every answer. The kit had read no video, not even its own |
| `59cfb7c` | the kit, the card, the sheet. The kit had read only clips it made itself. One change of the rule: the floor (below)                                                    |
| `c112d16` | when a box is no cashew's: more than twice as large as the cashew needs. Still no clip that anybody else filmed                                                        |
| `d89b6c3` | a real phone file may end half a second early; the sheet after its second cold reading. No limit and no figure of the rule                                             |
| `07759f1` | **after the first stranger's clip:** the phone's movement is taken off before boxes are compared; the shake is read on the path itself                                 |
| `af63392` | **after four strangers' clips:** boxes are one place by the nearness of their middles, not by their overlap                                                            |
| `aba19f0` | a shot whose turn and HDR cannot be checked is refused                                                                                                                 |
| `eb8d595` | 300 s before a test counts as hanging. The head that was reviewed                                                                                                      |
| `e9bb013` | **after the review:** the rule of S21 to S25, and fresh grain in the kit's own sample                                                                                  |
| `7fffba5` | the pictures without the figures; a file that may not be opened                                                                                                        |

The pull request's body said until 30 December that the rule had changed once and before any stranger's clip. That was wrong: `07759f1` and `af63392` changed what a place is, and "kept" and "ghosts" count places. The table of the changes stands on the rule's page now.

## What the closing review of entry 7 left

| Finding                                          | What was done                                                                                                                                                                                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S18, the light pointer cannot be written again   | the recipe, its counts and the spread of the 64 readings in `docs/evals/harness.md`; the plan's amendment, entry 13: the strongest pointer found on calibration, committed with its hash before the verifier's first look at test; the look in the log of entry 7 |
| S19, the mock-up says that light cannot win      | the scorecard's text changed; a line for entry 20 in `docs/design/README.md`, which says that screenshots 13 and 14 are older                                                                                                                                     |
| N38, two rules without a test, three by the hash | a row for a frame handed in twice in a row; `trial.test.ts` for a run that counts a refused hand-in; cases 42 to 44 and three bends for the two medians and the early figure                                                                                      |
| N39, N40                                         | entries 11 and 12 are sent to their limits; the amendment says that no other floor, ceiling or count moved                                                                                                                                                        |

Each new test red once on its fault, on this tree:

| Fault planted                                          | Red                                                                     |
| ------------------------------------------------------ | ----------------------------------------------------------------------- |
| `refusals.ts` takes the same frame twice (`<=` to `<`) | "the same frame twice in a row", 1 of 24                                |
| `trial.ts` never refuses                               | "stops at a hand-in that is refused, and counts nothing of it", 1 of 24 |
| the growth by the largest part                         | case 42, in `broken.test.ts` on every run                               |
| the least area by the smallest single part             | case 43, the same                                                       |
| a picture early only from two early tracks             | case 44, the same                                                       |

The scorer, the gates and the frozen file did not change:

```text
6675859df876b6678caf7d25492c01e6c338c5e74ef820329f37e62e5ea24116  evals/src/harness/score.ts
af3381a93a0c0ce9bea1b0ed3612c5d60a3e92cd7f3ea8883bd8f0efa759c2f9  evals/src/harness/statistics.ts
c8b04dbfb5627285a44faddd13e80162103f538a2def22c3aa6ad1b2d4d0aaa5  evals/src/harness/gates.ts
08fc2b724274896c8cd533a1d6a4d9bf10d7f05652b126757517df87f4d932a8  evals/src/harness/thresholds.json
```

## Our levels in the kit's units

`node evals/src/sequences/main.ts frames --photo <id> --condition <name> --count <n> --out <folder>` writes frames of a sequence, `python -m kickout_lane_jobs.probe levels <folder>` reads them. Two photographs, `cashew/normal/016` and `cashew/anomaly/026`, five frames a level; for the shake 75 frames of the first.

| Condition | Brightness                       | Laplacian variance, 160 × 120 | Laplacian variance, 1,280 px           | Noise                           | Frame difference             |
| --------- | -------------------------------- | ----------------------------- | -------------------------------------- | ------------------------------- | ---------------------------- |
| clean     | 65.2, 67.7                       | 519, 659                      | 175, 252                               | 1.25, 1.33                      | 6.4, 5.9                     |
| dim       | 33.1, 33.4; 15.7, 15.8; 7.4, 7.5 | 140, 166; 35, 41; 10, 11      | 269, 289; 184, 192; 154, 159           | 2.6, 2.8; 2.3, 2.4; 2.1, 2.2    | 3.6, 3.2; 1.8, 1.7; 0.9, 0.9 |
| motion    | as clean                         | 364, 514; 214, 365; 124, 226  | 19, 35; 11, 21; 7, 14                  | 0.2 and less                    | 6.0, 5.6; 5.6, 5.2; 5.1, 4.6 |
| defocus   | as clean                         | 410, 418; 248, 176; 85, 35    | 16, 10; 4, 3; 2, 1                     | 0.4 and less                    | 6.1, 5.4; 5.8, 4.7; 5.1, 3.5 |
| noise     | as clean                         | 530, 675; 549, 701; 583, 752  | 698, 1,092; 1,844, 2,922; 4,678, 7,350 | 4.6, 5.8; 7.8, 10.0; 12.2, 15.7 | 6.8, 6.5; 7.2, 7.0; 7.7, 7.6 |

Shake, clean and the three levels: 1.0, 5.2, 12.3, 29.0 px, for anchors of 0, 4, 10 and 24.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

Two things here surprised me. Our dim light raises the Laplacian variance at full size, because it brings its own grain, so the rule reads blur on the small picture. And the small picture, the one that the plan's quality gate reads, does not see noise at all; entry 10 is told.

## What OpenCV reads of a phone's file, and what it does not say

Tried on made files whose MP4 boxes were changed by hand (`jobs/tests/clips.py`), and on one real phone file.

| Trait                                        | OpenCV 5.1.0 (its own FFmpeg)                                                                             | The kit                                |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| a quarter, half or three-quarter turn        | turned upright, colours and all                                                                           | left on, and tested                    |
| a mirrored picture                           | **says "180 degrees" and turns it: wrong without a word**                                                 | refused, by the file's own matrix      |
| a rate that wavers                           | states the average; the time stamped on each picture is right                                             | reads the stamps                       |
| a file cut short                             | states 40 pictures, gives 20                                                                              | refused, by the length the file states |
| BT.709 and BT.601                            | both read rightly                                                                                         | as they are                            |
| HDR (HLG)                                    | **read as an ordinary picture: red 218 becomes 255, blue at the edge 218, 60, 29 becomes 249, 155, 0**    | refused                                |
| ten bits a colour, as this phone writes them | decoded, not said. **The phone's own record states eight bits; only its profile (Main 10) shows the ten** | refused by either sign                 |
| 4K at 60 a second, turned by 90 degrees      | read, 75 of 75 pictures                                                                                   | 38 measured, at 30 a second            |
| HEVC, 1080p                                  | decoded, 155 of 155 pictures                                                                              | reads it when it is not HDR            |

It cannot write H.264 or HEVC here, so the made files are MPEG-4 Part 2.

## Eight broken intakes

`jobs/tests/test_probe_clip.py` bends the source of the kit, loads it and runs the check named for the fault. On the kit as it stands all eight checks are green; on each bend its check is red.

| Fault                                  | Check that catches it                                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| the turn ignored                       | `turn_is_kept`: a red bar must be at the top and a blue one at the left after 90, 180 and 270 degrees           |
| frames read twice                      | `every_picture_once`: each picture carries its number in dots; they must read 0 to 39, once each                |
| the rate taken from the header         | `rate_by_the_clock`: every fourth picture lasts three times as long; 40 pictures, 9 late gaps of 39             |
| a clip that ends early taken for whole | `an_early_end_is_refused`                                                                                       |
| colours in the wrong order             | `red_is_red`                                                                                                    |
| HDR read as if it were not             | `hdr_is_refused`, for PQ and HLG                                                                                |
| overlays of another frame              | `overlays_show_their_own_frame`: the number in the dots on the drawn picture against the frame it is said to be |
| an empty clip read                     | `an_empty_clip_is_refused`                                                                                      |

A page or a clip folder inside any git repository is refused, through a link too. A place, a phone's name, a serial number and a date planted in a file, and the file's own dated name, appear in nothing that the kit writes or prints.

## The rule against itself: three desks made from VisA stills

`python -m kickout_lane_jobs.probe sample <desk> --out <folder>` makes five clips of eight to twelve seconds: cashews of the pack cut out by the locator's own mask and laid on a painted ground, with a swaying hand, dim light and a moving phone. Cutting by the locator's mask flatters the locator, so these clips prove that the kit runs and that the rule can say different things, and nothing about a desk. The table is of 30 December, with fresh grain and the rule as it stands after the review.

| Made desk                                                 | Shot 1, kept and ghosts | Shot 5, kept and ghosts           | Card   | Decision 1                 | Decision 2 | Decision 3                                |
| --------------------------------------------------------- | ----------------------- | --------------------------------- | ------ | -------------------------- | ---------- | ----------------------------------------- |
| **ideal:** plain and dark, white paper                    | 6 of 6, 0               | 3 of 3, 0; empty 6, a floor does  | 6 of 6 | stays                      | cashews    | not shown (dim within, three short)       |
| **middling:** wood of a cashew's colour, white paper      | 5 of 6, 2               | 3 of 3, 0; empty 6, a floor does  | 6 of 6 | stays, on a sheet of paper | cashews    | they fit (dim and blur within, two short) |
| **hopeless:** a yellow pattern on red, on the "paper" too | 0 of 6, 7               | 0 of 3, 8; empty 9, no floor does | 6 of 6 | entry 26 moves forward     | the card   | not shown (dim within, three short)       |

**What moved since the first run on 29 December:** nothing in the first two decisions. In the third, the ideal and the hopeless desk said "they fit" until the shake came from shot 1 (0.8 px there, 12.4 in the sweep of shot 3). The grain (1.1 to 1.7 in shot 2) and the shake of the reviewed head came out the same with fresh grain.

**The words for the middling desk came from four agents,** who had the texts of the rule's page and the pictures, and nothing else. The two readers of the 36 overlays gave the same word for all 16 places, "nothing" for the strip of grain and for the box 282 px wide round one cashew among them, and took no frame off. The two readers of the 16 crops agreed on every one and named every cashew rightly. For the two other desks the words were written from the layout.

`jobs/tests/test_probe_rule.py` holds a phone for each of its answers, and for "not shown" and "neither, until entry 26" of the first two.

**The rule was wrong in one place, and this run showed it.** On the empty white sheet the locator's threshold was 0 and it drew up to eleven boxes in a frame, two of them in the same place three times (five by the boxes' middles, on the reviewed head). As first pushed, two such ghosts made the sheet a "no": the middling desk would have been "not shown", and a desk that fails would have moved the GPU slot forward, for a fault that a least contrast mends. (Until 30 December this line said that the middling desk itself would have moved it; by the rule it would not.) The rule now asks whether a floor would remove them (0 against 61 here). It was changed in `59cfb7c`, before the kit had read a clip that anybody else filmed.

**The card further away.** The card's picture laid on two of the made grounds at 30, 40 and 60 cm: no cashew found in any of the six, because the page's white edge makes the whole card one part. At 22 cm, its dark field filling the picture, six of six, in grey as in colour.

## Footage that nobody here made

Four clips of small things on tables, filmed by hand by the participants of the Perception Test dataset (Copyright 2022 DeepMind Technologies Limited, [CC BY 4.0](https://github.com/google-deepmind/perception_test), licence read on the page; train clips 11058, 5939, 980 and 6252). They are MP4 with H.264, written again by the dataset, so they carry no phone's traits. The files and the pages made of them stayed outside the repository, and nothing of them is shown here. The kit's rule for the frames chose twelve of each.

| Clip                                                      | What the locator did                                                                                                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| up to five bottle caps on a brown wooden table, dim, 23 s | **the yellow cap in all eight frames that show it, the green, the light blue, the blue and the black one never.** No box on the wood grain                  |
| four toys on a blue-grey table, 19 s                      | the yellow brick in all nine frames that show the table, one place although the phone swung to the floor and back; the pen, the tree and the pink pot never |
| coins and scraps on a patterned tablecloth, 19 s          | no coin ever alone; boxes round leaves of the pattern, round a stripe, and one box round everything                                                         |
| coins, keys and buttons on a black table, very dark, 35 s | a banknote and half a key; piles of coins as one box; the buttons, about 30 px, never. Most frames hold a purse and a hand                                  |

By decision 1's rule each of the four tables is a "no". That is right and is no forecast for cashews, because the reason is plain: **the locator sees only what is brighter or more strongly coloured than the ground.** Pale cashews are both, on most desks. What is dark on a lighter desk it never sees.

**The nearest guess for Kane's desk.** Six cashews of the pack, cut out by the locator's own mask and dimmed to the white of each scene, laid on one still frame of three of these tables: six of six on the brown wood, six of six on the blue-grey table, five of six on the tablecloth, where one touched a scrap of white paper. With the painted wood above, five of six and two ghosts. So the likely answers are "stays" or "stays, on a sheet of paper", and the ground to fear is a light wood of the cashew's own colour. It is a guess on 18 pasted cashews, not a result.

What these clips changed in the kit:

- **A place follows the hand.** One cap became seven places, because the phone had drifted further between two chosen frames than the cap is wide. The phone's movement is taken off now, and boxes are matched by the nearness of their middles. The cap is one place for six frames and a second one for two, after a hand has moved through the picture, whose movement the reckoning takes for the phone's. The spans that the rule reads have no hand in them.
- **Shake is read on the path itself.** It was scaled by the clip's rate, which was wrong for a clip that is not at 30 pictures a second. Our own frames are at 30, so no limit moved.

**Phone files as phones write them.** Two, to test the reading alone, neither of small things on a table: a Samsung clip, HEVC, 1080p, untouched (Stefan Weger, [Zenodo 24351544](https://zenodo.org/records/24351544), CC BY 4.0), read, 232 pictures; it states 7.87 s and its last picture comes at 7.70, so the kit now lets half a second be missing. And an Android clip in HLG from the test files of [androidx/media](https://github.com/androidx/media) (Apache 2.0), refused as HDR.

**Not found:** an untouched phone file of small things on a table, and a clip on a plain light surface.

## The sheet, read by people who knew nothing

Six agents, one after the other, each with the sheet alone, said back what they would do: two on 29 December, four on 30 December. After the last one nothing was changed.

| Read                          | What it changed                                                                                                                                                                                                                                                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the first version             | what not to film moved before the filming; the check of clips 1 to 3 comes before the cashews are put away; where the light should stand; a dry pan instead of a flame; the three cashews of clip 5 lie ready beside the paper; which file the card is; the word "úp", which means face down                                                  |
| the second version            | the phone is turned sideways while upright and then tipped, and the check asks that the whole ones lie in the upper row, so that a clip upside down is noticed; the paper lies sideways; clip 2 need not look darker, because a phone brightens it; clip 3 says when to turn back                                                             |
| the third, after the review   | "hạt" for the grain of a picture, which reads as a cashew; the height may differ in clips 1 to 3 and not in clip 4; the phone is set up again each time it is picked up                                                                                                                                                                       |
| the fourth                    | white on one or two sides is allowed and on all four is not; a lamp on the ceiling is the usual one; both the lamp and the curtain in clip 2; the hollow side in clip 5                                                                                                                                                                       |
| the fifth                     | clip 5 asks to see the damage too                                                                                                                                                                                                                                                                                                             |
| the sixth, the sheet as it is | nothing. What still cost a moment: how dim is dim, whether three white sides are allowed, that the check of clip 5 speaks of 5 seconds after a count to 8. What could still go wrong: a lone ceiling lamp shades the cashews (the check of clip 1 sees it), and the card could lie upside down (the list of faults on the rule's page has it) |

All six could say back the five clips with their lengths, the settings and how to send. **Their time is longer than the plan's ten minutes:** the first two reckoned 15 to 20 minutes from the first clip to the last with the checks, and 30 to 40 for the preparation, with the cashews and a printer at home; those are the times on the sheet. The later four reckoned more, 20 to 30 minutes with one or two takes again, and 35 to 50 for the preparation. The filming itself is 80 seconds. The sheet has the 920 words it had before the review.

The Vietnamese names of the iPhone's settings were read in Apple's own guide ([video](https://support.apple.com/vi-vn/guide/iphone/iphc1827d32f/ios), [HDR](https://support.apple.com/vi-vn/guide/iphone/iph2cafe2ebc/ios), [macro](https://support.apple.com/vi-vn/guide/iphone/iphfaacf2eb0/ios)). Those for Android are not from any one maker's page.

## The review of the pull request, 30 December 2026

[Pass with conditions](https://github.com/KaneNguyen03/kickout-lane/pull/7#pullrequestreview-6554241569) at `eb8d595`: S20 to S25, N41 to N47. Each was reproduced on that head first.

| Finding                                                  | On `eb8d595`                                                                                                                                                                                        | Now                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| S20, the rule changed four times and not once            | the page and the body said once                                                                                                                                                                     | the table of the changes on the page, the body, and the order of the work above                                                                                                |
| S21, a hand in the last empty frame                      | thresholds of eleven times 0 and once 35: the middling desk goes from "stays, on a sheet of paper; cashews" to "not shown; not shown", a desk of three in six to "entry 26 moves forward; the card" | the median: both stay as they were. A sheet that is not empty, a median of 31 against 61, stays a "no"                                                                         |
| S22, slips in `reading.json`                             | no words, "Whole" for "whole", "shot1" for "shot 1": each "entry 26 moves forward; neither, until entry 26". One forgotten line and one missing crop pass without a word                            | each stops and names the place or the crop, and so do a bare word, a frame 13 and a missing reader: eight tests                                                                |
| S23, who gives the words, and which shot is filmed again | one reader's word; a place held in 8 frames counts 12                                                                                                                                               | two readers a place, "nothing" where they differ, frames taken off; a short list of faults, looked for on pictures without figures; the hash of the reading before the answers |
| S24, the shake reads the sweep                           | the reviewer's row to the digit: 5.9, 8.5, 12.7, 22.4, 31.2, 46.1 px with no tremble at all                                                                                                         | shot 1 alone (below)                                                                                                                                                           |
| S25, bends that stay green                               | one kind within is enough; a "no" on the paper alone; the brightness not squared; the widest place: 58 of 58 green on each                                                                          | every pair of both tables, none to four kinds within, each kind alone worse than severe, a shot twice as bright, the median width: each of the four red, and six bends more    |
| N41                                                      | "any" beside a refused shot                                                                                                                                                                         | the page says that a refused shot answers nothing, for all three; a test for each shot                                                                                         |
| N42, N46                                                 | not said                                                                                                                                                                                            | in entry 15's list; how entry 8 finds an anchor, and whether shot 2 came out dim stands beside the answer                                                                      |
| N43, N44                                                 |                                                                                                                                                                                                     | on the sheet and the page                                                                                                                                                      |
| N45                                                      | a traceback with the file's name                                                                                                                                                                    | refused in words, with a test; the three other holes named on the page                                                                                                         |
| N47                                                      | 2 places on the empty sheet                                                                                                                                                                         | the table of the desks above                                                                                                                                                   |

The bends of this round, each on the tests of the rule without the one that compares the hashes:

| Bend                                                | Red                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------ |
| one kind within our levels is enough                | `test_how_many_kinds_within_our_levels_make_them_fit[1]`                 |
| a "no" on the paper alone moves entry 26            | `test_every_pair_of_the_first_table[not shown-no]`                       |
| the blur divided by the brightness once             | `test_the_blur_is_freed_from_the_light`                                  |
| the widest place                                    | `test_the_width_is_the_median_of_the_kept_places_without_the_frames_off` |
| the highest empty threshold                         | `test_a_hand_in_one_empty_frame_leaves_the_sheet_a_yes`, twice           |
| the first reader wins                               | `test_two_readers_who_differ_have_seen_nothing`                          |
| frames taken off are counted                        | `test_a_frame_that_either_reader_takes_off_is_not_counted`               |
| the better reader of the crops                      | `test_the_worse_reader_counts`                                           |
| the shake of the sweep                              | `test_each_kind_is_read_in_its_own_shot` and one more                    |
| a slip is let through                               | `test_a_slip_in_the_reading_stops_and_is_named`, all but two             |
| the phone's movement is not handed on to the places | `test_the_movement_of_the_phone_is_handed_on_to_the_places`              |

**An error of mine, and what followed.** The decision for S24 was first the worse of shots 1 and 2. I reported that this fails in the dark, with false steps of 47 to 72 px and a shake of 145 px for a tremble of one. The steps were not false: the grain of my trial, and of the kit's own sample, was one noise picture moved by the same step in every frame, and the measure followed it. With fresh grain in each frame, raw and through the codec, 24 steps a case:

| Held still, true tremble 1 px | Light        | Largest step read                                   |
| ----------------------------- | ------------ | --------------------------------------------------- |
| dark plain desk               | 1 to 0.05    | 1.3 px                                              |
| wood-coloured desk            | 1 to 0.05    | 2.9 px, at 0.05                                     |
| empty sheet of paper          | 1, 0.7, 0.42 | 1.5 px                                              |
| the sheet with three cashews  | 1 to 0.2     | 1.2 px                                              |
| empty sheet of paper          | 0.2          | **lost:** 9 to 13 of 24 steps over 10 px, up to 564 |

The coordinator chose shot 1 alone all the same: it is the same hand in shot 2, and a real phone smooths and brightens that shot the most. For the places nothing changes: on the made sheet the three cashews are in 12 of 12 frames with the movement taken off and with the boxes left alone.

- **The sample** has fresh grain in every frame now, with a test, and what was read off it was read again. The empty sheet: thresholds of 0 in all twelve frames as before, up to ten boxes in a frame instead of eleven, and six places from three frames up instead of five on the reviewed head; the laid sheet 61 as before. So the floor rests on what it rested on. The desks are in the table above.
- **Our own sequences** were looked at for the same fault. Noise and dim light are drawn from a stream of their own for each frame. Between frames 10, 11 and 12 of a grey picture the largest correlation over all 921,600 shifts is 0.0054 for the noise and 0.0058 for dim light, and a picture against itself, but for no shift, gives 0.0049. Nothing repeats, and no hash changes.

## The closing look, 30 December 2026

[Pass with conditions](https://github.com/KaneNguyen03/kickout-lane/pull/7#pullrequestreview-6555399471) at `deb9b27`: S26, S27, N48, N49. They are closed in a pull request of their own, before a clip exists. No line of the kit changed.

| Finding                                                                                                                                                 | Before                                                                                                                              | Now                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S26, three choices that the order of steps left open                                                                                                    | another four readers could be asked after an answer; a fault could be kept quiet; blur and a turn of the phone were not on the list | the first four readers and the first posted hash count; a shot with a fault is filmed again or counts as refused; both faults are on the list. A shift of the phone up to a cashew's width is none: in the reviewer's trial a jump of 240 px left all six cashews in 12 of 12 frames, and a turn of 12 degrees broke two of the six |
| S27, the locator that is judged had no hash                                                                                                             | with the locator's edge at 0.1 instead of 0.03 every test was green                                                                 | `boxes.py` and `intake.py` are in the amendment and in the test; both bends are red (the edge at 0.1, the empty seconds to 6)                                                                                                                                                                                                       |
| N49, nothing ran `decide` from the command line                                                                                                         | the hash could be of anything                                                                                                       | `test_the_command_prints_the_hash_of_the_reading_it_used`, red when the hash is that of the file's name                                                                                                                                                                                                                             |
| N48, the sheet's time is low                                                                                                                            | 45 to 60 minutes on the sheet, an hour and a half by its readers                                                                    | the sheet stays as Kane has it; the coordinator tells Kane the hour and a half beside it                                                                                                                                                                                                                                            |
| S28 ([review of #8](https://github.com/KaneNguyen03/kickout-lane/pull/8#pullrequestreview-6555575438)), `clip.py` and `container.py` can move an answer | the reviewer's four bends left 172 tests green                                                                                      | both names in the amendment and in the test; a picture smoothed before it is handed on and QuickTime's colour box not read are red                                                                                                                                                                                                  |
| S29, two faults drawn too wide                                                                                                                          | blur took in shot 2, which a phone always smooths; a turn had no measure                                                            | blur in shot 1, 4 or 5; a turn of more than about 10 degrees, since none up to 9 broke a place in the reviewer's trial and 12 did                                                                                                                                                                                                   |

## Gates

On the tree of the last commit, before the log's own last lines:

| Command             | Result                                                                            |
| ------------------- | --------------------------------------------------------------------------------- |
| `npm run lint`      | exit 0                                                                            |
| `npm run typecheck` | exit 0                                                                            |
| `npm run build`     | exit 0                                                                            |
| `npm test`          | three times, one after another: the "logs" comment of the pull request holds them |

**A time limit, not a result.** On `aba19f0` the first two of three local runs were red: test 22 of `checks.test.ts` (entry 6) passed 120 s, the limit for one test, on a machine with a load of 20 to 25 that gives a build about a twentieth of a core. The third run was green, 369 and 469 tests. On GitHub's runner all of Vitest takes 21 s on the same commit. The limit is there to end a test that hangs, so it is 300 s now; no test changed.

The faults planted for each new check are above: two in the harness by hand, three more and the kit's eight on every run. The page and the rule are held equal by `test_the_page_and_the_rule_hold_the_same_limits`.

## Not verified

- **No real cashew, desk or printer.** The card was printed to a file only; on paper its dark field may come out striped or shiny.
- **No untouched phone film of small things on a table.** The two phone files show other things, and no iPhone file was at hand, so Dolby Vision is refused by the name of its box and not tried on a real file.
- **H.264 as a phone writes it** was read only in the dataset's files. OpenCV cannot write it here.
- **The readers are agents.** So are the two who read the sheet. Whether a person sees a defect in the crops of real cashews is what shot 1 will show.
- **How noisy a phone is.** Every clip here has been smoothed by its codec, and the kit reads almost no noise in any of them (0.0 to 1.7, against 5.2 at our mild level). A phone's clip will probably read the same, so decision 3 will probably rest on light, blur and shake.
- **Display P3.** An iPhone's ordinary clips use it; OpenCV reads them as BT.709, a few units less colour. Not measured.
