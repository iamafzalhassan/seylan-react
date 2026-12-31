import { expect, type Page, test } from "@playwright/test";

import { MENU } from "../src/app/menu";
import { expectAccessible, expectFits } from "./accessible";

const LEAK_LIMIT_MB = 3;
const LOOPS = 6;

const CHOICES = [{ hasScan: true, language: "en", theme: "light" }, { hasScan: true, language: "si", theme: "dark" }, { hasScan: false, language: "ta", theme: "light" }] as const;
const GUEST_PAGES = ["/", "/register", "/recover", "/nothing/here"];

const GROUPS = [{ name: "Guest pages", paths: GUEST_PAGES }, ...MENU.map(({ items, name, path }) => ({ name, paths: items.length ? items.map((item) => item.path) : [path] }))];

for (const { hasScan, language, theme } of CHOICES) for (const { name, paths } of GROUPS) test(`${name} opens without errors in ${language}, ${theme}`, async ({ page }) => {
  test.slow();
  const problems = listenForProblems(page);
  await page.addInitScript((choices) => {
    localStorage.setItem("seylan-lang", choices.language);
    localStorage.setItem("seylan-theme", choices.theme);
  }, { language, theme });
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await (hasScan ? expectAccessible : expectFits)(page);
  }
  expect(problems).toEqual([]);
});

test("moving between pages does not leak memory", async ({ isMobile, page }) => {
  test.skip(isMobile, "The side menu is only open on wide screens");
  test.slow();
  await page.goto("/home");
  await visitGroups(page);
  await visitGroups(page);
  const before = await measure(page);
  for (let i = 0; i < LOOPS; i += 1) await visitGroups(page);
  const after = await measure(page);
  expect(after.heap - before.heap).toBeLessThan(LEAK_LIMIT_MB);
  expect(after.listeners).toBeLessThanOrEqual(before.listeners + LOOPS);
  expect(after.nodes).toBeLessThanOrEqual(before.nodes * 1.1);
});

function listenForProblems(page: Page): readonly string[] {
  const problems: string[] = [];
  page.on("pageerror", ({ message }) => problems.push(message));
  page.on("console", (entry) => entry.type() === "error" && problems.push(entry.text()));
  return problems;
}

async function visitGroups(page: Page): Promise<void> {
  for (const { items, path } of MENU) {
    const target = items[0]?.path ?? path;
    await page.evaluate((next) => {
      history.pushState(null, "", next);
      dispatchEvent(new PopStateEvent("popstate"));
    }, target);
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator("h1")).toBeVisible();
  }
}

async function measure(page: Page): Promise<{ readonly heap: number; readonly listeners: number; readonly nodes: number }> {
  const session = await page.context().newCDPSession(page);
  await session.send("HeapProfiler.enable");
  for (let i = 0; i < 3; i += 1) await session.send("HeapProfiler.collectGarbage");
  await session.send("Performance.enable");
  const { metrics } = await session.send("Performance.getMetrics");
  await session.detach();
  const valueOf = (name: string) => metrics.find((metric) => metric.name === name)?.value ?? 0;
  return { heap: valueOf("JSHeapUsedSize") / 1e6, listeners: valueOf("JSEventListeners"), nodes: valueOf("Nodes") };
}
