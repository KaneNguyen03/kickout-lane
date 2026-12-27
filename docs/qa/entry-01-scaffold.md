# Entry 1: scaffold and CI

Plan entry 1 (`docs/plan.md`, section 7): npm workspaces for the real-time core, the evaluation and the site, a Python project for the later dataset and verifier jobs, strict TypeScript with `tsc -b`, ESLint with typescript-eslint, the no-comments rule in its own pass and its Python twin, the layout rules, Prettier, Ruff, mypy, Vitest, pytest, the CI jobs `lint`, `types`, `test` and `evals`, the docs index and the plan. Run on 27 December 2026 (UTC) with Node 26.13.1, npm 11.20.0, uv 0.13.13 and CPython 3.12.16 on Linux (aarch64), each command under `nice -n 10` and `timeout` on a shared, loaded machine. The CI run is linked in the pull request's "logs" comment.

## Dependencies

All exact versions. From npm, as development dependencies of the root, except React, which the site depends on. Where both sibling projects (countersign-desk and fair-copy) pin a package, they pin the same version, and this repository takes it; the React packages, the Vite plugin and the Python tools are pinned only in fair-copy, and this repository takes those.

| Package              | Version | Licence    |
| -------------------- | ------- | ---------- |
| typescript           | 6.0.3   | Apache-2.0 |
| eslint               | 10.17.0 | MIT        |
| typescript-eslint    | 8.77.0  | MIT        |
| prettier             | 3.10.3  | MIT        |
| vitest               | 5.1.2   | MIT        |
| vite                 | 8.4.6   | MIT        |
| @vitejs/plugin-react | 6.4.0   | MIT        |
| react                | 19.3.1  | MIT        |
| react-dom            | 19.3.1  | MIT        |
| @types/react         | 19.3.4  | MIT        |
| @types/react-dom     | 19.3.0  | MIT        |

TypeScript stays at 6.0.3 because typescript-eslint 8.77.0 accepts `typescript >=4.8.4 <6.1.0`. `package-lock.json` holds 161 packages besides the three workspaces, 29 of them optional platform binaries. Their licences: MIT 119, Apache-2.0 15, MPL-2.0 12, ISC 6, BSD-2-Clause 5, BlueOak-1.0.0 2, BSD-3-Clause 2. `npm install` reported `found 0 vulnerabilities`. No `@types/node` is installed.

From PyPI, in the uv dependency group `dev`, locked in `uv.lock` and installed into the project's own `.venv`:

| Package           | Version | Licence                                     |
| ----------------- | ------- | ------------------------------------------- |
| ruff              | 0.17.8  | MIT                                         |
| mypy              | 2.5.0   | MIT                                         |
| pytest            | 9.2.0   | MIT                                         |
| ast-serialize     | 0.13.1  | MIT (through mypy)                          |
| librt             | 0.17.0  | MIT (through mypy)                          |
| mypy-extensions   | 1.2.0   | MIT (through mypy)                          |
| pathspec          | 1.1.1   | MPL-2.0 (through mypy)                      |
| typing-extensions | 4.16.0  | PSF-2.0 (through mypy)                      |
| iniconfig         | 2.3.1   | MIT (through pytest)                        |
| packaging         | 26.4    | Apache-2.0 OR BSD-2-Clause (through pytest) |
| pluggy            | 1.7.0   | MIT (through pytest)                        |
| pygments          | 2.21.1  | BSD-2-Clause (through pytest)               |

`uv.lock` also lists `colorama` 0.4.6 (BSD-3-Clause), which pytest needs only on Windows; it is not installed here.

## The gates, green

| Command             | Exit | Result                                                                                                                                                   |
| ------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | 0    | Both ESLint passes clean; `All matched files use Prettier code style!`; Ruff `All checks passed!`; `11 files already formatted`; the twin prints nothing |
| `npm run typecheck` | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`; mypy `Success: no issues found in 5 source files`                                       |
| `npm test`          | 0    | Vitest `Test Files 5 passed (5)`, `Tests 151 passed (151)`; pytest `175 passed`                                                                          |
| `npm run evals`     | 0    | `evals: nothing is measured yet.` and three more lines, none with a digit                                                                                |
| `npm run build`     | 0    | `dist/index.html 0.32 kB`, `dist/assets/index-….js 218.63 kB`                                                                                            |

`npm run evals` prints, in full:

```text
evals: nothing is measured yet.
The real-time core says it is not built yet, so this run drives no part, frame or verdict and reports no rate.
It checks one thing: Node loads the core by its package name, without a browser.
No line of this output is a result.
```

`core/` rejects the browser and Node through its compiler options: it has only the ES2023 library and no ambient types. `core/` and the clock are also held by lint, in the planted faults below.

## Each gate failing once

One fault at a time, written by a script outside the repository and reverted after each run; `git status --porcelain` listed only this log, still unwritten, at the end of each batch.

| Language   | Gate       | Planted fault                                                                       | Command             | Exit | Decisive output                                                                                                                           |
| ---------- | ---------- | ----------------------------------------------------------------------------------- | ------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript | lint       | `status: any` in `core/src/index.ts`                                                | `npm run lint`      | 1    | `1:22 error Unexpected any. Specify a different type @typescript-eslint/no-explicit-any`                                                  |
| TypeScript | types      | `status: number = "not built yet"`                                                  | `npm run typecheck` | 1    | `core/src/index.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.`                                                |
| TypeScript | test       | the core test expects `"built"`                                                     | `npm test`          | 1    | `AssertionError: expected 'not built yet' to be 'built'`; `Tests 1 failed \| 150 passed (151)`                                            |
| TypeScript | formatting | `status="not built yet"` with no spaces and no `;`                                  | `npm run lint`      | 1    | `[warn] core/src/index.ts` `Code style issues found in the above file.`                                                                   |
| TypeScript | comment    | `// the status of this workspace` after the export                                  | `npm run lint`      | 1    | `1:40 error Remove this comment and let names, types and structure say it. … local/no-comments`                                           |
| TypeScript | layout     | `export { useState } from "react";` in `core/src/index.ts`                          | `npm run lint`      | 1    | `1:1 error 'react' import is restricted from being used by a pattern. core runs without React no-restricted-imports`                      |
| TypeScript | layout     | `export const now = () => Date.now();` in `core/src/index.ts`                       | `npm run lint`      | 1    | `2:26 error Unexpected use of 'Date'. core has no clock of its own: the caller passes the time in no-restricted-globals`                  |
| TypeScript | layout     | `export * from "../../site/src/App.tsx";` in a new `evals/src/probe.ts`             | `npm run lint`      | 1    | `1:1 error '../../site/src/App.tsx' import is restricted … evals reaches another workspace by its package name, never by a relative path` |
| TypeScript | evals      | the core's export renamed from `status` to `state`                                  | `npm run evals`     | 1    | `SyntaxError: The requested module '@kickout-lane/core' does not provide an export named 'status'`                                        |
| Python     | lint       | unused `import os` in `jobs/src/kickout_lane_jobs/__init__.py`                      | `npm run lint`      | 1    | ``F401 `os` imported but unused``                                                                                                         |
| Python     | types      | `status: int = "not built yet"`                                                     | `npm run typecheck` | 1    | `__init__.py:1: error: Incompatible types in assignment (expression has type "str", variable has type "int") [assignment]`                |
| Python     | test       | the jobs test expects `"built"`                                                     | `npm test`          | 1    | `AssertionError: assert 'not built yet' == 'built'`; `1 failed, 174 passed`                                                               |
| Python     | formatting | `status="not built yet"`                                                            | `npm run lint`      | 1    | `unformatted: File would be reformatted`; `1 file would be reformatted, 10 files already formatted`                                       |
| Python     | comment    | `# the status of this project` after the assignment                                 | `npm run lint`      | 1    | `jobs/src/kickout_lane_jobs/__init__.py:1:27: Remove this comment and let names, types and structure say it.`                             |
| Python     | layout     | a new `jobs/src/kickout_lane_jobs/checks.py` with `from no_comments import MESSAGE` | `npm test`          | 1    | `FAILED tools/test_layout.py::test_jobs_import_nothing_from_tools`; `1 failed, 174 passed`                                                |

The `types` job also runs `ruff check --select ANN`, as before this entry's mypy; the Python type row shows mypy, which runs after it.

## A source file that git tracks under an ignored path

Planted with `git add -f`, then removed from the index and the disk after the runs.

| Planted                                                                                                                                      | `npm run lint`                                                      | `npm run typecheck` | `npm test`                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/src/node_modules/hidden.ts` with `// @ts-nocheck` above `hidden: number = "not a number"`, re-exported from `core/src/hidden-entry.ts` | 0                                                                   | 0                   | 1: `AssertionError: expected [ 'core/src/node_modules/hidden.ts' ] to deeply equal []`, twice; `eslint-rules/no-comments.test.ts (107 tests \| 2 failed)` |
| `jobs/src/dist/hidden.py` with an unused `import os`                                                                                         | 0                                                                   | not run             | not run                                                                                                                                                   |
| `jobs/src/dist/hidden.py` with an unused `import os` and `# narration`                                                                       | 1: `jobs/src/dist/hidden.py:3:13: Remove this comment …` (the twin) | not run             | 1: `AssertionError: assert ['jobs/src/dist/hidden.py'] == []`, twice; `2 failed, 173 passed`                                                              |

The first row is the route the coverage tests exist for: a file under a path ESLint ignores hides a comment and a type error from `lint` and `types`, and only `test` catches it. Both TypeScript coverage tests fail: ESLint skips the file, and it sits under a path `.gitignore` ignores. In the Python rows, `uv run ruff check jobs/src/dist/hidden.py` named alone reports `F401`, but `ruff check` over the repository skips the file, so `lint` passes when the file holds no comment. The twin reads every file git tracks, so it still refuses a comment there, and both Python coverage tests fail.

## The rules' sources

Each file was compared with `main` of both sibling repositories on 27 December 2026: countersign-desk at `bc61143`, fair-copy at `a2fd031`.

| File here                             | Taken from                                   | Last changed there                                         | Changed here                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eslint-rules/no-comments.ts`         | countersign-desk                             | `c342692`, 25 December 20:23 UTC                           | `documentationHosts` drops `modelcontextprotocol.io` and adds fair-copy's `react.dev`, `docs.python.org`, `peps.python.org`, `docs.astral.sh` and `docs.pytest.org`, and `mypy.readthedocs.io`; the repository link names `kickout-lane` |
| `eslint-rules/no-comments.test.ts`    | countersign-desk's cases in fair-copy's file | countersign-desk `c342692`; fair-copy `e484a79`, 20:16 UTC | paths, repository name and `<h1>` text; the git-based coverage tests and the `core/dist` case of fair-copy                                                                                                                               |
| `eslint.no-comments.config.js`        | either: the two are identical                | fair-copy `e484a79`                                        | none                                                                                                                                                                                                                                     |
| `eslint.config.js`                    | fair-copy                                    | `275a070`, 26 December                                     | ignores unchanged; the core block gains Node built-ins, the clock and relative paths into other workspaces; new blocks for `evals/` and `site/`                                                                                          |
| `tools/no_comments.py`                | fair-copy                                    | `c0ef086`, 25 December 22:05 UTC                           | hosts and repository as in the TypeScript rule; the RFC link rule of countersign-desk `c342692`                                                                                                                                          |
| `tools/test_no_comments.py`           | fair-copy                                    | `c0ef086`                                                  | paths, repository name and reasons; the three RFC cases; the host test also compares the RFC pattern                                                                                                                                     |
| `.github/workflows/ci.yml`            | fair-copy                                    | `e484a79`                                                  | a fourth job, `evals`; the same action commits                                                                                                                                                                                           |
| `docs/README.md`, `docs/qa/README.md` | fair-copy                                    | its newest                                                 | rows for this repository's documents                                                                                                                                                                                                     |

Nothing later in either repository is missing:

- The TypeScript rule's newest version is countersign-desk's `c342692`. fair-copy copied countersign-desk at `e484a79`, seven minutes before it, and never changed its copy again, so `c342692`'s narrowing of RFC links was missing from fair-copy: a plain comment on `www.rfc-editor.org` or `datatracker.ietf.org` was kept with any path. Here only `/rfc/rfc<number>` or `/doc/html/rfc<number>` counts, with at most a `#section-<number>` fragment, in both the TypeScript rule and the Python twin. Against the rules without that change, the new tests fail: Vitest `Tests 2 failed | 105 passed (107)` (the two non-RFC links kept), pytest `3 failed, 169 passed` (the same two and the host comparison).
- `c342692`'s other change, a test that fails when git tracks a source file that ESLint ignores, is covered by fair-copy's test `lints every source file that git tracks or would add`, which asks ESLint about each such file, and the tracked-file row above fails it.
- countersign-desk's disk scan with `ts.sys.readDirectory` needs `typescript` and `node:child_process` typed by `@types/node`, which is not installed here; fair-copy's git listing replaced it with the same reach over tracked and new files.
- The Python twin and its tests exist only in fair-copy; its last change, `c0ef086`, is the version copied. Nothing in countersign-desk is newer than fair-copy's `ci.yml`, `eslint.config.js` or the docs indexes.

**Between the two rules**, by language, the differences are fair-copy's: the directive words; the suppression syntax (` -- <reason>` against `  # <reason>`); no clause about naming `local/no-comments` in Python, since no comment can reach the twin; docstrings on public top-level functions and classes against doc comments before `export`; an f-string counts as a literal even when it names a variable, while a template with `${…}` does not; the twin also checks HTML and CSS and refuses notebooks; and each coverage test asks its own linter which files it skips.

## The layout

`eslint-rules/layout.test.ts` holds 40 cases. It refuses, in `core/`: another workspace, the site, React, React DOM, Vite, Vite's React plugin, `node:fs`, `worker_threads`, `fs/promises`, a relative path into `evals/`, a root file, a literal and a computed `import()`, a type through `import()`, Vitest outside a test file, and `Date.now()`, `new Date()`, `performance.now()`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `globalThis.Date` and `globalThis["performance"]`, also in a `.js` file. It refuses the site from the evaluation and the evaluation from the site, by name or by a relative path. It keeps the core's own name, files beside it and one folder up, a time passed in, Vitest in a test file, the core by name from the evaluation and the site, React in the site, and a clock in the evaluation and the site. `tools/test_layout.py` reads the imports of every Python file under `jobs/` and fails when one names a module of `tools/`.

## Not verified

- The CI runners: the jobs run on `ubuntu-latest` (x64) with the newest Node 26 that `setup-node` resolves, and uv downloads CPython 3.12.16 there. Their results are in the "logs" comment, not here.
- Any operating system but Linux on ARM.
- `# type: ignore[<code>]  # <reason>` is an allowed form; nothing uses it yet.
- `eslint.config.js` takes Node's list of built-in modules from the Node that runs ESLint, so a later Node may add names to it.
- The clock rule names globals; a clock reached another way, such as a default `Intl.DateTimeFormat().format()` with no date, is left to review.
