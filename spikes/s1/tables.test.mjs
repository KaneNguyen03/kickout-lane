import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const pages = ["docs/spikes/s1-tables-first.md", "docs/spikes/s1-tables.md"];

test.each(pages)("%s is remade byte for byte by its own command", (page) => {
  const text = readFileSync(page, "utf8");
  const command = text.match(/`node (spikes\/s1\/tables\.mjs [^`]+)`/)[1];
  const made = execFileSync(process.execPath, command.split(" "), {
    encoding: "utf8",
  });
  expect(made).toBe(text);
});
