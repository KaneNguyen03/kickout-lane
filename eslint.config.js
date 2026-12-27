import { builtinModules } from "node:module";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/no-comments.ts";

export const ignores = globalIgnores(["site/dist/", ".venv/"]);

export const sourceFiles = ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"];

export const localPlugin = {
  plugins: { local: { rules: { "no-comments": noComments } } },
};

const workspaces = ["core", "evals", "site"];

const filesIn = (workspace) => [
  `${workspace}/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`,
];

const workspaceImports = (workspace, allowed) => [
  {
    group: [
      "@kickout-lane/*",
      ...[workspace, ...allowed].map((name) => `!@kickout-lane/${name}`),
    ],
    message:
      allowed.length === 0
        ? `${workspace} imports no other workspace.`
        : `${workspace} imports no workspace but ${allowed.join(", ")}.`,
  },
  {
    regex: String.raw`(?:^|/)\.\./(?:\.\.?/)*(?:${workspaces
      .filter((name) => name !== workspace)
      .join("|")})(?:/|$)`,
    message: `${workspace} reaches another workspace by its package name, never by a relative path.`,
  },
];

const coreImports = [
  ...workspaceImports("core", []),
  {
    group: ["react", "react/*", "react-dom", "react-dom/*"],
    message: "core runs without React.",
  },
  {
    group: ["vite", "vite/*", "@vitejs/*"],
    message: "core runs without Vite.",
  },
  {
    group: ["node:*", ...builtinModules],
    message: "core runs without Node: no node: module and no Node built-in.",
  },
  {
    regex: "^(?:\\.\\./){2,}",
    message: "core reaches no file outside core/.",
  },
];

const coreSyntax = [
  "error",
  {
    selector: "ImportExpression",
    message: "core loads no module at run time: no import().",
  },
  {
    selector: "TSImportType",
    message: "core names no type through import().",
  },
];

const clocks = [
  "Date",
  "performance",
  "setTimeout",
  "setInterval",
  "setImmediate",
  "requestAnimationFrame",
  "requestIdleCallback",
];
const clockMessage =
  "core has no clock of its own: the caller passes the time in.";

export default defineConfig(
  ignores,
  { files: sourceFiles },
  tseslint.configs.strict,
  localPlugin,
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  {
    files: filesIn("core"),
    rules: {
      "no-restricted-imports": ["error", { patterns: coreImports }],
      "no-restricted-syntax": coreSyntax,
      "no-restricted-globals": [
        "error",
        ...clocks.map((name) => ({ name, message: clockMessage })),
      ],
      "no-restricted-properties": [
        "error",
        ...clocks.map((property) => ({
          object: "globalThis",
          property,
          message: clockMessage,
        })),
      ],
    },
  },
  {
    files: filesIn("core"),
    ignores: ["core/**/*.test.*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...coreImports,
            {
              group: ["vitest", "vitest/*"],
              message: "core uses Vitest in its test files only.",
            },
          ],
        },
      ],
    },
  },
  {
    files: filesIn("evals"),
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: workspaceImports("evals", ["core"]) },
      ],
    },
  },
  {
    files: filesIn("site"),
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: workspaceImports("site", ["core"]) },
      ],
    },
  },
);
