import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

const layoutRules = new Set([
  "no-restricted-imports",
  "no-restricted-syntax",
  "no-restricted-globals",
  "no-restricted-properties",
]);

const layoutErrors = async (code: string, filePath: string) =>
  (await eslint.lintText(code, { filePath }))
    .flatMap((result) => result.messages)
    .filter((message) => layoutRules.has(message.ruleId ?? ""))
    .map((message) => message.message);

describe("core stays pure", () => {
  it.each([
    [
      "another workspace",
      'import { report } from "@kickout-lane/evals";\nexport { report };\n',
    ],
    ["the site workspace", 'export * from "@kickout-lane/site";\n'],
    ["React", 'import { useState } from "react";\nexport { useState };\n'],
    [
      "React DOM",
      'import { createRoot } from "react-dom/client";\nexport { createRoot };\n',
    ],
    ["Vite", 'import { build } from "vite";\nexport { build };\n'],
    [
      "Vite's React plugin",
      'import react from "@vitejs/plugin-react";\nexport { react };\n',
    ],
    [
      "a node: module",
      'import { readFileSync } from "node:fs";\nexport { readFileSync };\n',
    ],
    [
      "a Node built-in without its prefix",
      'import { Worker } from "worker_threads";\nexport { Worker };\n',
    ],
    [
      "a Node built-in subpath",
      'import { readFile } from "fs/promises";\nexport { readFile };\n',
    ],
    [
      "a file outside core by a relative path",
      'export * from "../../evals/src/index.ts";\n',
    ],
    [
      "a root file by a relative path",
      'export { default } from "../../vitest.config.ts";\n',
    ],
    [
      "a literal import()",
      'export const load = () => import("./tracker.ts");\n',
    ],
    [
      "a computed import()",
      'const name = "react";\nexport const load = () => import(name);\n',
    ],
    [
      "a type named through import()",
      'export type Root = import("react").ReactNode;\n',
    ],
    [
      "Vitest outside a test file",
      'import { expect } from "vitest";\nexport { expect };\n',
    ],
  ])("refuses %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).not.toEqual([]);
  });

  it.each([
    ["Date.now()", "export const now = () => Date.now();\n"],
    ["new Date()", "export const now = () => new Date();\n"],
    ["performance.now()", "export const now = () => performance.now();\n"],
    [
      "setTimeout",
      "export const later = (run: () => void) => setTimeout(run, 1);\n",
    ],
    [
      "setInterval",
      "export const every = (run: () => void) => setInterval(run, 1);\n",
    ],
    [
      "requestAnimationFrame",
      "export const next = (run: () => void) => requestAnimationFrame(run);\n",
    ],
    ["globalThis.Date", "export const now = () => globalThis.Date.now();\n"],
    [
      'globalThis["performance"]',
      'export const now = () => globalThis["performance"].now();\n',
    ],
  ])("refuses a clock of its own: %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toContainEqual(
      expect.stringContaining(
        "core has no clock of its own: the caller passes the time in.",
      ),
    );
  });

  it("refuses a clock in a JavaScript file, which tsc does not read", async () => {
    expect(
      await layoutErrors(
        "export const now = () => Date.now();\n",
        "core/src/probe.js",
      ),
    ).not.toEqual([]);
  });

  it.each([
    [
      "its own workspace name",
      'import { status } from "@kickout-lane/core";\nexport { status };\n',
    ],
    ["a file beside it", 'export * from "./tracker.ts";\n'],
    ["a file one folder up", 'export * from "../index.ts";\n'],
    [
      "a time the caller passes in",
      "export const age = (nowMs: number, seenMs: number) => nowMs - seenMs;\n",
    ],
  ])("keeps %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toEqual([]);
  });

  it("keeps Vitest in a test file", async () => {
    expect(
      await layoutErrors(
        'import { expect } from "vitest";\nexpect(1).toBe(1);\n',
        "core/src/probe.test.ts",
      ),
    ).toEqual([]);
  });
});

describe("the evaluation and the site reach only the core", () => {
  it.each([
    [
      "the site from the evaluation",
      "evals/src/probe.ts",
      'export * from "@kickout-lane/site";\n',
    ],
    [
      "the evaluation from the site",
      "site/src/probe.ts",
      'export * from "@kickout-lane/evals";\n',
    ],
    [
      "the core by a relative path from the evaluation",
      "evals/src/probe.ts",
      'export * from "../../core/src/index.ts";\n',
    ],
    [
      "the core by a relative path from the site",
      "site/src/probe.ts",
      'export * from "../../core/src/index.ts";\n',
    ],
    [
      "the evaluation by a relative path from the site's root",
      "site/build.test.ts",
      'export * from "../evals/src/index.ts";\n',
    ],
    [
      "the site by a relative path from the evaluation",
      "evals/src/probe.ts",
      'export * from "./../../site/src/App.tsx";\n',
    ],
  ])("refuses %s", async (_, filePath, code) => {
    expect(await layoutErrors(code, filePath)).not.toEqual([]);
  });

  it.each([
    [
      "the core by name from the evaluation",
      "evals/src/probe.ts",
      'export * from "@kickout-lane/core";\n',
    ],
    [
      "the core by name from the site",
      "site/src/probe.ts",
      'export * from "@kickout-lane/core";\n',
    ],
    [
      "React in the site",
      "site/src/probe.ts",
      'import { useState } from "react";\nexport { useState };\n',
    ],
    [
      "a clock in the evaluation",
      "evals/src/probe.ts",
      "export const now = () => Date.now();\n",
    ],
    [
      "a clock in the site",
      "site/src/probe.ts",
      "export const now = () => performance.now();\n",
    ],
  ])("keeps %s", async (_, filePath, code) => {
    expect(await layoutErrors(code, filePath)).toEqual([]);
  });
});
