import perfectionist from "eslint-plugin-perfectionist";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

import { noComments } from "./lint/noComments.js";
import { oneLine } from "./lint/oneLine.js";

const importOrder = { customGroups: [{ elementNamePattern: "^react$", groupName: "react" }], groups: ["react", ["builtin", "external"], ["internal", "tsconfig-path"], ["parent", "sibling", "index"], "style"], internalPattern: ["^@/.+"], newlinesBetween: 1, type: "natural" };

const propOrder = { customGroups: [{ elementNamePattern: "^key$", groupName: "key" }, { elementNamePattern: "^ref$", groupName: "ref" }], groups: ["key", "ref", "unknown"], type: "natural" };

const everyFile = { linterOptions: { noInlineConfig: true }, plugins: { local: { rules: { "no-comments": noComments, "one-line": oneLine } }, perfectionist }, rules: { "local/no-comments": "error", "local/one-line": "error", "perfectionist/sort-imports": ["error", importOrder], "perfectionist/sort-named-imports": ["error", { type: "natural" }] } };

const typedFiles = { files: ["**/*.{ts,tsx}"], languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } }, rules: { "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }], "@typescript-eslint/no-confusing-void-expression": "off", "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }], "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }], "perfectionist/sort-jsx-props": ["error", propOrder], "perfectionist/sort-union-types": ["error", { groups: ["unknown", "nullish"], type: "natural" }] } };

const plainFiles = { files: ["**/*.js"], ...tseslint.configs.disableTypeChecked };

export default tseslint.config({ ignores: ["dist", "storybook-static", "coverage", "playwright-report", "test-results"] }, tseslint.configs.strictTypeChecked, reactHooks.configs.flat["recommended-latest"], everyFile, typedFiles, plainFiles);
