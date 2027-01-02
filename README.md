# Kickout Lane

Kickout Lane will be a visual inspection line that runs entirely in the visitor's browser. Parts travel past a camera or a recorded video; each one is tracked, looked at over several frames, and then passed, failed or held with a reason, such as "too dark" or "blurred". A scorecard will show every error rate beside its coverage, so a system that holds everything cannot look good. Camera frames will never leave the visitor's device, and there is no server code.

## Status

The scoreboard is built, and the inspector is not whole: it has no locator and no page yet. So far: the dataset, four categories of the public VisA photographs with part and defect boxes; the design; a spike that timed a locator and a backbone in a browser; the moving pictures, 20,000 sequences in which those photographs slide past and are spoiled in eight ways at three levels; and the evaluation, with its gates frozen before there is anything to evaluate. The kit that will read the first five phone clips is ready too, with what they decide [written down](docs/spikes/g0-rule.md) before one was filmed. The tracker and the choice of who gets a closer look are built and [measured](docs/tracker.md) on boxes taken from the truth, and so is the rule by which several looks at a part become a verdict or a reason for none, [measured](docs/evidence.md) with made scorers. The verifier, which says of a crop how likely it shows a defect and where, is [fitted and measured](docs/verifier.md) on boxes taken from the truth, and test was read once. The part of it that reads light and colour is [written again in TypeScript](docs/verifier-typescript.md), bit for bit as it was measured.

**What the verifier may claim is little.** Only for candles may it say that it points at the defect: there its point lay on the defect and the part was failed in 26 of 50 pictures of test (0.52, 95% interval from 0.39; the bar is 0.30). Of the others cashews missed that gate with 21 of 50, boards with 11 and capsules with 3. In no category may the line say PASS, for it passes too many defective parts: on clean belts at 30 frames a second 16 of the 51 defective candles that got a verdict, 17 of 41 cashews, 16 of 23 capsules and 4 of 18 boards, and in moderately dim light 21 of 24 candles, 20 of 22 cashews and all 33 boards, of 48 to 52 defective parts each. It fails good parts too: on clean belts at 30 frames a second 26 of the 343 good candles that got a verdict, 38 of 882 capsules, 6 of 46 cashews and 4 of 21 boards.

**A phone is slower, and inspects neither capsules nor boards.** It is reckoned at 173 ms a frame. On clean belts 1,817 of 1,855 capsules and 84 of 100 boards then get no verdict, and of the others 134 of 400 candles and 16 of 100 cashews.

For candles, cashews and boards a map of light and colour runs. Over clean, mild and moderate belts together no difference was shown between it and a small neural network in how many defects they point at; on clean belts alone the network points at more candles, 38 against 31 (+0.14 [+0.02, +0.28]), and by the rule, written before, that does not decide. For capsules the network runs, and whatever the verdict its point lies on the defect in 4 of 50. These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

<!-- results: made by node evals/src/run.ts page -->

**No whole inspector is scored yet.** What the verifier by itself reached behind boxes from the truth stands above and not in this table. The bar an inspector will have to clear was set before one existed, from what simple readers of light, size and place had got until then: at most 0.849 within a photograph (44 capsule pictures) and 0.30 at the defect (50 pictures), on still photographs and with no picture held back. The table has the best of the simple readers that this repository keeps and that were made to fail, on the moving ones.

A gate that is met shows that the defective part was ranked above its neighbours, or that the defect was pointed at and its part failed. It does not show that this took more than light and colour. The review found a pointer that learned only what good parts look like, in lightness and colour. It pointed at the defect in 0.50 of the candle and 0.46 of the cashew pictures, 50 of each and a verdict on every one, and met the peak's gate in both. Whether more than that is needed was read on test, off a network's difference to such a pointer on the same pictures and never off a gate, and it may be said of no category.

| On clean test sequences                               | Best of the readers made to fail | Lower end of its interval | That end must lie above | Pictures |
| ----------------------------------------------------- | -------------------------------: | ------------------------: | ----------------------: | -------: |
| defective over good parts of one photograph, candle   |                             0.71 |                      0.60 |                    0.85 |       50 |
| defective over good parts of one photograph, capsules |                             0.81 |                      0.74 |                    0.85 |       44 |
| points at the defect and fails that part, candle      |                             0.10 |                      0.04 |                    0.30 |       50 |
| points at the defect and fails that part, capsules    |                             0.20 |                      0.11 |                    0.30 |       50 |
| points at the defect and fails that part, cashew      |                             0.22 |                      0.13 |                    0.30 |       50 |
| points at the defect and fails that part, pcb1        |                             0.22 |                      0.13 |                    0.30 |       50 |

Each gave a verdict on every picture. These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

<!-- end of results -->

On VisA the background alone tells many defective photographs from good ones, so no figure of a whole picture is used as proof here. [docs/evals/harness.md](docs/evals/harness.md) says what is, who was made to fail it, and what this scorecard will never be able to say. The build plan is [docs/plan.md](docs/plan.md), whose section 7 lists the entries in order.

## Run the checks

Needs Node 26 with npm, and uv 0.13.13 or a later 0.13 release. From the repository root:

```sh
npm ci
uv sync --locked
npm run lint
npm run typecheck
npm test
npm run evals
npm run build
npm run dataset
```

`npm run evals` makes 288 of the moving sequences and takes five to seven minutes on a GitHub runner. `npm run dataset` fetches the 1.93 GB archive once, keeps 0.75 GB of it under `data/extracted/` (ignored by git), and rewrites `data/manifest.json` byte for byte.

[AGENTS.md](AGENTS.md) describes the layout, the commands and the rules every change follows. [docs/README.md](docs/README.md) indexes the documents.

## Licence

The code is MIT; see [LICENSE](LICENSE). The pictures and masks in `data/pack/` are adapted from the VisA dataset and stay under CC BY 4.0; see [data/pack/NOTICE.md](data/pack/NOTICE.md). `data/light-pointer.json` and the four files `data/network-*.json` are statistics of VisA's photographs (CC BY 4.0) too, and the four were made through the weights of timm's `mobilenetv3_small_100.lamb_in1k` (Apache-2.0).
