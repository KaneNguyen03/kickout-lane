import json
import re
from pathlib import Path

import pytest

repository = Path(__file__).resolve().parents[1]
scripts = json.loads((repository / "package.json").read_text(encoding="utf-8"))[
    "scripts"
]
workflow = (repository / ".github/workflows/ci.yml").read_text(encoding="utf-8")
nightly = (repository / ".github/workflows/evals-nightly.yml").read_text(
    encoding="utf-8"
)

lint_steps = [
    "eslint .",
    "eslint --quiet --config eslint.no-comments.config.js .",
    "prettier --check .",
    "uv run --locked ruff check",
    "uv run --locked ruff format --check",
    "uv run --locked python tools/no_comments.py",
    "uv run --locked python tools/privacy_gate.py",
]
script_steps = {
    "typecheck": [
        "tsc -b",
        "uv run --locked ruff check --select ANN",
        "uv run --locked mypy",
    ],
    "test": ["vitest run", "uv run --locked pytest"],
    "evals": ["node evals/src/run.ts", "node evals/src/run.ts behind"],
}
header = """name: ci

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

env:
  UV_LOCKED: "1"

"""
checkout = """      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce
        with:
          node-version: 26.13.1
          cache: npm
"""
uv = """      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951
        with:
          version: "0.13.13"
"""


def job(script: str, with_uv: bool, minutes: int = 10) -> str:
    return (
        f"    runs-on: ubuntu-24.04\n    timeout-minutes: {minutes}\n    steps:\n"
        + checkout
        + (uv if with_uv else "")
        + "      - run: npm ci\n"
        + ("      - run: uv sync\n" if with_uv else "")
        + f"      - run: {script}\n"
    )


jobs = {
    "lint": job("npm run lint", True),
    "types": job("npm run typecheck", True),
    "test": job("npm test", True),
    "evals": job("npm run evals", False, 15),
}


def blocks(text: str) -> dict[str, str]:
    head, _, rest = text.partition("jobs:\n")
    found = {"header": head}
    name = None
    for line in rest.splitlines(keepends=True):
        named = re.fullmatch(r"  ([\w-]+):\n", line)
        if named:
            name = named[1]
            found[name] = ""
        elif name is not None and line.strip():
            found[name] += line
    return found


def test_lint_runs_every_step_in_order() -> None:
    assert scripts["lint"].split(" && ") == lint_steps


@pytest.mark.parametrize("name", script_steps)
def test_each_gate_script_runs_every_step(name: str) -> None:
    assert scripts[name].split(" && ") == script_steps[name]


def test_the_triggers_rights_and_environment_are_exactly_these() -> None:
    assert blocks(workflow)["header"] == header


def test_the_workflow_holds_exactly_the_four_jobs() -> None:
    assert sorted(blocks(workflow)) == sorted(["header", *jobs])


@pytest.mark.parametrize("name", jobs)
def test_each_job_is_exactly_its_block(name: str) -> None:
    assert blocks(workflow)[name] == jobs[name]


def test_the_nightly_run_judges_the_quality_gate() -> None:
    score = blocks(nightly)["score"]
    assert (
        "      - if: always()\n"
        "        run: node evals/src/quality/main.ts judge"
        ' --name "$NAME" --commit "$COMMIT" --out out/quality.json'
        " looks/test-*.json\n"
    ) in score
    assert "      COMMIT: ${{ github.sha }}\n" in score
    assert "continue-on-error" not in nightly


def test_reads_the_blocks_of_a_workflow() -> None:
    text = (
        "on:\n  pull_request:\njobs:\n  lint:\n    steps:\n      - run: npm ci\n\n"
        "  types:\n    steps:\n      - run: npm run typecheck\n"
    )
    assert blocks(text) == {
        "header": "on:\n  pull_request:\n",
        "lint": "    steps:\n      - run: npm ci\n",
        "types": "    steps:\n      - run: npm run typecheck\n",
    }
