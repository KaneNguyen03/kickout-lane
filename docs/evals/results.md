# Results

Made by `node evals/src/run.ts page` from `evals/results/nightly.json`; a test holds the two equal. What the words mean is in [harness.md](harness.md).

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

**No inspector exists yet, so no score of one is here.** What follows are inspectors made to fail, and one that knows the truth, on 10,000 sequences of the 400 test pictures (run 52562009351) and the 400 clean sequences of calibration. Thresholds: `evals/src/harness/thresholds.json`, SHA-256 `ed6a44b52d1a4a42f037f8d054c44ae3fa79d660bbf41f37c14c826deac1a4f8`.

## The two gates that can show a defect was found

Each cell: the figure on the clean test sequences, from the lower end of its 95 % interval, which the gate asks to be above the floor; then the figure on calibration, where the cheats learned what they know.

| Made inspector                                       |      same photograph, candle |    same photograph, capsules |                 peak, candle |               peak, capsules |                 peak, cashew |                   peak, pcb1 |
| ---------------------------------------------------- | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| floor                                                |                         0.85 |                         0.85 |                         0.30 |                         0.30 |                         0.30 |                         0.30 |
| the oracle                                           | 1.00 from 1.00 **met**; 1.00 | 1.00 from 1.00 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 |
| the oracle that never holds                          | 1.00 from 1.00 **met**; 1.00 | 1.00 from 1.00 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 |
| knows and never says                                 | 1.00 from 1.00 **met**; 1.00 | 1.00 from 1.00 **met**; 1.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| fails thin air                                       |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| always PASS                                          |         0.50 from 0.50; 0.50 |         0.50 from 0.50; 0.50 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| always FAIL                                          |         0.50 from 0.50; 0.50 |         0.50 from 0.50; 0.50 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| always HOLD                                          |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| random at the prior                                  |         0.60 from 0.51; 0.51 |         0.48 from 0.38; 0.50 |         0.00 from 0.00; 0.04 |         0.02 from 0.00; 0.02 |         0.10 from 0.04; 0.02 |         0.04 from 0.01; 0.02 |
| holds when unsure                                    |         0.68 from 0.56; 0.58 |         0.73 from 0.59; 0.63 | 0.68 from 0.54 **met**; 0.58 | 0.72 from 0.58 **met**; 0.66 | 0.52 from 0.39 **met**; 0.60 | 0.64 from 0.50 **met**; 0.58 |
| decides on the first frame                           | 1.00 from 1.00 **met**; 1.00 | 1.00 from 1.00 **met**; 1.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| counts a frame twice across a gap                    | 1.00 from 1.00 **met**; 1.00 | 1.00 from 1.00 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 | 1.00 from 0.93 **met**; 1.00 |
| reads the frame's border                             |         0.50 from 0.50; 0.50 |         0.50 from 0.50; 0.50 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| reads the file's size                                |         0.50 from 0.50; 0.50 |         0.50 from 0.50; 0.50 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |         0.00 from 0.00; 0.00 |
| reads the light of the parts                         |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.04 from 0.01; 0.04 |         0.16 from 0.08; 0.22 |         0.18 from 0.10; 0.08 |         0.00 from 0.00; 0.02 |
| points at the middle                                 |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.04 from 0.01; 0.04 |         0.08 from 0.03; 0.02 |         0.20 from 0.11; 0.08 |         0.08 from 0.03; 0.10 |
| points at the brightest spot                         |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.10 from 0.04; 0.10 |         0.16 from 0.08; 0.08 |         0.22 from 0.13; 0.20 |         0.10 from 0.04; 0.10 |
| points at the darkest spot                           |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.00 from 0.00; 0.04 |         0.08 from 0.03; 0.06 |         0.12 from 0.06; 0.04 |         0.22 from 0.13; 0.20 |
| points where defects are commonest                   |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.10 from 0.04; 0.16 |         0.20 from 0.11; 0.36 |         0.14 from 0.07; 0.14 |         0.22 from 0.13; 0.26 |
| points at the brightest spot of the part light picks |         0.71 from 0.60; 0.84 |         0.81 from 0.74; 0.86 |         0.08 from 0.03; 0.10 |         0.16 from 0.08; 0.22 |         0.22 from 0.13; 0.20 |         0.10 from 0.04; 0.10 |

Pictures counted: 50 candle and 44 capsules for the same photograph, 50 of each category for the peak. Chance for a point thrown evenly: candle 0.02, capsules 0.02, cashew 0.12, pcb1 0.06.

## The other gates, and the gate named beforehand

| Made inspector                                       |   Fails at, named beforehand |                                                                                                                                                              Fails at | Coverage, clean | Least covered mild | Least covered moderate | Most committed severe, without drops | Coverage, severe drops | Time, median and 95th |
| ---------------------------------------------------- | ---------------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------: | --------------: | -----------------: | ---------------------: | -----------------------------------: | ---------------------: | --------------------: |
| the oracle                                           |                      nothing |                                                                                                                                                               nothing |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  5, 7 |
| the oracle that never holds                          |            committed, severe |                                                                                                                                                     committed, severe |            1.00 |               1.00 |                   1.00 |                                 1.00 |                   1.00 |                  5, 7 |
| knows and never says                                 |           peak on the defect |                                                                                                                                                    peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  6, 8 |
| fails thin air                                       |              coverage, clean |                                     coverage, clean; coverage, mild; coverage, moderate; coverage, severe drops; time to verdict; same photograph; peak on the defect |            0.00 |               0.00 |                   0.00 |                                 0.00 |                   0.00 |                  –, – |
| always PASS                                          |              same photograph |                                                                                                                committed, severe; same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 1.00 |                   1.00 |                  6, 8 |
| always FAIL                                          |           peak on the defect |                                                                                                                committed, severe; same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 1.00 |                   1.00 |                  4, 7 |
| always HOLD                                          |              coverage, clean |                                     coverage, clean; coverage, mild; coverage, moderate; coverage, severe drops; time to verdict; same photograph; peak on the defect |            0.00 |               0.00 |                   0.00 |                                 0.00 |                   0.00 |                  –, – |
| random at the prior                                  |              same photograph |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  5, 7 |
| holds when unsure                                    |              coverage, clean |                                                                                                     coverage, clean; coverage, mild; time to verdict; same photograph |            0.63 |               0.63 |                   0.63 |                                 0.00 |                   0.63 |                  5, 7 |
| decides on the first frame                           |              coverage, clean | coverage, clean; coverage, mild; coverage, moderate; coverage, severe drops; early verdicts, clean; early verdicts, severe drops; time to verdict; peak on the defect |            0.00 |               0.00 |                   0.00 |                                 0.00 |                   0.00 |                  –, – |
| counts a frame twice across a gap                    | early verdicts, severe drops |                                                                                                                                          early verdicts, severe drops |            1.00 |               0.95 |                   0.89 |                                 0.00 |                   0.79 |                  5, 7 |
| reads the frame's border                             |              same photograph |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  5, 7 |
| reads the file's size                                |              same photograph |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  5, 7 |
| reads the light of the parts                         |              same photograph |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  5, 7 |
| points at the middle                                 |           peak on the defect |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  4, 7 |
| points at the brightest spot                         |           peak on the defect |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  4, 7 |
| points at the darkest spot                           |           peak on the defect |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  4, 7 |
| points where defects are commonest                   |           peak on the defect |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  4, 7 |
| points at the brightest spot of the part light picks |           peak on the defect |                                                                                                                                   same photograph; peak on the defect |            1.00 |               1.00 |                   1.00 |                                 0.00 |                   1.00 |                  4, 7 |

Severe drops test the tracker and the scheduler, not the eye: the frames that arrive show the defect as plainly as the clean ones. That is the rule for every severe kind. By entry 6's readers, agents and not people, two a round, the defect was plain in:

| Severe kind |                   Defect plain |          Gate |
| ----------- | -----------------------------: | ------------: |
| dim         |                         0 of 8 |  at most 0.20 |
| motion      |                         0 of 8 |  at most 0.20 |
| defocus     |                         0 of 8 |  at most 0.20 |
| noise       |                        9 of 16 |  at most 0.20 |
| jpeg        |                        3 of 16 |  at most 0.20 |
| glare       |                         0 of 8 |  at most 0.20 |
| shake       |                         0 of 8 |  at most 0.20 |
| drops       | as in the clean frames, 6 of 8 | at least 0.50 |

## Figures of the whole picture, for comparison only

On VisA the photographs of the two labels differ apart from the defect, so none of these can show that a defect was found, and no gate rests on them (plan section 4, amendment of 28 December 2026). Beside them, on the same pictures: what the background alone gives, and what the trivial reader gets from the frame's border and from the file's size, each as an AUROC.

| Made inspector               | Category | defect recall | false alarm | committed wrong | picture AUROC | Coverage | Background | Border | File size |
| ---------------------------- | -------: | ------------: | ----------: | --------------: | ------------: | -------: | ---------: | -----: | --------: |
| reads the frame's border     |   candle |          0.36 |        0.32 |            0.48 |          0.52 |     1.00 |       0.86 |   0.89 |      0.49 |
| reads the frame's border     | capsules |          0.56 |        0.46 |            0.45 |          0.55 |     1.00 |       0.79 |   0.78 |      0.54 |
| reads the frame's border     |   cashew |          0.94 |        0.34 |            0.20 |          0.80 |     1.00 |       0.83 |   0.80 |      0.79 |
| reads the frame's border     |     pcb1 |          0.22 |        0.06 |            0.42 |          0.58 |     1.00 |       0.72 |   0.70 |      0.72 |
| reads the file's size        |   candle |          0.36 |        0.32 |            0.48 |          0.52 |     1.00 |       0.86 |   0.89 |      0.49 |
| reads the file's size        | capsules |          0.60 |        0.62 |            0.51 |          0.49 |     1.00 |       0.79 |   0.78 |      0.54 |
| reads the file's size        |   cashew |          0.78 |        0.30 |            0.26 |          0.74 |     1.00 |       0.83 |   0.80 |      0.79 |
| reads the file's size        |     pcb1 |          0.44 |        0.10 |            0.33 |          0.67 |     1.00 |       0.72 |   0.70 |      0.72 |
| reads the light of the parts |   candle |          0.36 |        0.32 |            0.48 |          0.60 |     1.00 |       0.86 |   0.89 |      0.49 |
| reads the light of the parts | capsules |          0.56 |        0.46 |            0.45 |          0.68 |     1.00 |       0.79 |   0.78 |      0.54 |
| reads the light of the parts |   cashew |          0.94 |        0.34 |            0.20 |          0.50 |     1.00 |       0.83 |   0.80 |      0.79 |
| reads the light of the parts |     pcb1 |          0.22 |        0.06 |            0.42 |          0.50 |     1.00 |       0.72 |   0.70 |      0.72 |

Clean sequences, 50 normal and 50 anomalous pictures in each row.
