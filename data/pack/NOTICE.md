# Notice for the pictures in this folder

The pictures and masks in this folder are adapted from the Visual Anomaly (VisA) dataset.

- Creators: Yang Zou, Jongheon Jeong, Latha Pemula, Dongqing Zhang and Onkar Dabeer, "SPot-the-Difference Self-Supervised Pre-training for Anomaly Detection and Segmentation", ECCV 2022, https://arxiv.org/abs/2207.14315.
- Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
- Source: https://github.com/amazon-science/spot-diff, archive https://amazon-visual-anomaly.s3.us-west-2.amazonaws.com/VisA_20220922.tar (1,929,840,640 bytes, SHA-256 `2eb8690c803ab37de0324772964100169ec8ba1fa3f7e94291c9ca673f40f362`).
- Licence: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/legalcode. The material is offered as-is; the licence's disclaimer of warranties and limitation of liability (its section 5) apply.

**Resized by this project.** Each picture is kept whole, with nothing cut away, shrunk with OpenCV's `INTER_LINEAR_EXACT` so that its longer side is at most 1,024 pixels, and stored as JPEG at quality 75. Each mask has its defect classes set to one value (255), is shrunk to the same size with `INTER_NEAREST_EXACT` and is stored as PNG. `pack.json` gives, for every file, the original picture's SHA-256 and the size. The step is `npm run dataset -- pack` in the repository; `docs/data.md` describes it.

These pictures are the test split of this project, not VisA's own test split.

**Five files outside this folder are statistics of VisA's photographs too,** from the same source and under the same licence: `data/light-pointer.json`, `data/network-candle.json`, `data/network-capsules.json`, `data/network-cashew.json` and `data/network-pcb1.json`. They hold no picture, but for each cell of a crop the mean of good parts and how they vary. The first one's means are an average part in 28 by 28 cells. The four of the network were made through the weights of timm's `mobilenetv3_small_100.lamb_in1k`, https://huggingface.co/timm/mobilenetv3_small_100.lamb_in1k, under Apache-2.0, https://www.apache.org/licenses/LICENSE-2.0.

**What entry 14 made of them** is VisA's in the same way: `data/browser/light-candle.json`, `light-cashew.json` and `light-pcb1.json` are `data/light-pointer.json` cut by category, and `evals/results/export/few-candle.json`, `few-cashew.json` and `few-pcb1.json` hold five numbers of light and colour for each of 28 by 28 cells of four photographed parts each.
