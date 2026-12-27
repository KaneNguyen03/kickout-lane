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

const otherWorkspaceByName = (workspace, allowed) =>
  `^@kickout-lane/(?!(?:${[workspace, ...allowed].join("|")})$)`;

const otherWorkspaceByPath = (workspace) =>
  String.raw`(?:^|/)\.\./(?:\.\.?/)*(?:${workspaces
    .filter((name) => name !== workspace)
    .join("|")})(?:/|$)`;

const throughNodeModules = "(?:^|/)node_modules(?:/|$)";

const workspaceRules = (workspace, allowed) => {
  const byName = `${workspace} imports no workspace but ${[...allowed, "itself"].join(" and ")}.`;
  const byPath = `${workspace} reaches another workspace by its package name, never by a relative path.`;
  const viaNodeModules = `${workspace} reaches a package by its name, never by a path through node_modules.`;
  const forImport = (pattern) =>
    `ImportExpression[source.value=/${pattern.replaceAll("/", String.raw`\x2f`)}/]`;
  const forImportType = (pattern) =>
    `TSImportType[source.value=/${pattern.replaceAll("/", String.raw`\x2f`)}/]`;
  const refusals = [
    [otherWorkspaceByName(workspace, allowed), byName],
    [otherWorkspaceByPath(workspace), byPath],
    [throughNodeModules, viaNodeModules],
  ];
  return {
    imports: refusals.map(([regex, message]) => ({ regex, message })),
    syntax: refusals.flatMap(([pattern, message]) => [
      { selector: forImport(pattern), message },
      { selector: forImportType(pattern), message },
    ]),
  };
};

const reactAndVite = [
  {
    group: ["react", "react/*", "react-dom", "react-dom/*"],
    message: "runs without React.",
  },
  {
    group: ["vite", "vite/*", "@vitejs/*"],
    message: "runs without Vite.",
  },
];

const core = workspaceRules("core", []);
const evals = workspaceRules("evals", ["core"]);
const site = workspaceRules("site", ["core"]);

const coreImports = [
  ...core.imports,
  ...reactAndVite.map(({ group, message }) => ({
    group,
    message: `core ${message}`,
  })),
  {
    group: ["node:*", ...builtinModules],
    message: "core runs without Node: no node: module and no Node built-in.",
  },
  {
    regex: "^(?:\\.\\./){2,}",
    message: "core reaches no file outside core/.",
  },
];

const evalsImports = [
  ...evals.imports,
  ...reactAndVite.map(({ group, message }) => ({
    group,
    message: `evals ${message}`,
  })),
];

const ambientMessage =
  "core declares nothing ambient: a declaration hides a DOM, Node or clock global from tsc and lint.";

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
  { selector: "VariableDeclaration[declare=true]", message: ambientMessage },
  { selector: "TSDeclareFunction[declare=true]", message: ambientMessage },
  { selector: "ClassDeclaration[declare=true]", message: ambientMessage },
  { selector: "TSModuleDeclaration", message: ambientMessage },
  {
    selector:
      'Identifier[name="globalThis"]:not(MemberExpression[computed=false] > Identifier.object)',
    message:
      "core reads globalThis only as globalThis.<name>, so lint sees which global it takes.",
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
const codeFromStrings = ["Function", "eval"];
const codeFromStringMessage = "core runs no code built from a string.";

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
        ...codeFromStrings.map((name) => ({
          name,
          message: codeFromStringMessage,
        })),
      ],
      "no-restricted-properties": [
        "error",
        ...clocks.map((property) => ({
          object: "globalThis",
          property,
          message: clockMessage,
        })),
        ...codeFromStrings.map((property) => ({
          object: "globalThis",
          property,
          message: codeFromStringMessage,
        })),
        { object: "globalThis", property: "Intl", message: clockMessage },
        { object: "Intl", property: "DateTimeFormat", message: clockMessage },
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
    files: ["core/**/*.{js,mjs,cjs,jsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program",
          message:
            "core is TypeScript only: tsc does not read a JavaScript file, so nothing checks its globals.",
        },
      ],
    },
  },
  {
    files: filesIn("evals"),
    rules: {
      "no-restricted-imports": ["error", { patterns: evalsImports }],
      "no-restricted-syntax": ["error", ...evals.syntax],
    },
  },
  {
    files: filesIn("site"),
    rules: {
      "no-restricted-imports": ["error", { patterns: site.imports }],
      "no-restricted-syntax": ["error", ...site.syntax],
    },
  },
);
