import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export async function expectAccessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect.soft(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`), page.url()).toEqual([]);
  await expectFits(page);
}

export const expectFits = async (page: Page): Promise<void> => expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${page.url()} fits the width`).toBe(true);
