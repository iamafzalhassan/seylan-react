import { expect, test } from "@playwright/test";

const SCRIPTS = "**/assets/*.js";

test("shows the logo until the page is ready", async ({ page }) => {
  const scripts = Promise.withResolvers<undefined>();
  await page.route(SCRIPTS, async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator(".splash")).toBeVisible();
  scripts.resolve(undefined);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".splash")).toBeHidden();
});
