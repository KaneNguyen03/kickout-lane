import { ESLint } from "eslint";
import ts from "typescript";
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
      "another workspace by a relative path through node_modules",
      'export { report } from "./../../node_modules/@kickout-lane/evals/src/index.ts";\n',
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

  it.each([
    [
      "declare const performance",
      "declare const performance: { now: () => number };\nexport const now = () => performance.now();\n",
    ],
    [
      "declare const document",
      "declare const document: { title: string };\nexport const title = () => document.title;\n",
    ],
    [
      "declare function setTimeout",
      "declare function setTimeout(run: () => void, ms: number): number;\nexport const later = (run: () => void) => setTimeout(run, 1);\n",
    ],
    [
      "declare const process",
      "declare const process: { hrtime: { bigint: () => bigint } };\nexport const now = () => process.hrtime.bigint();\n",
    ],
    [
      "declare class",
      "declare class performance {\n  static now(): number;\n}\nexport const now = () => performance.now();\n",
    ],
    [
      "declare global",
      "declare global {\n  var clock: { now: () => number };\n}\nexport const now = () => globalThis.clock.now();\n",
    ],
    [
      "declare namespace",
      "declare namespace performance {\n  function now(): number;\n}\nexport const now = () => performance.now();\n",
    ],
  ])("refuses an ambient declaration: %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toContainEqual(
      expect.stringContaining("core declares nothing ambient"),
    );
  });

  it("refuses an ambient declaration in a .d.ts file", async () => {
    expect(
      await layoutErrors(
        "export declare const now: () => bigint;\n",
        "core/src/probe.d.ts",
      ),
    ).toContainEqual(expect.stringContaining("core declares nothing ambient"));
  });

  it.each([
    [
      "core/src/probe.js",
      "export const now = () => process.hrtime.bigint();\nexport const title = () => document.title;\n",
    ],
    [
      "core/src/probe.js",
      'export const fs = () => process.getBuiltinModule("node:fs");\n',
    ],
    ["core/src/probe.mjs", "export const one = 1;\n"],
    ["core/src/probe.cjs", "module.exports = 1;\n"],
    ["core/src/probe.jsx", "export const one = 1;\n"],
  ])("refuses a JavaScript file: %s", async (filePath, code) => {
    expect(await layoutErrors(code, filePath)).toContainEqual(
      expect.stringContaining("core is TypeScript only"),
    );
  });

  it.each([
    [
      "Intl.DateTimeFormat",
      'export const clock = () =>\n  new Intl.DateTimeFormat("en", { timeStyle: "medium" }).format();\n',
    ],
    [
      "Intl.DateTimeFormat destructured",
      "const { DateTimeFormat } = Intl;\nexport const clock = () => new DateTimeFormat().format();\n",
    ],
    [
      "Intl through globalThis",
      "export const clock = () => new globalThis.Intl.DateTimeFormat().format();\n",
    ],
  ])("refuses the clock in %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toContainEqual(
      expect.stringContaining(
        "core has no clock of its own: the caller passes the time in.",
      ),
    );
  });

  it.each([
    [
      "globalThis in a name",
      "const g = globalThis;\nexport const now = () => g.Date.now();\n",
    ],
    [
      "globalThis passed to Reflect.get",
      'export const now = () =>\n  (Reflect.get(globalThis, "performance") as { now: () => number }).now();\n',
    ],
    [
      "globalThis indexed through a cast",
      'export const now = () =>\n  (globalThis as unknown as Record<string, { now: () => number }>)[\n    ["Da", "te"].join("")\n  ]?.now();\n',
    ],
    [
      "globalThis indexed by a name",
      'const name = "Date";\nexport const now = () => globalThis[name];\n',
    ],
  ])("refuses %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toContainEqual(
      expect.stringContaining(
        "core reads globalThis only as globalThis.<name>",
      ),
    );
  });

  it.each([
    [
      "new Function",
      'export const now = new Function("return Date.now()") as () => number;\n',
    ],
    ["eval", 'export const now = () => eval("Date.now()") as number;\n'],
    [
      "globalThis.eval",
      'export const now = () => globalThis.eval("Date.now()") as number;\n',
    ],
  ])("refuses code built from a string: %s", async (_, code) => {
    expect(await layoutErrors(code, "core/src/probe.ts")).toContainEqual(
      expect.stringContaining("core runs no code built from a string."),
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
      "an overloaded function",
      "export function same(value: string): string;\nexport function same(value: number): number;\nexport function same(value: string | number) {\n  return value;\n}\n",
    ],
    [
      "a global named on globalThis",
      "export const pi = () => globalThis.Math.PI;\n",
    ],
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
    [
      "React from the evaluation",
      "evals/src/probe.ts",
      'import { useState } from "react";\nexport { useState };\n',
    ],
    [
      "Vite from the evaluation",
      "evals/src/probe.ts",
      'import { build } from "vite";\nexport { build };\n',
    ],
    [
      "import() of the site from the evaluation",
      "evals/src/probe.ts",
      'export const load = () => import("@kickout-lane/site");\n',
    ],
    [
      "import() of the evaluation from the site",
      "site/src/probe.ts",
      'export const load = () => import("@kickout-lane/evals");\n',
    ],
    [
      "a type through import() of the site from the evaluation",
      "evals/src/probe.ts",
      'export type Site = typeof import("@kickout-lane/site");\n',
    ],
    [
      "import() of the site by a relative path from the evaluation",
      "evals/src/probe.ts",
      'export const load = () => import("../../site/src/App.tsx");\n',
    ],
    [
      "the site through node_modules from the evaluation",
      "evals/src/probe.ts",
      'export { App } from "../../node_modules/@kickout-lane/site/src/App.tsx";\n',
    ],
    [
      "the core through node_modules from the site",
      "site/src/probe.ts",
      'export { status } from "../../node_modules/@kickout-lane/core/src/index.ts";\n',
    ],
    [
      "import() through node_modules from the site",
      "site/src/probe.ts",
      'export const load = () =>\n  import("../../node_modules/@kickout-lane/core/src/index.ts");\n',
    ],
  ])("refuses %s", async (_, filePath, code) => {
    expect(await layoutErrors(code, filePath)).not.toEqual([]);
  });

  it.each([
    [
      "import() of the core by name from the evaluation",
      "evals/src/probe.ts",
      'export const load = () => import("@kickout-lane/core");\n',
    ],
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

describe("the core's compiler options", () => {
  it("give the core only the ES2023 library and no types package", () => {
    const parsed = ts.getParsedCommandLineOfConfigFile(
      "core/tsconfig.json",
      {},
      {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
          throw new Error(String(diagnostic.messageText));
        },
      },
    );

    expect(parsed?.errors).toEqual([]);
    expect(parsed?.options.lib).toEqual(["lib.es2023.d.ts"]);
    expect(parsed?.options.types).toEqual([]);
  });
});
