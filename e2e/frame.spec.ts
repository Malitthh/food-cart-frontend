import type { Role } from '@/api/schemas';
import { expect, test } from './support/test';

const DARK = 'rgb(22, 24, 26)';
const HOMES: [Role | 'guest', string][] = [
  ['guest', '/'],
  ['customer', '/orders'],
  ['restaurant', '/business'],
  ['farmer', '/farm'],
  ['driver', '/drive'],
  ['employee', '/office'],
  ['admin', '/admin'],
];

test.describe('R6 the frame around every page', () => {
  test('the look follows the device until somebody chooses, and the choice stays', async ({ open }) => {
    const { page } = await open('guest');
    const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await background()).toBe(DARK);
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await background()).not.toBe(DARK);

    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    expect(await background()).toBe(DARK);
    await page.reload();
    expect(await background()).toBe(DARK);
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    expect(await background()).not.toBe(DARK);
  });

  test('everybody finds the button for the look at the top, also on a small phone', async ({ open }) => {
    for (const [who, path] of HOMES) {
      const { page } = await open(who);
      await page.emulateMedia({ colorScheme: 'light' });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const top = page.getByRole('banner');
      await expect(top.getByRole('button', { name: 'Switch to dark mode' }), path).toBeVisible();
      await expect(page.getByText(/Colours:/), path).toHaveCount(0);
    }
  });

  test('the header stands still when the first food comes into the basket', async ({ open }) => {
    const { page } = await open('guest');
    for (const width of [820, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/products');
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      const look = page.getByRole('button', { name: /^Switch to/ });
      const basket = page.getByRole('button', { name: /^Basket,/ });
      await expect(basket).toHaveText('Basket');
      const before = await look.boundingBox();
      await page
        .getByRole('button', { name: /^Add .* to basket$/ })
        .first()
        .click();
      await expect(basket).toHaveAccessibleName(/^Basket, 1 item, \$[\d.]+$/);
      expect(await look.boundingBox(), `at ${width} px`).toEqual(before);
    }
  });
});
