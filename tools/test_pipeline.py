import json
import re
from pathlib import Path

import pytest

repository = Path(__file__).resolve().parents[1]
scripts = json.loads((repository / "package.json").read_text(encoding="utf-8"))[
    "scripts"
]
workflow = (repository / ".github/workflows/ci.yml").read_text(encoding="utf-8")

lint_steps = [
    "eslint .",
    "eslint --quiet --config eslint.no-comments.config.js .",
    "prettier --check .",
    "uv run ruff check",
    "uv run ruff format --check",
    "uv run python tools/no_comments.py",
    "uv run python tools/privacy_gate.py",
]
script_steps = {
    "typecheck": ["tsc -b", "uv run ruff check --select ANN", "uv run mypy"],
    "test": ["vitest run", "uv run pytest"],
    "evals": ["node evals/src/run.ts"],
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
          node-version: 26
          cache: npm
"""
uv = """      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951
        with:
          version: "0.13.13"
"""


def job(script: str, with_uv: bool) -> str:
    return (
        "    runs-on: ubuntu-latest\n    timeout-minutes: 10\n    steps:\n"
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
    "evals": job("npm run evals", False),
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
