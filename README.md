# Kickout Lane

Kickout Lane will be a visual inspection line that runs entirely in the visitor's browser. Parts travel past a camera or a recorded video; each one is tracked, looked at over several frames, and then passed, failed or held with a reason, such as "too dark" or "blurred". A scorecard will show every error rate beside its coverage, so a system that holds everything cannot look good. Camera frames will never leave the visitor's device, and there is no server code.

## Status

Nothing is measured yet. Entry 1 built the scaffold; entry 2 built the dataset: four categories of the public VisA photographs (capsules, candles, a circuit board and cashews), fetched by a pinned hash, split by seed into fit, calibration and test pictures, with part and defect boxes, a near-duplicate check, a privacy and licence gate for every picture in the repository, and a test pack of the 400 test pictures under their licence notice. There is no model, motion, camera, worker, WebAssembly or deployment, and no result of any kind. The evaluation job runs and says that nothing is measured yet. [docs/data.md](docs/data.md) describes the dataset; the build plan is [docs/plan.md](docs/plan.md), whose section 7 lists the entries in order.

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

`npm run dataset` fetches the 1.93 GB archive once, keeps 0.75 GB of it under `data/extracted/` (ignored by git), and rewrites `data/manifest.json` byte for byte.

[AGENTS.md](AGENTS.md) describes the layout, the commands and the rules every change follows. [docs/README.md](docs/README.md) indexes the documents.

## Licence

The code is MIT; see [LICENSE](LICENSE). The pictures and masks in `data/pack/` are adapted from the VisA dataset and stay under CC BY 4.0; see [data/pack/NOTICE.md](data/pack/NOTICE.md).
