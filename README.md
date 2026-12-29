# Kickout Lane

Kickout Lane will be a visual inspection line that runs entirely in the visitor's browser. Parts travel past a camera or a recorded video; each one is tracked, looked at over several frames, and then passed, failed or held with a reason, such as "too dark" or "blurred". A scorecard will show every error rate beside its coverage, so a system that holds everything cannot look good. Camera frames will never leave the visitor's device, and there is no server code.

## Status

The scoreboard is built and the inspector is not. So far: the dataset, four categories of the public VisA photographs with part and defect boxes; the design; a spike that timed a locator and a backbone in a browser; the moving pictures, 20,000 sequences in which those photographs slide past and are spoiled in eight ways at three levels; and the evaluation, with its gates frozen before there is anything to evaluate. There is no locator, tracker, verifier or page yet.

<!-- results: made by node evals/src/run.ts page -->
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

The code is MIT; see [LICENSE](LICENSE). The pictures and masks in `data/pack/` are adapted from the VisA dataset and stay under CC BY 4.0; see [data/pack/NOTICE.md](data/pack/NOTICE.md).
