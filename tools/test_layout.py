import ast
import subprocess
from pathlib import Path

repository = Path(__file__).resolve().parents[1]


def git_python_files(*pathspecs: str) -> list[str]:
    listing = subprocess.run(
        [
            "git",
            "ls-files",
            "-z",
            "--cached",
            "--others",
            "--exclude-standard",
            "--",
            *pathspecs,
        ],
        cwd=repository,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert listing.returncode == 0, listing.stderr
    return [name for name in listing.stdout.split("\0") if name]


def imported_modules(source: str) -> set[str]:
    modules: set[str] = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            modules.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            modules.add(node.module.split(".")[0])
    return modules


def test_reads_every_kind_of_import() -> None:
    source = "import a.b\nfrom c.d import e\nfrom . import f\nimport g as h\n"

    assert imported_modules(source) == {"a", "c", "g"}


def test_jobs_import_nothing_from_tools() -> None:
    tools = {Path(name).stem for name in git_python_files("tools/*.py")}
    jobs = git_python_files("jobs/*.py", "jobs/*.pyi")
    found = {
        name: sorted(imported_modules((repository / name).read_text("utf-8")) & tools)
        for name in jobs
    }

    assert "no_comments" in tools
    assert "jobs/tests/test_status.py" in jobs
    assert {name: modules for name, modules in found.items() if modules} == {}
