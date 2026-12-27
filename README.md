# Kickout Lane

Kickout Lane will be a visual inspection line that runs entirely in the visitor's browser. Parts travel past a camera or a recorded video; each one is tracked, looked at over several frames, and then passed, failed or held with a reason, such as "too dark" or "blurred". A scorecard will show every error rate beside its coverage, so a system that holds everything cannot look good. Camera frames will never leave the visitor's device, and there is no server code.

## Status

Nothing is built or measured yet. This repository holds the scaffold only: npm workspaces for the real-time core, the evaluation and the site (one placeholder page), a Python project for the later dataset and verifier jobs, strict TypeScript, linting with a no-comments rule in both languages, formatting, tests and CI. There is no dataset, model, camera, worker, WebAssembly or deployment, and no number of any kind. The evaluation job runs and says that nothing is measured yet. The build plan is [docs/plan.md](docs/plan.md); its section 7 lists the entries in order.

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
```

[AGENTS.md](AGENTS.md) describes the layout, the commands and the rules every change follows. [docs/README.md](docs/README.md) indexes the documents.

## Licence

MIT; see [LICENSE](LICENSE).
