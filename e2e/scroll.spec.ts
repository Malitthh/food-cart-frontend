import type { Locator, Page } from '@playwright/test';
import { addTo } from './support/shop';
import { expect, NEW_FARM, test } from './support/test';

// Playwright hides scroll bars. Here they are what we look at.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** What a person could scroll now, by the first words of it. */
const scrolling = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('*')]
      .filter((box) => /auto|scroll/.test(getComputedStyle(box).overflowY))
      .filter((box) => box.scrollHeight > box.clientHeight && box.clientHeight > 0)
      .map((box) => `${box.tagName} ${box.className}`),
  );

/** Where the text ends, not the box around it. */
const endOf = (text: Locator) =>
  text.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return Math.round(range.getBoundingClientRect().right);
  });

test.describe('R6 a box that scrolls', () => {
  test('the open basket has one scroll bar, and the prices stand above the sum', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    await page.setViewportSize({ width: 1133, height: 700 });
    const { data } = await api.products({ inStock: true, pageSize: 6 });
    for (const product of data) await addTo(page, product);
    await page.getByRole('button', { name: /^Basket,/ }).click();
    const basket = page.getByRole('dialog', { name: 'Your basket' });
    const total = basket.getByText(/^\$[\d.]+$/);
    await expect(basket.getByRole('link', { name: 'Go to checkout' })).toBeVisible();
    expect(await scrolling(page)).toEqual([expect.stringContaining('scroll-box')]);
    // The basket slides in, so the two are measured until it stands still.
    const gap = async () => (await endOf(total.first())) - (await endOf(total.last()));
    await expect.poll(gap).toBe(0);
  });

  test('the prices of the menu stand above the sum', async ({ open }) => {
    const { page } = await open('customer');
    await page.setViewportSize({ width: 1133, height: 700 });
    await page.goto('/menus');
    for (let dishes = 0; dishes < 3; dishes++)
      await page
        .getByRole('button', { name: /^Add to menu, / })
        .first()
        .click();
    const menu = page.getByRole('region', { name: 'Your menu' });
    await expect(menu.getByRole('button', { name: 'Put it in the basket' })).toBeEnabled();
    const prices = menu.getByText(/^\$[\d.]+$/);
    expect(await endOf(prices.first())).toBe(await endOf(prices.last()));
    expect(await menu.locator('.scroll-box').evaluate((box) => box.scrollHeight > box.clientHeight)).toBe(
      true,
    );
  });
});
