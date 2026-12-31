import { defineConfig, devices } from "@playwright/test";

const BASE_URL = "http://localhost:4173";

export default defineConfig({ forbidOnly: true, fullyParallel: true, projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { height: 900, width: 1440 } } }, { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { height: 844, width: 390 } } }], reporter: "list", testDir: "e2e", use: { baseURL: BASE_URL, contextOptions: { reducedMotion: "reduce" }, trace: "off" }, webServer: { command: "npm run preview", reuseExistingServer: false, url: BASE_URL }, workers: 4 });
