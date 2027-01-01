import { expect, type Page, test } from "@playwright/test";

test.beforeEach(({ page }) => page.addInitScript(() => Object.defineProperty(Navigator.prototype, "onLine", { configurable: true, get: () => true })));

test("opens the next page after a new version is published", async ({ page }) => {
  await page.goto("/transfers/send");
  await expect(page.locator("h1")).toBeVisible();
  await publish(page);
  await page.locator("a[href='/transfers/beneficiaries']:visible").first().click();
  await expect(page.locator("h1")).toHaveText("Beneficiaries");
});

test("keeps the typed details when a link is only pointed at", async ({ page }) => {
  await page.goto("/transfers/send");
  await page.locator("input[name='amount']").fill("1500");
  await publish(page);
  await page.locator("a[href='/transfers/beneficiaries']:visible").first().hover();
  await page.waitForTimeout(1000);
  await expect(page.locator("input[name='amount']")).toHaveValue("1,500");
});

test("changes the language after a new version is published", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await publish(page);
  await page.getByRole("button", { name: /language/i }).click();
  await page.getByText("සිංහල").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await expect(page.locator("h1")).toHaveText(/[\u0D80-\u0DFF]/);
});

test("opens a receipt after a new version is published", async ({ page }) => {
  await page.goto("/transfers/history");
  await expect(page.locator("h1")).toBeVisible();
  await publish(page);
  const reloaded = page.waitForEvent("load");
  await page.getByRole("row").nth(1).getByRole("button").first().click();
  await page.getByRole("button", { name: "View receipt" }).click();
  await reloaded;
  await expect(page.locator("h1")).toHaveText("Transfer history");
});

test("does not reload while offline", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "onLine", { configurable: true, get: () => false }));
  await page.goto("/transfers/send");
  await expect(page.locator("h1")).toBeVisible();
  await publish(page);
  await page.locator("a[href='/transfers/beneficiaries']:visible").first().click();
  await expect(page.locator("h1")).toHaveText("Something went wrong");
});

test("stops reloading when a file stays missing", async ({ page }) => {
  let loads = 0;
  page.on("load", () => loads += 1);
  await page.route("**/assets/*.js", (route) => /BeneficiariesPage/.test(route.request().url()) ? route.fulfill({ status: 404 }) : route.fallback());
  await page.goto("/transfers/beneficiaries");
  await expect(page.locator("h1")).toHaveText("Something went wrong");
  expect(loads).toBeLessThanOrEqual(3);
});

async function publish(page: Page): Promise<void> {
  let isOld = true;
  await page.route("**", (route) => {
    if (route.request().isNavigationRequest()) isOld = false;
    return isOld && /\/assets\/.+\.(js|css)$/.test(route.request().url()) ? route.fulfill({ status: 404 }) : route.fallback();
  });
}
