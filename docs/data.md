# The dataset

Entry 2 of the plan (`docs/plan.md`, section 7) built the dataset every later number is counted on: which pictures fit the verifier, which calibrate it, which judge it, where each part is and where its defect is. Nothing here is a result; no model has scored these pictures.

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
- Members of the four categories are unpacked into `data/extracted/visa.partial/`; everything else is skipped while reading. Refused: a member with a path outside the archive (absolute, with `..`, or with a backslash); a link or a device inside the four categories; a member larger than 64 MiB; a member whose bytes run short of its header, a size that lies; a tar that ends early.
- Only when the stream has ended with the pinned size and SHA-256 is the staging folder renamed to `data/extracted/visa/`, with `ARCHIVE.json` recording what it came from. A refused fetch deletes the staging folder and leaves the last good copy as it was. A build checks `ARCHIVE.json` against the pin before it reads a picture.
- Peak disk is 0.75 GB, the four categories, never the 1.93 GB archive beside them.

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

Decided by the seed `kickout-lane-split-1` before anybody looked at a score. Within each category, the groups of pictures are ordered by the SHA-256 of the seed and the group's first name, then placed first-fit:

| Split       | Per category                                      |
| ----------- | ------------------------------------------------- |
| test        | 50 normal and 50 anomalous                        |
| calibration | 50 normal and 50 anomalous                        |
| fit         | every other normal picture: 900, 502, 400 and 904 |

A group is one picture, or the pictures that must stay together: the same bytes under two names, always, and the pairs a reviewer judged to be one scene (below). An anomalous picture never reaches the fit. No two pictures in the archive share their bytes, so the four groups are the reviewed pairs: candle anomalous 015 and 016 and candle normal 0129 and 0130 sit in calibration, candle normal 0469 and 0470 and PCB1 normal 0187 and 0188 in the fit. `data/manifest.json` records each picture's split and group, and VisA's own split (`official`) beside them, so that single-frame scores can also be given on VisA's split, for comparison with papers (plan section 4).

| VisA's split, then ours |   fit | calibration | test |
| ----------------------- | ----: | ----------: | ---: |
| VisA train (all normal) | 2,428 |         187 |  181 |
| VisA test               |   278 |         213 |  219 |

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

The four "same" pairs move into one split each; that is the whole of the moving. A dHash flag of candles or PCB1 that was not sampled stays where the seed put it: in the sample none of 40 was a repeat, and the cosine, which separates repeats here, flags none of them. The verdicts, each with its line, are in `data/duplicates.json`.

The backbone ran on a GitHub runner (`.github/workflows/dataset.yml`, task `duplicates`), because PyTorch is never installed on the build machine. Its pairs and the verdicts are committed in `data/duplicates.json`, so `npm run dataset` rebuilds the manifest with no backbone. Two runs on two runners gave counts at the raw 0.97 limit that differ by 0.2 % (281,328 against 280,675 candle pairs), as CPU kernels differ between runners; the committed file is the one the manifest reads.

## The overlay check

100 overlays, 12 anomalous and 13 normal per category, drawn by the seed `kickout-lane-overlays-1`, were looked at one by one by an AI model, the agent that built this entry, not by a person; `docs/qa/entry-02-overlays.md` has one line each.

- No person, hand, face or logo in any of them; no picture is dropped. Every PCB1 picture carries the board's own printing ("HC-SR04", the pin names, "T" and "R"), which names a part type, not a person or a company.
- Every defect region lay on its mask's mark.
- 16 overlays carry a wrong part box. **PCB1: the box leaves the pins out, wholly or halfway, in 12 of 25**, because the pins are thin and grey and a black plastic header parts them from the board; a defect on a pin is then flagged `defect-off-part`. Capsules: one box on bare cloth in a corner, and two dark or pale capsules with no box. Cashew: one box short of the lower edge; in 14 of 25 the box stops a few pixels short of the shadowed right rim.
- Touching capsules share a box in 17 of 25 capsule overlays, each flagged.

## The test pack

`data/pack/` holds the 400 test pictures (50 normal and 50 anomalous per category) and the 200 masks of the anomalous ones: 600 files, 49.5 MB in all (49,508,643 bytes), with `pack.json` and the notice beside them. That size buys a pack that the pull-request evaluation and the site can use with no fetch of the archive: every test picture, large enough that a capsule's box keeps a median 92 pixels on its short side. The plan's usable part is at least 64 pixels wide; 9 of the 1,718 single-capsule boxes in the pack are narrower, at 58 pixels or more. The nightly job of entry 7 and the fit of entry 13 fetch the archive, as planned.

- The step, `npm run dataset -- pack`: crop to the box round all the parts, widened by 6 % of its longer side and clipped to the picture; shrink with `INTER_LINEAR_EXACT` so that the longer side is at most 1,024 pixels; store as JPEG at quality 85. Masks are cropped the same way, set to 0 and 255, shrunk with `INTER_NEAREST_EXACT` and stored as PNG.
- `data/pack/pack.json` lists every file with its SHA-256, the source picture's SHA-256, the crop, the size and the boxes moved into the pack's pixels.
- `data/pack/NOTICE.md` is the notice CC BY 4.0 section 3(a) asks for: the creators, the copyright notice, a link to the material, the licence and its disclaimer, and "resized and cropped by this project" with the step.
- Every file is on the allow list `tools/allowed_media.json` by path and SHA-256, with the source `VisA` and the licence `CC-BY-4.0`. The media gate refuses any other picture.
- The pack, `pack.json` and the allow list were made twice, here (ARM) and on a GitHub runner (x86), and came out byte for byte the same.

## What it cannot show

- Whether one physical item was photographed for two pictures beyond the pairs the review saw: for candles and PCB1 the dHash flags were sampled, and mass-produced boards look the same in every picture.
- Whether each anomalous picture's defect is visible to a camera: the masks say where VisA's annotators put it, and 48 of the 100 overlays set a mask against its picture.
- Anything about a real camera, a moving part or another light: these are still photographs on one stand, and the sentence of plan section 1 applies to every number counted on them.
- The pixel size before VisA scaled the files down.

## What later entries must know

- **Entry 3, design:** show the pack's pictures, with the notice. PCB1 carries printed text ("HC-SR04", "Vcc Trig Echo Gnd", "T", "R"); the overlay log says what else was seen.
- **Entry 6, sequences:** read parts from `pack.json` or the manifest. Touching capsules are one box, flagged; cut parts are flagged. A PCB1 box often leaves the pins out: a crop of the board must reach past the box on the side the pins stand. Draw test sequences from test pictures only.
- **Entry 7, harness:** the unit is the source image (plan section 4); draw the pull-request subset from `data/pack/` by a seed of its own; report locator figures as sanity checks only.
- **Entry 13, fit:** fit on `split == "fit"` only and calibrate on `calibration`; VisA's split is `official`. Duplicate groups already sit inside one split. For PCB1, 35 of the 100 anomalous pictures have bent or missing pins: a crop to the part box alone would cut many of them out, so crop with the defect boxes, or with a margin that holds the pins.
- **Entry 15, locator:** its method is the boxes' method, so a figure against these boxes is agreement, not accuracy.

## Commands

- `npm run dataset`: fetch if needed, then write `data/manifest.json`; about seven minutes of processor time, which took 54 minutes of wall time on this machine's busiest hour and three on a GitHub runner. The file is the same on ARM and x86, SHA-256 `e721b9fd1ba8c9672dc8a6971475578914bb0fcc38285c3a1ec4c78b472cb962`.
- `npm run dataset -- review`: draw the 100 overlays and the pair sheets into `data/extracted/review/`.
- `npm run dataset -- pack`: write `data/pack/` and `tools/allowed_media.json`.
- The backbone and the x86 manifest: `.github/workflows/dataset.yml`, by `workflow_dispatch`, tasks `lock`, `duplicates` and `manifest`.
