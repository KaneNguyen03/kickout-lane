# Entry 5: the camera probe kit

Plan entry 5 (`docs/plan.md`, section 7), built on 29 December 2026 (UTC) on Linux aarch64 with Node 26, uv 0.13.13, CPython 3.12.16 and OpenCV 5.1.0, after entries 6 and 7. The question: will Kane's ten minutes answer the three decisions, whatever the clips show? The rule, the shots and the limits are in [../spikes/g0-rule.md](../spikes/g0-rule.md), the sheet for the filming in [../spikes/g0-shots.vi.md](../spikes/g0-shots.vi.md).

No clip of Kane's exists. No frame of any clip, made or found, is in the repository.

## The order of the work

| Commit    | What stood when it was pushed                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `546ab72` | what the closing review of entry 7 left (below)                                                                                                                        |
| `a3e2b2e` | the three decisions with their figures, limits and in-between answers, as a page and as code with a test for every answer. The kit had read no video, not even its own |
| `59cfb7c` | the kit, the card, the sheet. The kit had read only clips it made itself. One change of the rule: the floor (below)                                                    |
| `c112d16` | when a box is no cashew's: more than twice as large as the cashew needs. Still no clip that anybody else filmed                                                        |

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

`python -m kickout_lane_jobs.probe sample <desk> --out <folder>` makes five clips of eight to twelve seconds: cashews of the pack cut out by the locator's own mask and laid on a painted ground, with a swaying hand, dim light and a moving phone. Cutting by the locator's mask flatters the locator, so these clips prove that the kit runs and that the rule can say different things, and nothing about a desk. Two agents who knew neither the rows nor the rule read the 22 crops of the first two desks; each named every cashew rightly, and they differed on one crop that is mostly wood.

| Made desk                                                 | Shot 1, kept and ghosts | Shot 5, kept and ghosts           | Card   | Decision 1                 | Decision 2 | Decision 3                                 |
| --------------------------------------------------------- | ----------------------- | --------------------------------- | ------ | -------------------------- | ---------- | ------------------------------------------ |
| **ideal:** plain and dark, white paper                    | 6 of 6, 0               | 3 of 3, 0; empty 2, a floor does  | 6 of 6 | stays                      | cashews    | they fit (dim and shake within, two short) |
| **middling:** wood of a cashew's colour, white paper      | 5 of 6, 2               | 3 of 3, 0; empty 2, a floor does  | 6 of 6 | stays, on a sheet of paper | cashews    | they fit (dim, blur and shake within)      |
| **hopeless:** a yellow pattern on red, on the "paper" too | 0 of 6, 7               | 0 of 3, 8; empty 9, no floor does | 6 of 6 | entry 26 moves forward     | the card   | they fit (dim and shake within, two short) |

The hand and the light are the same on all three, so the third decision is the same; `jobs/tests/test_probe_rule.py` holds a phone for each of its answers, and for "not shown" and "neither, until entry 26" of the first two.

**The rule was wrong in one place, and this run showed it.** On the empty white sheet the locator's threshold was 0 and it drew up to eleven boxes in a frame, two of them in the same place three times. As first pushed, two such ghosts made the sheet a "no", so the middling desk would have moved the GPU slot forward, for a fault that a least contrast mends. The rule now asks whether a floor would remove them (0 against 61 here). It was changed in `59cfb7c`, before the kit had read a clip that anybody else filmed.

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

Two agents, one after the other, each with the sheet alone, said back what they would do.

| Read               | What it changed                                                                                                                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the first version  | what not to film moved before the filming; the check of clips 1 to 3 comes before the cashews are put away; where the light should stand; a dry pan instead of a flame; the three cashews of clip 5 lie ready beside the paper; which file the card is; the word "úp", which means face down |
| the second version | the phone is turned sideways while upright and then tipped, and the check asks that the whole ones lie in the upper row, so that a clip upside down is noticed; the paper lies sideways; clip 2 need not look darker, because a phone brightens it; clip 3 says when to turn back            |

Both could say back all five clips with their lengths, the settings and how to send. **Their time is longer than the plan's ten minutes:** 15 to 20 minutes from the first clip to the last with the checks, and 30 to 40 for the preparation, with the cashews and a printer at home. The filming itself is 75 seconds. The version in the repository has not been read by a third.

The Vietnamese names of the iPhone's settings were read in Apple's own guide ([video](https://support.apple.com/vi-vn/guide/iphone/iphc1827d32f/ios), [HDR](https://support.apple.com/vi-vn/guide/iphone/iph2cafe2ebc/ios), [macro](https://support.apple.com/vi-vn/guide/iphone/iphfaacf2eb0/ios)). Those for Android are not from any one maker's page.

## Gates

On the tree of the last commit:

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
