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
node_steps = [
    "runs-on: ubuntu-latest",
    "timeout-minutes: 10",
    "- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1",
    "persist-credentials: false",
    "- uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce",
    "node-version: 26",
    "- run: npm ci",
]
uv_steps = [
    "- uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951",
    'version: "0.13.13"',
    "- run: uv sync",
]
jobs = {
    "lint": [*node_steps, *uv_steps, "- run: npm run lint"],
    "types": [*node_steps, *uv_steps, "- run: npm run typecheck"],
    "test": [*node_steps, *uv_steps, "- run: npm test"],
    "evals": [*node_steps, "- run: npm run evals"],
}
workflow_lines = [
    "on:",
    "  pull_request:",
    "  push:",
    "    branches: [main]",
    "permissions:",
    "  contents: read",
    "env:",
    '  UV_LOCKED: "1"',
    "jobs:",
]


def job_blocks(text: str) -> dict[str, list[str]]:
    blocks: dict[str, list[str]] = {}
    current: list[str] | None = None
    for line in text.split("jobs:\n", 1)[1].splitlines():
        header = re.fullmatch(r"  ([\w-]+):", line)
        if header:
            current = blocks.setdefault(header[1], [])
        elif current is not None and line.strip():
            current.append(line.strip())
    return blocks


def test_lint_runs_every_step_in_order() -> None:
    assert scripts["lint"].split(" && ") == lint_steps


@pytest.mark.parametrize("name", script_steps)
def test_each_gate_script_runs_every_step(name: str) -> None:
    assert scripts[name].split(" && ") == script_steps[name]


def test_the_workflow_runs_on_pull_requests_and_main_with_least_rights() -> None:
    lines = workflow.splitlines()
    assert [line for line in lines if line in workflow_lines] == workflow_lines


def test_the_workflow_holds_exactly_the_four_jobs() -> None:
    assert sorted(job_blocks(workflow)) == sorted(jobs)


@pytest.mark.parametrize("name", jobs)
def test_each_job_keeps_every_step(name: str) -> None:
    block = job_blocks(workflow)[name]
    assert [step for step in jobs[name] if step not in block] == []
    assert [line for line in block if line.startswith(("if:", "- if:"))] == []


def test_no_step_may_fail_quietly() -> None:
    assert "continue-on-error" not in workflow
    assert "|| true" not in workflow


def test_reads_the_jobs_of_a_workflow() -> None:
    text = (
        "on:\n  pull_request:\njobs:\n  lint:\n    steps:\n      - run: npm ci\n"
        "  types:\n    steps:\n      - run: npm run typecheck\n"
    )
    assert job_blocks(text) == {
        "lint": ["steps:", "- run: npm ci"],
        "types": ["steps:", "- run: npm run typecheck"],
    }
