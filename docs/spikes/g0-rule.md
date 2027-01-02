# G0: what five phone clips will decide

Plan entry 5. Kane films five clips once. Two agents who read the sheet cold reckoned 15 to 20 minutes from the first clip to the last with the checks, and 30 to 40 for the preparation; the plan had said ten. Three decisions hang on the clips. This page says, before the first clip exists, which figure from which clip answers each, where the limit lies and what happens in between. It was first pushed before the intake script had read any video, its own sample included; what moved since stands under [Changes](#changes-since-the-first-push).

Entry 8 runs the kit on the clips and writes the answers into `docs/spikes/g0.md`. It may not move a limit here after it has seen them.

**What five clips can carry.** One phone, one desk, one afternoon. They steer the build and nothing else; no number of theirs is published (plan section 1). There is no interval on any figure below, because six cashews on one desk are one sample.

## The five clips, and what each is for

The phone is always at one height: where the dark field of the printed card just fills the picture, about 22 cm (the reckoning is below).

| Shot | What is in it                                                                                                                                                                            | It feeds                                                                               |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1    | six pale, peeled cashews on the bare desk, three whole in the far row, three broken or burnt in the near row, not touching, normal light, phone held steady, 15 s                        | decision 1 (the desk), decision 2 (cashews), decision 3: how shaken, and its reference |
| 2    | the same in dim light, 15 s                                                                                                                                                              | decision 3: how dark, how noisy                                                        |
| 3    | the same in normal light, the phone moving over them as one shows something in a video call, 15 s                                                                                        | decision 3: how blurred                                                                |
| 4    | the printed card, steady, its dark field filling the picture, 10 s                                                                                                                       | decision 2 (the card)                                                                  |
| 5    | **changed:** a white sheet of paper filling the picture, empty while one counts slowly to 8; then a hand lays three cashews on it (whole, broken, burnt) and goes; 8 s more, 25 s in all | decision 1 (a prepared ground, and nothing there at all), decision 2                   |

**Why shot 5 changed.** On the plan's list the desk was empty for 5 s and then a hand placed one cashew. That fed no decision that shot 1 did not feed. What was missing is the answer between "the locator works on a desk" and "it needs a learned model": that it works once a sheet of paper lies underneath. That costs one line of text on the page instead of three hours of a GPU. The new shot keeps the empty seconds and the hand, on the paper. Still five clips; about 80 seconds of filming. The kit reads the paper as empty from second 1 to 4 only, so a quick count costs nothing.

**Why the cashews lie in rows with the hollow side away from the phone.** The rows say which are whole, so nobody has to judge it afterwards. The hollow side: every cashew that lies alone in the 66 pictures of the pack that were looked at lies that way, and the verifier will know no other.

## How the kit measures

- **The working picture.** Every frame is turned upright and shrunk by area to 1,280 px on its longer side, the size of our own frames. At most 30 frames a second are read, by the time stamped on each.
- **The frames that are looked at.** The span of a shot is cut into twelve equal parts and the frame in the middle of each is taken. The span is the clip without its first and last second. Shot 5 has two: seconds 1 to 4 (empty) and the last five without the last one (laid).
- **The locator** is entry 2's (`find_parts` in `jobs/src/kickout_lane_jobs/dataset/boxes.py`): brighter or more coloured than the median of the picture's edge, Otsu's threshold, opening, closing, filled holes. The smallest part it may report is 0.2 % of the picture, which is an oval 64 px wide and 37 px high. A box that touches the picture's edge is left out, because a cut part is never judged.
- **A place** is a box that comes back: boxes of two of the twelve frames are one place when, once the movement of the phone between them is taken off, their middles lie within 0.8 of the larger one's longer side and neither is more than three times as large as the other. Cashews three fingers apart lie twice as far from each other. Nobody holds a phone as still as a stand does. The kit numbers the places and draws them.
- **What four readers add.** None of them knows this page or what hangs on their words, and each works alone.
  - **Two get the overlays** of shots 1, 4 and 5 (laid), and for each numbered place they give one word: `whole` for a cashew of the upper row, `defective` for one of the lower row (on the paper the left one is whole, the two others are defective), or `nothing` when the box holds no cashew, more than one, a piece of one, or one in a box more than twice as large as the cashew needs (the agreement of 0.5 that the evaluation asks of a box). They also name the frames in which the box is not that cashew's. **Where the two words differ, the place is "nothing"; a frame that either of them names is taken off.**
  - **Two others get the crops** of the places in a shuffled order, without the overlays, and say `whole`, `defective` or `nothing`.

| Figure     | What it is                                                                                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **kept**   | cashews with a place of their own in at least 9 of the 12 frames, the frames taken off not counted. Verdicts need three or four whole views, so a part found three times in four has them within half a second |
| **ghosts** | places called "nothing" in at least 3 of the 12 frames: long enough to get the three views of a FAIL. On the paper, places in the empty seconds count too, unless a floor would remove them (below)            |
| **width**  | the median over the kept places of each one's median width in its counted frames, in px. Below 64 a part is not usable (plan section 2)                                                                        |
| **told**   | how many of the cashews' crops the worse of the two readers names rightly                                                                                                                                      |
| **dim**    | shot 2's median brightness over shot 1's, on the quality gate's 160 × 120 grey picture                                                                                                                         |
| **blur**   | shot 3's median Laplacian variance over shot 1's, on the same small picture, each divided by its brightness squared                                                                                            |
| **noise**  | shot 2's grain: the spread of the fine detail in the quietest tenth of the blocks of 16 × 16 px, at 1,280 px                                                                                                   |
| **shake**  | shot 1's movement less its own average over a second, root mean square per axis, in px at 1,280; the phone is held still there                                                                                 |

**Why the shake is read in shot 1 alone.** The phone is held still there. Shot 3 asks for a slow sweep, and the sweep itself reads as shake: with no tremble at all, 240 px each way gives 5.9 px at six seconds there and back, and 31.2, worse than our severe, at two and a half. Shot 2 is held still too, but by the same hand, so it adds little. It is also the shot in which a real phone smooths and brightens the most, where nobody has shown that the measure holds, and a false step there would give the expensive answer. On made pictures it does hold: on two desks held still at 1 down to 0.05 of the light, with fresh grain in every frame, no step was read over 3 px where 1 px was true. The measure did not change, so our levels stand.

**The floor.** The locator sets its threshold anew for every picture, so on an empty sheet it cuts the grain in two and draws boxes round it. The kit's first run on its own sample showed that: a threshold of 0 and up to eleven boxes on the empty sheet, against 61 and three boxes with three cashews on it. (That sample's grain moved by the same step in every frame; read again with fresh grain on 30 December it is 0 and up to ten boxes, against 61.) As this page first stood, two such boxes would have made the best sheet a "no", and beside a desk that fails moved the GPU slot forward, for a fault that one line mends: a least contrast under which there is no part. So a ghost of the empty seconds counts only when no such floor exists, that is when twice the **median** threshold of the twelve empty frames is more than the lowest one with the cashews on it. It was the highest of the twelve until the review of this entry put a hand into the last empty frame: one threshold of 35 among eleven of 0 turned a good sheet into a "no". A sheet that really is not empty has a high threshold in most of its frames and stays a "no".

## Decision 1: does the classical locator survive a real desk?

A ground is judged on shot 1 (the desk, six cashews) and on shot 5 (the paper, three).

- **Yes:** every cashew is kept, there is no ghost, and the width is at least 64 px.
- **No:** half of the cashews or fewer are kept, or there are half as many ghosts as cashews or more.
- **Not shown:** anything between.

| Desk           | Paper             | Answer                            | What it changes                                                                                                 |
| -------------- | ----------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| yes            | any that was read | **the classical locator stays**   | nothing; entry 15 builds it                                                                                     |
| not yes        | yes               | **it stays, on a sheet of paper** | entry 19 asks the visitor to lay a sheet of plain paper underneath, by an amendment; entry 26 stays where it is |
| no             | no                | **entry 26 moves forward**        | the GPU slot comes before entry 19, by an amendment                                                             |
| any other pair |                   | **not shown**                     | nothing moves. Entry 15 gets the failures by name, and entry 25's 20 clips decide                               |

**A refused shot answers nothing.** This decision needs shots 1 and 5, both read; without one of them it is "not shown", whatever the other says.

Why so strict a yes: a missed cashew is not a matter of luck here. On a steady picture the locator misses the same one every time, and if that is the burnt one, the one part that should be kicked out goes by without a word.

## Decision 2: does live mode aim at cashews or at the card?

No model exists yet, so nothing here can say whether a verdict will be right. What can be said is whether the subject is found, is large enough, and shows its defect to an eye through a phone. If a reader cannot see it in the crop, no verifier will.

(Note of 2 January 2027, which changes nothing in the rule: a verifier exists now, entry 13's. Test left it no claim that it points at the defect of a cashew ([verifier.md](../verifier.md)). So "cashews" here still means that the subject is found, large enough and shows its defects to an eye, and not that a verdict on it will be right.)

- **The defects show:** at least five of six crops named rightly (all three on the paper). A guesser gets that far in 7 of 64 tries, two guessers in about 1 of 80.
- **They do not:** half or fewer.
- **A subject is usable** when it is found (decision 1's yes) and its defects show. It is not when either says no. Anything else is not shown.
- The cashews count by the better of their two grounds, the card by shot 4. Shots 1, 4 and 5 must all have been read; without one of them the answer is "not shown".

| Cashews        | Card              | Answer                      | What it changes                                                                                                 |
| -------------- | ----------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| yes            | any that was read | **cashews**                 | nothing; the card stays the second subject                                                                      |
| no             | yes               | **the card**                | the risk table's row, entry 19's words and entry 25's clips change to the card, by an amendment, until entry 26 |
| no             | no                | **neither, until entry 26** | entry 19 is built and tested with a file as the camera, and is not opened to visitors before entry 26           |
| any other pair |                   | **not shown**               | nothing moves: cashews first, the card beside them, and entry 25 decides                                        |

## Decision 3: do our noise ranges fit a phone's?

Our levels, read with the kit's own measures on our own frames of two cashew photographs (`cashew/normal/016` and `cashew/anomaly/026`; five frames a level, 75 for the shake on the first):

| Kind      | Anchor in `ANCHORS`, mild / moderate / severe | What the kit reads there      | Limits used: mild, severe |
| --------- | --------------------------------------------- | ----------------------------- | ------------------------- |
| **dim**   | light 0.35 / 0.12 / 0.04                      | 0.50 / 0.24 / 0.11            | 0.50, 0.11                |
| **blur**  | motion 0.3 / 0.6 / 1 of the frame's interval  | 0.74 / 0.48 / 0.29            | 0.74, 0.09                |
|           | defocus 2 / 4 / 8 px                          | 0.71 / 0.38 / 0.11            |                           |
| **noise** | 10 / 18 / 30 at mid grey                      | 5.2 / 8.9 / 13.9 (clean 1.3)  | 5.2, 13.9                 |
| **shake** | 4 / 10 / 24 px                                | 5.2 / 12.3 / 29.0 (clean 1.0) | 5.2, 29.0                 |

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

A clip cannot say whether it was the lens or the hand that blurred it, so blur has one row: its mild is the milder of the two, its severe the lower.

Each kind is placed: **short of our mild**, **within our levels** or **worse than our severe**. Then:

- **Too narrow:** one kind or more is worse than our severe. Entry 8 finds that kind's new severe anchor on the same two stills, `cashew/normal/016` and `cashew/anomaly/026`: it goes up by steps and takes the mildest anchor at which the kit reads a value as bad as the phone's. For blur that is the defocus, since the motion already stands at the end of its scale. The anchor moves by an amendment, and the sequences and results of that kind are made again. No pipeline result exists yet, so no result is chosen by it.
- **They fit:** none is worse, and at least two of the four lie within our levels. Nothing changes.
- **Not shown:** none is worse and fewer than two reach our mild. The bad clips were not bad, or our mild is harsher than this phone. Nothing changes: a test that is harder than the phone is safe, and making it easier would cost every hash and prove less. The scorecard may then not say that its noise is a phone's.

This decision needs shots 1, 2 and 3, all read; without one of them it is "not shown". Beside the answer stands whether shot 2 came out dim at all: a phone that lifts the exposure in a dim room gives a "dim" short of our mild, its codec smooths the grain away, and shot 2 has then said nothing.

**What this leaves out.** JPEG, glare and dropped frames: a phone's film is not JPEG, a desk lamp's glare depends on where it stands, and a recording drops no frames as a browser does.

## What each rule says of an ideal, a middling and a hopeless desk

By arithmetic on made figures (`jobs/tests/test_probe_rule.py`); the log of the entry adds what the kit makes of pictures and of strangers' clips.

| Desk                                                                                | Decision 1                    | Decision 2              |
| ----------------------------------------------------------------------------------- | ----------------------------- | ----------------------- |
| ideal: six of six and three of three, no ghost, every defect seen                   | the classical locator stays   | cashews                 |
| four of six on the desk with a ghost, three of three on paper                       | it stays, on a sheet of paper | cashews                 |
| three of six on the desk, one of three on paper, the card whole                     | entry 26 moves forward        | the card                |
| middling: four of six with a ghost, two of three on paper, four of six defects seen | not shown                     | not shown               |
| hopeless: one of six with five ghosts, none on paper, the card half lost            | entry 26 moves forward        | neither, until entry 26 |

| Phone                                                 | Decision 3 |
| ----------------------------------------------------- | ---------- |
| a steady hand and a lamp left on: 0.9, 0.95, 1.0, 1.5 | not shown  |
| a usual phone in a dim room: 0.4, 0.5, 2.0, 8         | they fit   |
| filmed while walking: 0.3, 0.2, 6, 45                 | too narrow |

## How large a part is in the picture

A phone's main camera is about as wide as a 26 mm lens on film, so its picture is about 1.33 times as long as the distance; the camera app's stabiliser cuts about a twentieth of that away, which leaves 1.27. At a distance d the longer side of 1,280 px shows 1.27 d.

| Subject                      | At 22 cm | At 40 cm | At arm's length, 60 cm |
| ---------------------------- | -------: | -------: | ---------------------: |
| a cashew, 2.5 cm             |   115 px |    63 px |                  42 px |
| a cashew on the card, 4.7 cm |   215 px |   118 px |                  79 px |

So at arm's length a cashew on the card is still wide enough and a real one is not: a visitor has to come within 40 cm of it. Wide enough is not found, though. Once the white edge of the page is in the picture, the locator takes the whole card for one part (tried on pictures of the card laid on two made desks at 30, 40 and 60 cm: no cashew found in any of the six). So the dark field has to fill the picture, and shot 4 is filmed that way. In our own sequences a cashew is about 330 px wide, three times as wide as on this desk.

## Running the kit

The clips and the page stay in folders outside every git repository; the kit refuses any other. Name the files `1` to `5` after their shots, whatever their suffix.

```bash
export PYTHONPATH=jobs/src
uv run --locked python -m kickout_lane_jobs.probe intake <folder of clips> --out <new folder> --only-pictures
uv run --locked python -m kickout_lane_jobs.probe intake <folder of clips> --out <another new folder>
uv run --locked python -m kickout_lane_jobs.probe decide <that other folder> <reading.json>
```

1. **The pictures without the figures.** `--only-pictures` writes the twelve frames of each span as they are, no box and no number, and prints what it refuses, in both languages.
2. **Is a shot filmed again?** Only when the kit refuses it, or for a fault on this list, which somebody looks for on those pictures before any figure is read:
   - something other than the cashews, the desk, the paper or the card is in the picture, a hand in the empty seconds of shot 5 among them;
   - a cashew touches the picture's edge (but for shot 3, whose sweep asks for it) or another cashew;
   - the number of cashews or their order is wrong, or the picture is upside down;
   - the card's dark field does not fill the picture: white shows on all four sides at once;
   - the pictures of shot 1, 4 or 5 are blurred; shot 2 is left out, because a phone always smooths a dim picture;
   - in a shot held still, the rows stand turned by more than about 10 degrees from one picture to the next, or have jumped by more than a cashew's width. The kit takes a shift of the phone off and not a turn, and a turn breaks a cashew's place in two.

   **A shot with a fault from this list is filmed again. If it cannot be, it counts as refused:** its clip is taken out of the folder, and the decisions that need it are "not shown". **The last take counts,** and entry 8 says how many there were of each shot. After step 3 nothing is filmed again.

3. **`intake` without the flag** writes `page.html`, `figures.json`, the twelve overlays of each span and, in `crops/`, the crops. The readers get the overlays or the crops, never the page.
4. **`reading.json`** holds what the four readers said. Under `overlays`, two of them: for each shot and each numbered place a list of one word and the numbers of the overlays, 1 to 12, that are taken off. Under `crops`, the two others. **Its SHA-256 is posted in entry 8's pull request before `decide` runs;** `decide` prints it first. **The first four readers count, and so does the first hash that is posted.** A reader is asked again only about the line at which `decide` stopped; then the hash of the mended file is posted beside the first, and the two files differ in that line alone.
5. **`decide`** prints the three answers by `rule.py`. It stops, and names the place or the crop, unless every place seen in three frames or more has one of the three words from both readers and each reader of the crops has named every crop.

```json
{
  "overlays": [
    {
      "shot 1": { "1": ["whole"], "2": ["defective", 3, 7], "3": ["nothing"] }
    },
    { "shot 1": { "1": ["whole"], "2": ["defective"], "3": ["nothing"] } }
  ],
  "crops": [
    { "0a1b2c3d": "whole", "4e5f6a7b": "defective" },
    { "0a1b2c3d": "whole", "4e5f6a7b": "whole" }
  ]
}
```

**What the readers are told, and no more.** Each gets one of these texts and the folder of pictures it speaks of.

> The overlays. Each picture shows numbered boxes. In the pictures of shot 1 and shot 4 there are two rows of three cashews, in those of shot 5 one row of three. For every number, shot by shot, say one word: "whole" if its box holds one cashew of the upper row (in shot 5: the left one); "defective" if it holds one of the lower row (in shot 5: the middle or the right one); "nothing" if it holds no cashew, more than one, only a piece of one, or one cashew in a box more than twice as large as that cashew needs. Then name the pictures, by their numbers 1 to 12, in which the box with that number is not on that cashew or holds only a piece of it.

> The crops. Each picture is cut out of a larger one. Say "whole" if it shows one cashew that looks good, "defective" if it shows one cashew that is damaged in any way, and "nothing" if it does not show one cashew.

No command prints a file's name, because a phone writes the date into it, and none reads the place, the phone or the date from the file, nor the sound.

**What it refuses, in English for the log and in Vietnamese for Kane:** a file that does not open; one with no picture; one that ends more than half a second before the length it states; HDR (HLG, PQ, Dolby Vision, or ten bits a colour); a mirrored picture; a longer side under 1,280 px; more than 65 or fewer than 20 pictures a second; times that do not rise; a clip too short for its shot. It never shows a refused clip's figures.

**What passes that should not,** three small holes: a file that states no length and is cut off is read as if it were whole; ten bits in AV1 or VP9, and ProRes, are not seen as such; and a folder inside a bare repository is taken for one outside every repository.

**What it reads:** MP4 and MOV with a turn written in the file; 24 to 60 pictures a second and a rate that wavers, by the time stamped on each picture; 1080p and 4K; H.264 and HEVC as far as OpenCV's build decodes them. For a file of another kind (WebM, MKV) the turn and HDR cannot be checked: named after a shot it is refused, under any other name it is read and the page says "not checked".

## What later entries must know

- **Entry 8.**
  - Film first, limits never: this page's numbers stand in `rule.py`, a test holds the two equal, and the plan's amendment names the hashes of the eight files that make up the rule. A test is red when one of them changes and the amendment does not.
  - The order of the steps above is part of the rule: pictures, faults, last take, figures, readers, hash, answers.
  - One cashew with two numbers has a broken place. It counts as it stands, and the two are not added up; what breaks one, a turn of the phone, is on the list of faults and is seen before any figure. A hand that moves through the picture is taken for the phone's movement. A phone that smooths white paper may leave the measure nothing to hold on to: on the made sheet it is right at 1, 0.7 and 0.42 of the light and lost at 0.2, which no shot asks for.
  - The sheet for Kane, [g0-shots.vi.md](g0-shots.vi.md), asks to keep the cashews until the clips are read, so do steps 1 and 2 at once. What Kane throws away by the sheet's own checks, before sending, is no take.
- **Entry 10, the quality gate.** On the 160 × 120 picture of the plan (`cashew/normal/016`, five frames a level):
  - The Laplacian variance falls with the light as well as with blur: 519 on a clean frame, 140 under mild dim light, 35 and 10 below it. Divide it by the brightness squared and the light is nearly gone.
  - It does not see noise: 519 clean, 530, 549 and 583 at the three levels. The frame difference hardly does either (6.4 clean, 6.8 to 7.7). A gate that is to hold noisy frames back needs a measure at full size, such as `noise_of`.
  - A phone lifts the exposure in a dim room, so a dim desk may arrive bright and noisy, not dark.
- **Entry 15, the locator.** **Until Kane's clips are read, `boxes.py` stays as it is:** decision 1 judges the locator in that file, and its hash is part of the rule. A change of the locator goes into another file or waits. A camera does not know a photograph's share, so the smallest part here is a share of the frame, 0.002. Boxes on the picture's edge are left out. Wood grain of a cashew's own colour runs into the cashews and gives long thin boxes of its own; a page with a white edge is one part. **It has no least contrast, and a yes on paper rests on one:** on an empty sheet it draws boxes round the grain, so entry 15 has to build the floor of this page and take its height from shot 5. No shot shows an empty desk any more, so what the locator draws on one is not known.
- **Entry 19, live mode.** Ask the visitor to come within 40 cm of a real cashew, to let the card's dark field fill the picture, and to lay a cashew with its hollow side away, as on the card. A card printed in grey is found as well as one in colour, but the verifier will have learned colour. An iPhone changes its lens when it comes close.
- **Entry 25, the forty clips.** The sheet's settings hold there too, and `intake` reads any number of clips in a folder.

## What this rule cannot say

- **Whether a verdict will be right,** on cashews or on the card. That is entry 25's.
- **What another desk does.** A plain light desk and a dark wooden one are different questions, and Kane has one. A yes is a yes for that desk.
- **What the browser's camera does.** The clips come from the phone's camera app, which steadies, brightens and cleans the picture. A browser gets less of that, so its picture may be worse than every figure here.

## Changes since the first push

No clip of Kane's existed at any of them. "Strangers' clips" are the four in the entry's log, filmed by hand by people outside this project.

| Commit, pushed (UTC)          | What moved in the rule                                                                                                                                                                                                                                                      | A stranger's clip seen before it?                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `a3e2b2e`, 29 December, 21:28 | first push                                                                                                                                                                                                                                                                  | no; the kit had read no video at all                   |
| `59cfb7c`, 22:03              | the floor for the empty sheet                                                                                                                                                                                                                                               | no, only the kit's own sample                          |
| `c112d16`, 22:19              | a box more than twice as large as its cashew is "nothing"                                                                                                                                                                                                                   | no                                                     |
| `07759f1`, 23:03              | the movement of the phone is taken off before boxes of two frames are compared                                                                                                                                                                                              | **yes,** the bottle caps, whose places it was made for |
| `af63392`, 23:40              | boxes are one place by the nearness of their middles, within 0.8 of the longer side, and no longer by an overlap of 0.3                                                                                                                                                     | **yes**                                                |
| `e9bb013`, 30 December        | after the review: the median and not the highest empty threshold; two readers for the words, and "nothing" where they differ; frames taken off; the shake from shot 1 and not from shot 3; when a shot is filmed again; how an anchor is found; what a refused shot answers | yes, by then                                           |
| the closing look, 30 December | which readers and which hash count; that a shot with a fault must be filmed again or counts as refused; two faults more, blur and a turn; the locator, the choice of the frames and the reading of a clip under a hash of their own. No figure and no line of the kit       | yes, by then                                           |

**None moved one of the limits in the tables above.** On the three made desks the floor moved one answer: without it the middling desk is "not shown", with it "stays, on a sheet of paper". Since then decisions 1 and 2 have stayed as they were through every change. Decision 3 moved with the last one: the ideal and the hopeless desk go from "they fit" to "not shown", because the sweep of shot 3 no longer passes for a shaking hand and only the dim light is left within our levels.
