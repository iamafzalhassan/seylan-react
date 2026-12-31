import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({ build: { manifest: true, modulePreload: { polyfill: false }, target: "baseline-widely-available" }, plugins: [react(), babel({ presets: [reactCompilerPreset()] })], resolve: { tsconfigPaths: true }, test: { projects: [{ extends: true, test: { environment: "node", include: ["src/domain/**/*.test.ts", "lint/**/*.test.js"], name: "rules" } }, { extends: true, test: { environment: "jsdom", exclude: ["src/domain/**"], include: ["src/**/*.test.{ts,tsx}"], name: "screens", setupFiles: ["src/test/setup.ts"] } }], testTimeout: 30000 } });
