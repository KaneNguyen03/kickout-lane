# The dataset

Entry 2 of the plan (`docs/plan.md`, section 7) built the dataset every later number is counted on: which pictures fit the verifier, which calibrate it, which judge it, where each part is and where its defect is. No model of the inspector has scored these pictures; the only figures counted on them are a probe's that sees the background alone ("The background").

## Source

Four categories of the Visual Anomaly (VisA) dataset (plan section 4): Capsules, Candles, PCB1 and Cashew, from one archive that also holds eight other categories.

| What               | Pinned in `data/sources.json`                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| The archive        | `https://amazon-visual-anomaly.s3.us-west-2.amazonaws.com/VisA_20220922.tar`, 1,929,840,640 bytes, SHA-256 `2eb8690c…f362` |
| The official split | `split_csv/1cls.csv` of `amazon-science/spot-diff` at commit `2a692ab`, 660,329 bytes, SHA-256 `a48557e6…2995`             |
| The licence        | CC BY 4.0 (that repository's `LICENSE-DATASET` and `NOTICE`); its code is Apache-2.0, and none of the code is copied here  |

VisA's README states no checksum. The SHA-256 was recorded on the first complete download, on this project's build machine, and a second, independent download on a GitHub runner found the same bytes.

### The fetch

`npm run dataset` (or `npm run dataset -- fetch`) reads the archive in one pass from its address and never keeps it on disk:

- Every byte is counted and hashed as it is read. A stream longer than the pinned size is refused as soon as it passes it, a shorter one at its end.
- Members of the four categories are unpacked into `data/extracted/visa.partial/`; everything else is skipped while reading. Refused: a member with a path outside the archive (absolute, with `..`, or with a backslash); a link or a device inside the four categories; a member larger than 64 MiB; a header that claims more bytes than the tar holds; a member's name that appears twice; a tar that ends early.
- Only when the stream has ended with the pinned size and SHA-256 is the staging folder promoted to `data/extracted/visa/`, with `ARCHIVE.json` recording what it came from. The last good copy is renamed aside, the staging folder renamed into its place, and only then is the old copy removed; a rename that fails puts the old copy back whole. A refused fetch deletes the staging folder and leaves the last good copy as it was.
- A build checks `ARCHIVE.json` against the pin, then compares every picture and mask with the committed manifest by name and SHA-256, and each picture's defect names from `image_anno.csv` with its `kinds`, before it reads one. A picture changed, added or taken away, or a defect renamed, since the fetch stops the build with a `disagreement:` line and exit 1, and leaves the manifest as it was; a test holds both.
- Peak disk is 0.75 GB, the four categories, never the 1.93 GB archive beside them.

Only the pin stops three things, because the reading takes them as an archive that parses: a member whose header gives a size that lies but still parses (a smaller size keeps fewer bytes, a larger one swallows the next member); a category folder at depth 2, which is skipped without a word; and another top folder holding a category, such as `__MACOSX/candle/…`, which is unpacked into that category. Each would change the archive's bytes, so the SHA-256 refuses it before promotion, and the comparison with the manifest refuses what got past both.

The order is not "compare, then unpack". The brief asked both for a comparison before anything is unpacked and for never keeping the whole archive beside the pictures; with one read of 1.93 GB both cannot hold, so the pictures go into a staging folder that nothing reads until the comparison has passed. A first download that only hashes would hold the order to the letter, at twice the requests to the archive's host.

## What is in it

3,506 pictures and 400 masks. The files, VisA's README, `image_anno.csv` and `1cls.csv` agree on every picture and every label:

| Category | Normal | Anomalous | Size of every file | Official split: train normal, test normal, test anomalous |
| -------- | -----: | --------: | ------------------ | --------------------------------------------------------- |
| Candles  |  1,000 |       100 | 1284 × 1168        | 900, 100, 100                                             |
| Capsules |    602 |       100 | 1500 × 1000        | 542, 60, 100                                              |
| Cashew   |    500 |       100 | 1274 × 1176        | 450, 50, 100                                              |
| PCB1     |  1,004 |       100 | 1404 × 1070        | 904, 100, 100                                             |

- Every picture is a JPEG that decodes, and none carries an EXIF orientation. Every anomalous picture has one PNG mask of the picture's exact size; normal pictures have none, as the README says.
- Masks hold class numbers (VisA's `utils/id2class.py`), not a binary map. For every anomalous picture, the classes in its mask are exactly the defect names `image_anno.csv` gives it.
- **Where the sources differ.** The paper says the pictures were "acquired using a 4,000×6,000 high-resolution RGB sensor"; the distributed files are 1274 to 1500 pixels wide, scaled down before release by a factor no source states. `image_anno.csv` labels an anomalous picture by its defect names (such as `chunk of wax missing`), where `1cls.csv` says `anomaly`. The plan's "about 20 capsules or 4 candles" holds: 4 candles in every candle picture, and 12 to 20 boxes per capsule picture, fewer than the capsules wherever neighbours touch.

## Boxes

**Part boxes** come from one classical step on the uniform backgrounds. The picture is halved by exact 2 × 2 means. Each pixel scores how much brighter (the largest of its three channels) or more coloured (largest minus smallest) it is than the median of a border frame 3 % wide. Otsu's threshold splits the scores, an opening of 3 pixels and a closing of 9 clean the mask, and holes are filled. Each connected region larger than a share of the picture set per category (2 % for candles, 0.3 % for capsules, 5 % for cashew and PCB1) is a part. Shadows are darker than the cloth and drop out; the PCB1 pins are bright and stay with the board.

**Defect boxes** come from each mask. Mask pixels within 25 pixels of each other form one defect region, whose box is drawn round the mask's own pixels, with its classes and the parts its pixels touch. VisA's masks of foreign particles and colour spots are speckled; without the merge one candle had 67 boxes.

The boxes were tried on 16 pictures before the full run and then checked on the 100 overlays below. A growth step that let weaker foreground near a single part join it brought some PCB1 pins in but not others, and was not kept; the boxes stay as checked.

Flags in the manifest name what the boxes cannot settle:

| Flag                    | Meaning                                                                                              | Pictures                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `parts-touching`        | a region more than 1.7 times the median part of its picture: neighbours that touch, one box for them | 562 capsule pictures                      |
| `part-cut`              | a part box that meets the picture's edge                                                             | 11: 10 capsule, 1 cashew                  |
| `defect-off-part`       | a defect region that touches no part                                                                 | 18: 2 candle, 7 capsule, 3 cashew, 6 PCB1 |
| `defect-between-parts`  | a defect region that touches two parts                                                               | 0                                         |
| `part-count`            | not 4 candles, or not 1 cashew or board                                                              | 0                                         |
| the mask and file flags | `mask-empty`, `mask-size`, `mask-kind-disagrees`, `mask-unknown-class`, `unreadable`, `orientation`  | 0                                         |

**What this means for any figure on locating.** The locator of entry 15 comes from the same family of method, a background model and contours. A locator recall measured against these boxes measures how closely two versions of one method agree, not whether either finds the parts; on touching capsules both draw one box for two. The plan already calls locator recall a sanity check, never a gate. It stays one, and no locating figure may be read as accuracy. The defect boxes are the masks' own and carry no such loop.

## The split

Decided by the seed `kickout-lane-split-1` before anybody looked at a score. Within each category, the groups of pictures are ordered by the SHA-256 of the seed and the group's first name:

| Split       | Per category                                      |
| ----------- | ------------------------------------------------- |
| test        | 50 normal and 50 anomalous                        |
| calibration | 50 normal and 50 anomalous                        |
| fit         | every other normal picture: 900, 502, 400 and 904 |

A group is one picture, or the pictures that must stay together: the same bytes under two names, always, and the pairs the readers judged to be one scene (below). An anomalous picture never reaches the fit.

- **Anomalous pictures** are placed first-fit in the seed's order, test first; none moved after entry 2's first round.
- **Held-out normal pictures are drawn as partners, by turns** (see "The background"). Calibration and test choose one after the other, each in the seed's order of its own anomalous pictures: test's first, calibration's first, test's second, and so on. Each held-out anomalous picture takes the unused normal group whose cloth is most like its own by the five numbers of `background` and, for PCB1, whose board lies the same way round, provided the group fits in what is left of the 50; both go into the same split. The distance adds, over those five numbers, the square of each difference counted in hundredths of that number's spread (90th less 10th percentile) among the category's normal pictures, in whole numbers. A tie goes to the group first in the seed's order. Normal groups left over fill any room, then the fit. The manifest records each anomalous picture's `partner`.
- **One anomalous picture has no partner: candle anomalous 039**, in test. Candle normal 0469 and 0470, one scene, came as one partner and took two of test's 50 places, so test's places were full when 039's turn came. The manifest names it under `without_partner`.
- The seed's old draw, which placed normal groups first-fit as well, is kept in the code (`place(…, partners=False)`) so that the probe below can measure it.

Taking turns matters where one session is rare. Cashew's 38 normal pictures from number 462 on share the anomalous pictures' cloth. When test chose all its partners first, it took all 38, and calibration's normals all came from the other session; by turns, 19 sit in calibration and 19 in test. Against the old draw, of the 100 normals it held out per category, 12 candle, 20 capsule, 21 cashew and 9 PCB1 pictures are still held out, and the rest went to the fit, their places taken by as many from it. PCB1's held-out normal boards lie pins up 1 time in 50 in calibration and 3 in 50 in test, as the anomalous ones do.

No two pictures in the archive share their bytes, so the eight groups are the pairs read as one scene. Candle anomalous 015 and 016 sit in calibration, candle normal 0469 and 0470 in test, and the other six in the fit. `data/manifest.json` records each picture's split and group, and VisA's own split (`official`) beside them, so that single-frame scores can also be given on VisA's split, for comparison with papers (plan section 4).

| VisA's split, then ours |   fit | calibration | test |
| ----------------------- | ----: | ----------: | ---: |
| VisA train (all normal) | 2,441 |         183 |  172 |
| VisA test               |   265 |         217 |  228 |

## Near duplicates

The plan asks for two measures over all splits, with fixed limits: dHash at a Hamming distance of 6 or less, and the backbone's cosine at 0.97 or more.

**As written, both flag almost every pair.** Every picture of a category shares one cloth, one light and one layout:

| Whole picture                 | Candles         | Capsules   | Cashew         | PCB1          |
| ----------------------------- | --------------- | ---------- | -------------- | ------------- |
| pairs in the category         | 604,450         | 246,051    | 179,700        | 608,856       |
| dHash ≤ 6                     | 604,450 (all)   | 2          | 11             | 21,530        |
| cosine ≥ 0.97 (median cosine) | 280,675 (0.968) | 39 (0.909) | 27,172 (0.956) | 9,037 (0.927) |

Grouping those pairs would put each category into one group, and no split could be made.

**What this entry does instead.** Both measures are taken on values centred on their category's mean, which removes what every picture of a category shares, and keep the plan's limits:

- dHash: the picture's 8 × 9 block means of grey, in exact integers, minus the category's mean block means, then the usual 64 bits of left against right.
- Cosine: `mobilenetv3_small_100.lamb_in1k` from timm (revision `76b303e`, weights SHA-256 `46d2c063…f697`, licence Apache-2.0), the whole picture at 224 × 224 with ImageNet's mean and standard deviation, the 1,024 pooled features, minus the category's mean feature.

| Centred                           | Candles | Capsules | Cashew | PCB1  |
| --------------------------------- | ------- | -------- | ------ | ----- |
| cosine ≥ 0.97                     | 2       | 0        | 0      | 1     |
| cosine 0.95 to 0.97, just outside | 1       | 0        | 0      | 0     |
| dHash ≤ 6                         | 2,954   | 4        | 2      | 2,949 |
| dHash 7 or 8, just outside        | 2,537   | 4        | 21     | 6,037 |

Centring is enough for the cosine. It is not enough for dHash on candles and PCB1: 64 bits cannot tell one tray of four candles from another, or one board from another, and pictures of different candles sit at a distance of 0.

**The review.** An AI reviewer that did not build this looked at 50 sheets of two pictures side by side, without their numbers: every cosine flag (3), the one cosine pair just outside, every dHash flag of capsules and cashew (6), and a seeded 20 of the dHash flags of each of candles and PCB1, which are too many to look at one by one. It judged 4 pairs "same" and 46 "different", none unsure:

- "same": candle anomalous 015 and 016, candle normal 0469 and 0470, PCB1 normal 0187 and 0188 (the three cosine flags), and candle normal 0129 and 0130, the pair just outside the cosine limit. Each is two shots of one scene; the reviewer named the matching chip, specks or pin bends.
- "different": all 40 sampled dHash flags of candles and PCB1 and all 6 of capsules and cashew. The closest calls were five PCB1 pairs that differ only by a few pixels of placement and the light on the mesh.

A dHash flag of candles or PCB1 that was not sampled stays where the seed put it: in the sample none of 40 was a repeat. The backbone's cosine does not separate repeats here, as an earlier version of this page said it did. The independent review of this entry found four more repeats, all of them neighbours by number, that it does not flag: candle normal 0171 and 0172 and 0928 and 0929, capsules normal 459 and 460, and PCB1 normal 0042 and 0043, which the old draw had put in calibration and in the fit.

**A third measure, fine detail.** The picture in grey, shrunk to 200 pixels wide with `INTER_AREA`, less its own Gaussian blur (sigma 3), less its category's mean of the same, and then the cosine of what is left. It reads the specks, wicks, pin bends and capsule outlines that a whole-picture measure averages away. It ran on a GitHub runner (task `detail`, run 52300526367).

| Fine detail               | Candles | Capsules | Cashew | PCB1 |
| ------------------------- | ------: | -------: | -----: | ---: |
| pairs at 0.80 or more     |      90 |        1 |      0 |   20 |
| of them read as one scene |       5 |        1 |      0 |    2 |

The next pair below 0.80 stands at 0.799. Below the floor nobody looked: 413 pairs lie from 0.75 to 0.80, 218 of candles, 194 of PCB1 and 1 of cashew (task `detail` again, run 52349852606; the re-review's own code counted 215 candle pairs there), and none was read. Every one of the 111 pairs from 0.80 up has a verdict in `data/duplicates.json`, with each reading and who made it:

- The independent review of this entry read 130 pairs twice, blind, each reading without the other; 46 of the 111 are among them.
- Entry 2's first blind reader, an AI reviewer that did not build this, had read the backbone's 50 pairs; 5 of the 111 are among them, 4 of them also in the review's.
- Entry 2's second blind reader, a fresh AI agent, read the 64 pairs that nobody had read, with 5 pairs already read mixed in as controls. It read candle 0928 and 0929 "same" and candle 0000 and 0476 and 0308 and 0313 "different", as the review had.

Eight pairs are one scene: the four above, and the four the review found. The readers agree on every pair but one. On capsules 459 and 460 the first blind reader said "different", because one capsule had been laid anew, and the second said "same", because the other nineteen lie where they lay. The plan's coordinator ruled it one scene. The second blind reader marked PCB1 0042 and 0043 "unsure" at the sheet's resolution; both of the review's readings call it the same scene.

The eight groups move into one split each; that is the whole of the moving for duplicates.

The backbone ran on a GitHub runner (`.github/workflows/dataset.yml`, task `duplicates`), because PyTorch is never installed on the build machine. Its pairs and the verdicts are committed in `data/duplicates.json`, so `npm run dataset` rebuilds the manifest with no backbone. Two runs on two runners gave counts at the raw 0.97 limit that differ by 0.2 % (281,328 against 280,675 candle pairs), as CPU kernels differ between runners; the committed file is the one the manifest reads.

## The background

**The sessions tell the label.** VisA's anomalous photographs were taken in other sessions than its normal ones, so the cloth round the parts and the parts' own colour tell the two labels apart without the defect. Cashew's cloth changes at normal picture 462, and the anomalous pictures look like the 38 normal ones after it. All 214 normal PCB1 boards that lie with their pins down are numbered 610 to 832, and 96 of the 100 anomalous boards lie pins down. Dividing by the cloth's colour does not cure it and lets the part's own colour tell more. Entry 2's second round drew the held-out normals as partners matched on five numbers of the cloth and measured what was left with a probe that saw the same five, so the probe could only report that the draw had done its job. The re-review measured with numbers the draw never saw, and the sessions still parted the labels on the test split. No draw makes VisA's image-level figures say that a defect was found.

**What VisA's figures can show.** Plan section 4 carries this as its amendment of 28 December 2026, in this order:

1. **On VisA an image-level figure, AUROC or recall or false alarm, cannot show that a defect was found,** because the photographs of the two labels differ apart from it, whatever pictures are drawn. It is reported for comparison with papers, always beside the background's figure of the second set (below) on the same pictures, and **no gate rests on it.**
2. **What can,** as far as [evals/harness.md](evals/harness.md) says: a gate on these shows that a defect was pointed at, and not that this took more than light and colour.
   - For candles and capsules, the good and the defective parts of the same photograph. Every candle picture of calibration and of test holds both (50 of 50 each). Of the capsule pictures, 46 of 50 in calibration and 49 of 50 in test hold both; the other five (anomalous 040, 046, 063 and 064 in calibration, 045 in test) have a defect that touches no part box. The comparison inherits VisA's masks: overlay 004, candle anomalous 048, shows a second pink spot that its mask leaves out, so one of its "good" candles is not; candle normal 0391 shows a drip and a chipped rim; and 5 defective capsule boxes in calibration and 6 in test also hold a good capsule, because touching capsules share one box.
   - For all four categories, whether the heatmap's peak lies on the defect, against chance. **Chance is the defect's area over the area the heatmap covers, both counted as unions.** The wrong denominator hides a great deal: over the 400 anomalous pictures, the median defect covers 0.15 % of the picture for candles, capsules and cashew and 0.20 % for PCB1, but 0.34 %, 0.38 %, 0.72 % and 0.56 % of the part boxes, 2.2, 2.5, 4.9 and 2.8 times as much. A heatmap over the part boxes whose peak merely lies on the part beats the picture's chance by that factor without finding any defect.
3. **For cashew and PCB1 only the second of these exists.** The scorecard says so and claims no more.
4. **Entry 7 sets the gates on these before any score exists; the old gate of 0.85 is gone, not softened.** Entries 13 and 16 carry the same words at their own place.

**What the manifest records**, per picture, in whole numbers so that ARM and x86 agree:

- The frame: the picture halved by exact 2 × 2 means, a border 6 % of its shorter side wide, with each part box and a gap of 3 % round it taken out. When fewer than 2,000 pixels are left, the whole border.
- `background`, the five numbers the draw matched on: `median`, the lower median of each channel, blue, green and red; `spread`, the 90th less the 10th percentile of grey; `sharpness`, the mean absolute Laplacian of grey, times ten, rounded down; and `pixels`, the size of the frame.
- `background_second`, the second set, which the draw never saw: the 5th, 25th, 75th and 95th percentiles of the frame's grey; the lower median of grey on each side of the frame apart (top, bottom, left, right) and in its four corners together; the mean step of grey across and down between neighbouring frame pixels, times ten; its noise, the mean distance of grey from its 3 × 3 median, times ten; and the lower median of L, a and b (OpenCV's 8-bit Lab). A side or the corners covered by parts fall back to the whole band.
- `part_colour`, kept apart from both: the lower median of L, a and b inside the part boxes, outside every defect box widened by 10 pixels. Six cashew anomalous pictures, 094 to 099, have defects whose widened boxes cover the whole nut; they have none.
- For PCB1, `pins`: how much the grey changes from column to column in a band 8 to 55 half-pixels above and below the board's blue band, in the middle 40 % of its box; and `turned`, true when the band above changes more, that is when the board lies pins up. 790 of the 1,004 normal boards are turned, and 4 of the 100 anomalous ones (082, 083, 084 and 086).

**The probe**, `npm run dataset -- background`, sees one set of numbers at a time: a ridge regression on the numbers and their squares, with the two labels weighed alike, scored by five folds that the seed `kickout-lane-probe-1` fixes and that keep each anomalous picture with its partner and its repeats. Its figure is the area under the ROC curve (AUROC) for anomalous against normal, ties counted half; 0.5 says nothing. It reports calibration and test each on its own beside the two pooled, and with the labels shuffled 50 times it gives the median and the 5th to 95th percentile. A category too small for its folds, where a fold would hold nothing or a training part one label only, is refused and given no figure. A picture without the numbers of a set is left out of that set's rows, and the row names it. Tests plant a difference, which it finds, and none, which it does not. `data/background.json` holds every figure.

Every figure below is counted on VisA's still photographs, as they were taken, with every picture of the subset scored and none held back; a held-out row counts 100 normal and 100 anomalous pictures per category, a split 50 and 50, and the part's colour leaves out cashew's six (2 in calibration, 4 in test).

The figure that rule 1 puts beside every image-level figure, the second set and the part's own colour together:

| Probe AUROC, second set and part's colour |          Candles |         Capsules |           Cashew |             PCB1 |
| ----------------------------------------- | ---------------: | ---------------: | ---------------: | ---------------: |
| every picture, before any draw            |             0.97 |             0.87 |             0.97 |             0.97 |
| the seed's old draw, held out             |             0.96 |             0.85 |             0.94 |             0.96 |
| the old draw, calibration                 |             0.87 |             0.86 |             0.96 |             0.95 |
| the old draw, test                        |             0.98 |             0.75 |             0.92 |             0.93 |
| the turns, held out                       |             0.88 |             0.86 |             0.85 |             0.84 |
| **the turns, calibration**                |             0.71 |             0.83 |             0.85 |             0.86 |
| **the turns, test**                       |             0.86 |             0.79 |             0.83 |             0.72 |
| VisA's test split                         |             0.95 |             0.83 |             0.95 |             0.94 |
| the turns, test, labels shuffled 50 times | 0.48 (0.38–0.65) | 0.48 (0.39–0.59) | 0.50 (0.37–0.64) | 0.48 (0.34–0.63) |

Every picture counts 1,000, 602, 500 and 1,004 normal pictures with 100 anomalous ones (cashew 94 here); VisA's test split counts 100, 60, 50 and 100 normal ones with 100 anomalous (cashew 94).

Each set apart, on the turns:

| Probe AUROC, calibration and test of the turns  | Candles    | Capsules   | Cashew     | PCB1       |
| ----------------------------------------------- | ---------- | ---------- | ---------- | ---------- |
| what was matched on                             | 0.65, 0.57 | 0.59, 0.48 | 0.81, 0.82 | 0.72, 0.77 |
| cloth, not matched on                           | 0.60, 0.76 | 0.82, 0.65 | 0.85, 0.85 | 0.89, 0.78 |
| the part's own colour                           | 0.69, 0.72 | 0.63, 0.65 | 0.79, 0.75 | 0.54, 0.59 |
| both of the last two                            | 0.71, 0.86 | 0.83, 0.79 | 0.85, 0.83 | 0.86, 0.72 |
| labels shuffled 50 times, 95th percentile, both | 0.63, 0.65 | 0.62, 0.59 | 0.59, 0.64 | 0.58, 0.63 |

What the turns did: on what was matched on, cashew's calibration fell from 1.00 under the second round's draw (test first) to 0.81, and both splits now hold half of its rare session each. What they did not do: on numbers the draw never saw, the test split still parts its labels at 0.72 to 0.86 where 50 shuffles of the labels reach 0.59 to 0.65 at their 95th percentile. That is the premise above. Round two's held-out figures under 0.5 came partly from folds that split matched pairs; the folds now keep them together. Round two's rules, followed to the letter, would have put a background figure near 0.5 beside every image-level figure while the sessions still parted the labels; this is why the figure now comes from the second set.

**All twelve categories**, once, from a GitHub runner that streamed the archive and checked it against its pin: `data/background-all12.json`, run https://github.com/KaneNguyen03/kickout-lane/actions/runs/52301979924. With no part boxes for the eight other categories, the frame there is the whole 6 % border, and PCB1 has no turn; the probe saw the five numbers the four categories' draw matches on, and one shuffle of the labels. Every picture of each category is counted.

| Category   | Normal + anomalous | Probe AUROC | Labels shuffled |
| ---------- | -----------------: | ----------: | --------------: |
| candle     |          1,000+100 |        0.91 |            0.48 |
| capsules   |            602+100 |        0.72 |            0.48 |
| cashew     |            500+100 |        0.96 |            0.51 |
| chewinggum |            503+100 |        0.71 |            0.49 |
| fryum      |            500+100 |        0.95 |            0.45 |
| macaroni1  |          1,000+100 |        0.92 |            0.53 |
| macaroni2  |          1,000+100 |        0.67 |            0.56 |
| pcb1       |          1,004+100 |        0.86 |            0.46 |
| pcb2       |          1,001+100 |        0.90 |            0.57 |
| pcb3       |          1,006+100 |        0.82 |            0.51 |
| pcb4       |          1,005+100 |        0.82 |            0.47 |
| pipe_fryum |            500+100 |        0.95 |            0.48 |

Every category has it, from 0.67 to 0.96, so changing categories is no way out, and the four stay. The run's code is committed (`npm run dataset -- background-all`) but its per-picture numbers are not; checking it again means streaming the archive again. The re-review did so for chewinggum and fryum from its own download and got the committed rows.

**Also for later entries:** entry 13 turns every PCB1 board one way before the fit, by the manifest's `turned`; entries 20 and 27 say in one plain sentence, on the site and in the README, that on VisA the background alone tells many defective photographs from good ones, and which figures do not rest on it.

## The overlay check

100 overlays, 12 anomalous and 13 normal per category, drawn by the seed `kickout-lane-overlays-1`, were looked at one by one by an AI model, the agent that built this entry, not by a person; `docs/qa/entry-02-overlays.md` has one line each.

- No person, hand, face or logo in any of them; no picture is dropped. Every PCB1 picture carries the board's own printing ("HC-SR04", the pin names, "T" and "R"), which names a part type, not a person or a company.
- Every defect region lay on its mask's mark.
- 16 overlays carry a wrong part box. **PCB1: the box leaves the pins out, wholly or halfway, in 12 of 25**, because the pins are thin and grey and a black plastic header parts them from the board; a defect on a pin is then flagged `defect-off-part`. Capsules: one box on bare cloth in a corner, and two dark or pale capsules with no box. Cashew: one box short of the lower edge; in 14 of 25 the box stops a few pixels short of the shadowed right rim.
- Touching capsules share a box in 17 of 25 capsule overlays, each flagged.

## The test pack

`data/pack/` holds the 400 test pictures (50 normal and 50 anomalous per category), whole, and the 200 masks of the anomalous ones: 600 files, 53.7 MB in all (53,672,672 bytes), with `pack.json` and the notice beside them. That size buys a pack that the pull-request evaluation and the site can use with no fetch of the archive: every test picture, large enough that a capsule's box keeps a median 90 pixels on its short side. The plan's usable part is at least 64 pixels wide; 25 of the 1,743 single-capsule boxes in the pack are narrower, at 57 pixels or more. The nightly job of entry 7 and the fit of entry 13 fetch the archive, as planned.

- The step, `npm run dataset -- pack`: no crop. Shrink the whole picture with `INTER_LINEAR_EXACT` so that its longer side is 1,024 pixels, and store it as JPEG at quality 75. Masks are set to 0 and 255, shrunk to the same size with `INTER_NEAREST_EXACT` and stored as PNG. Packing again removes any picture the pack no longer lists.
- An earlier version cropped each picture to its parts with a 6 % margin. The crop cut defects off where a box leaves the pins out (in PCB1 anomalous 065, one region kept 158 of its 421 pixels), and where it fell told the label. On the earlier draw's test pictures, whole pictures came to 73.4 MB at quality 85, over the 60 MB the brief allows, and 58.5 MB at 78, too close to it; so the quality is 75 for every picture.
- A test reads every pack mask and fails when a defect region keeps less than 85 % of its shrunk area, less 4 pixels for the smallest. Another fails when the folder holds a picture that `pack.json` does not list, or lacks one it does. Two more fail when a pack picture is not stored at quality 75 (its quantisation tables against OpenCV's at 75) or when the pack passes 60,000,000 bytes.
- `data/pack/pack.json` lists every file with its SHA-256, the source picture's SHA-256, the size and the boxes moved into the pack's pixels.
- `data/pack/NOTICE.md` is the notice CC BY 4.0 section 3(a) asks for: the creators, the copyright notice, a link to the material, the licence and its disclaimer, and "resized by this project" with the step.
- Every file is on the allow list `tools/allowed_media.json` by path and SHA-256, with the source `VisA` and the licence `CC-BY-4.0`. The media gate refuses any other picture.
- The pack, `pack.json` and the allow list were made twice, here (ARM) and on a GitHub runner (x86), and came out byte for byte the same.

## What it cannot show

- Whether one physical item was photographed for two pictures beyond the pairs the readers saw: for candles and PCB1 the dHash flags were sampled, every fine-detail pair from 0.80 up was read, and none of the 413 pairs from 0.75 to 0.80 was.
- Whether the part's own colour, read outside the defect boxes widened by 10 pixels, still carries some of the defect: a stain or a burn can spread past its mask. The second set of the cloth alone, which holds no part, gives 0.76, 0.65, 0.85 and 0.78 on the test split.
- How much of the background the draw could still remove: the tray's place in candle pictures and the light on the part were neither recorded nor balanced. The premise above does not rest on it.
- Whether each anomalous picture's defect is visible to a camera: the masks say where VisA's annotators put it, and 48 of the 100 overlays set a mask against its picture.
- Anything about a real camera, a moving part or another light: these are still photographs on one stand, and the sentence of plan section 1 applies to every number counted on them.
- The pixel size before VisA scaled the files down.

## What later entries must know

- **Every entry that publishes an image-level figure** follows "What VisA's figures can show" under "The background": it reports the figure for comparison with papers, beside the probe's figure of the second set and the part's colour on the same pictures, and rests no gate on it. What looks at the defect itself is the same photographs' good and defective parts for candles and capsules, and the heatmap's peak against chance, as unions, for all four.
- **Entry 3, design:** show the pack's pictures, with the notice. PCB1 carries printed text ("HC-SR04", "Vcc Trig Echo Gnd", "T", "R"); the overlay log says what else was seen. Entry 3 added the way in for this project's own pictures: the allow list takes the source `this project` with the licence `MIT`, and a screenshot names under `shows` the VisA pictures it shows (`docs/design/README.md`). The gate also lets through formats it does not name (JPEG XL, BigTIFF and OpenEXR without a suffix, Ogg, MPEG streams, HDF5), a PNG inside a font, a JPEG cut into two files and embedded forms other than plain base64; it catches accidents, as AGENTS.md says.
- **Entry 6, sequences:** the pack holds whole photographs, so a sequence slides the whole photograph, as plan section 4 asks. Read parts from `pack.json` or the manifest. Touching capsules are one box, flagged; cut parts are flagged. A PCB1 box often leaves the pins out: a crop of the board must reach past the box on the side the pins stand. Draw test sequences from test pictures only.
- **Entry 7, harness:** the unit is the source image (plan section 4); draw the pull-request subset from `data/pack/` by a seed of its own; report locator figures as sanity checks only. Set the gates on the same-photograph comparison and the heatmap's peak before any score exists; the old gate of 0.85 is gone, and no gate rests on an image-level figure. The probe refuses a subset too small for its five folds rather than give it a figure, so a subset of a few pictures has no background figure. The background's figure is that of one probe, `npm run dataset -- background`: ridge on the numbers and their squares, five folds by the seed `kickout-lane-probe-1`. Another model gives other figures on the same numbers and folds (the closing review's logistic probe: 0.66 to 0.91 on the test split, where this one gives 0.72 to 0.86), so name the probe beside its figure and keep this one. No CI test holds the probe's written figures: reporting the shuffles at other percentiles, or reading the corners with the parts left in, changes `data/background.json`, and only the dataset workflow's `git diff --exit-code` on x86 notices. Compare them with a fresh run, or test the percentiles and the corner frame. `tools/test_pipeline.py` reads `.github/workflows/ci.yml` only, and only the job keys that `blocks()` recognises: a job whose key is quoted, or a second workflow file, passes it. The label is in the pack's file names (`normal-…`, `anomaly-…`) and in `pack.json` (`label`, `kinds`, `defects`, `mask`): keep all of it from the inspector. Entry 7 closed two limits of entry 1: every script runs `uv run --locked`, so a stale `uv.lock` is an error and not rewritten, and CI pins Node 26.13.1 and Ubuntu 24.04, held by `tools/test_pipeline.py`. What it built is in [evals/harness.md](evals/harness.md).
- **Entry 13, fit:** its AUROC is reported, not gated; what "Verifiable" asks is the same-photograph comparison for candles and capsules and the heatmap's peak for all four (plan section 7). Fit on `split == "fit"` only and calibrate on `calibration`; VisA's split is `official`. Duplicate groups already sit inside one split. Turn every PCB1 board one way before the fit, by the manifest's `turned`: 786 of the 904 normal boards in the fit lie pins up, and 96 of the 100 anomalous boards pins down. For PCB1, 35 of the 100 anomalous pictures have bent or missing pins, and a crop to the part box alone would cut many of them out: crop with a margin that holds the pins, the same for every picture.
- **Entry 14, export:** the media gate refuses an array file such as `.npz`, and has no list to allow one; the verifier's statistics need a format it does not refuse, or a way to allow them.
- **Entry 15, locator:** its method is the boxes' method, so a figure against these boxes is agreement, not accuracy.
- **Entry 16, end-to-end:** its image-level recall and false alarm are reported beside the background's figure and gate nothing. Section 4's paired comparisons, multi-frame against single-frame and the quality gate on against off, are differences of image-level error on VisA: report them beside the background's figure, and claim only the difference. For cashew and PCB1 the scorecard says that only the heatmap's peak looks at the defect. A part-level count, and the same-photograph comparison, inherit the boxes and VisA's masks. A PCB1 box leaves the pins out in about half the pictures, so a defect on a pin belongs to no part (18 pictures are flagged `defect-off-part`); touching capsules share one box in 562 pictures, and 5 defective capsule boxes in calibration and 6 in test also hold a good capsule; candle anomalous 048 has a second spot its mask leaves out, and candle normal 0391 a drip. Say so beside any part-level figure.
- **Entries 20 and 27, site and README:** say in one plain sentence that on VisA the background alone tells many defective photographs from good ones, and which figures do not rest on it.

## Commands

- `npm run dataset`: fetch if needed, compare every picture, mask and defect name with the committed manifest, then write `data/manifest.json`; about seven minutes of processor time, which took 54 minutes of wall time on this machine's busiest hour and three on a GitHub runner. The file is the same on ARM and x86, SHA-256 `652798f4874de825cd5d075f23c6767dfcf14b7195f865e9b8a1b17e424226bc`.
- `npm run dataset -- background`: the probe's figures for each set of numbers, each subset and each category, from the manifest alone, into `data/background.json`.
- `npm run dataset -- review`: draw the 100 overlays and the pair sheets into `data/extracted/review/`.
- `npm run dataset -- pack`: write `data/pack/` and `tools/allowed_media.json`.
- `npm run dataset -- detail` and `npm run dataset -- background-all`: the fine-detail pairs into `data/extracted/detail.json`, and the probe on all twelve categories from the streamed archive into `data/background-all12.json`. Both ran once, on a GitHub runner.
- The backbone, the fine-detail measure, the twelve categories and the x86 manifest: `.github/workflows/dataset.yml`, by `workflow_dispatch`, tasks `lock`, `duplicates`, `detail`, `all12` and `manifest`. The `manifest` task fails when the manifest, the probe's figures, the pack or the allow list it makes differ from the committed ones.
