import { expect, type Page, test } from "@playwright/test";

import { expectAccessible } from "./accessible";

const LANGUAGES = ["en", "si", "ta"] as const;
const THEMES = ["light", "dark"] as const;

test("sends money by keyboard and offers a receipt", async ({ page }) => {
  await page.goto("/transfers/send");
  await fillDetails(page);
  await page.getByRole("textbox", { name: "Reference they’ll see" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Check the details" })).toBeFocused();
  await page.getByRole("button", { name: "Send LKR 2,500.00" }).press("Enter");
  await page.getByRole("textbox", { name: "One-time code" }).fill("123456");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Money sent" })).toBeFocused();
  await page.getByRole("button", { name: "View receipt" }).click();
  await expect(page.getByRole("img", { name: /Demo receipt, not proof of payment/ })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  expect((await download).suggestedFilename()).toMatch(/^seylan-demo-receipt-SEY-\d+\.pdf$/);
});

test("adds commas while typing and deletes past them", async ({ page }) => {
  await page.goto("/transfers/send");
  const amount = page.getByRole("textbox", { name: "Amount in rupees" });
  await amount.pressSequentially("1234567");
  await expect(amount).toHaveValue("1,234,567");
  for (let i = 0; i < 3; i += 1) await amount.press("ArrowLeft");
  await amount.press("Backspace");
  await expect(amount).toHaveValue("123,567");
});

test("chooses a later date with the keyboard", async ({ page }) => {
  await page.goto("/transfers/send");
  await page.getByText("On a later date").click();
  const trigger = page.getByRole("button", { name: /^Send on/ });
  await trigger.press("Enter");
  await expect(page.getByRole("dialog", { name: "Send on" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Send on" }).locator("button:focus")).toBeVisible();
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Send on" })).toBeHidden();
  await expect(trigger).not.toHaveAccessibleName(/Choose a date/);
  await expect(trigger).toBeFocused();
});

test("finds a service in another language", async ({ page }) => {
  await page.goto("/transfers/send");
  await expect(page.getByRole("heading", { name: "Send money" })).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox", { name: "Find a service" }).fill("cheque book");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Cheques" })).toBeVisible();
});

test("shows a clear page for a wrong address", async ({ page }) => {
  await page.goto("/nothing/here");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const language of LANGUAGES) for (const theme of THEMES) test(`has no accessibility problems or overflow in ${language}, ${theme}`, async ({ page }) => {
  await page.addInitScript((choices) => {
    localStorage.setItem("seylan-lang", choices.language);
    localStorage.setItem("seylan-theme", choices.theme);
  }, { language, theme });
  await page.goto("/transfers/send");
  await page.locator("form button[type=submit]").click();
  await expect(page.locator("[aria-invalid=true]").first()).toBeVisible();
  await expectAccessible(page);
  await page.locator("input[name=person]").first().check();
  await page.locator("input[name=amount]").fill("2500");
  await page.locator("select[name=purpose]").selectOption({ index: 2 });
  await page.locator("input[name=theirRef]").fill("January");
  await page.locator("form button[type=submit]").click();
  await expect(page.locator("h2[tabindex]")).toBeFocused();
  await expectAccessible(page);
  await page.locator("main button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectAccessible(page);
});

async function fillDetails(page: Page): Promise<void> {
  await page.getByRole("radio", { name: /Kasun Silva/ }).check();
  await page.getByRole("textbox", { name: "Amount in rupees" }).fill("2500");
  await page.getByRole("combobox", { name: "Purpose" }).selectOption("Rent");
  await page.getByRole("textbox", { name: "Reference they’ll see" }).fill("January");
}
