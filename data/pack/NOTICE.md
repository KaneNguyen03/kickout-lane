# Notice for the pictures in this folder

The pictures and masks in this folder are adapted from the Visual Anomaly (VisA) dataset.

- Creators: Yang Zou, Jongheon Jeong, Latha Pemula, Dongqing Zhang and Onkar Dabeer, "SPot-the-Difference Self-Supervised Pre-training for Anomaly Detection and Segmentation", ECCV 2022, https://arxiv.org/abs/2207.14315.
- Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
- Source: https://github.com/amazon-science/spot-diff, archive https://amazon-visual-anomaly.s3.us-west-2.amazonaws.com/VisA_20220922.tar (1,929,840,640 bytes, SHA-256 `2eb8690c803ab37de0324772964100169ec8ba1fa3f7e94291c9ca673f40f362`).
- Licence: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/legalcode. The material is offered as-is; the licence's disclaimer of warranties and limitation of liability (its section 5) apply.

**Resized and cropped by this project.** Each picture is cropped to the box around all the parts it shows, widened by 6 % of that box's longer side and clipped to the picture, then shrunk with OpenCV's `INTER_LINEAR_EXACT` so that its longer side is at most 1,024 pixels, and stored as JPEG at quality 85. Each mask is cropped the same way, its defect classes are set to one value (255), and it is shrunk with `INTER_NEAREST_EXACT` and stored as PNG. `pack.json` gives, for every file, the original picture's SHA-256, the crop and the size. The step is `npm run dataset -- pack` in the repository; `docs/data.md` describes it.

These pictures are the test split of this project, not VisA's own test split.
