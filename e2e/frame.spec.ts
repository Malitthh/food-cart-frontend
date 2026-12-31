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

  const WORK_COLOURS: [role: Role, path: string, light: string, dark: string][] = [
    ['farmer', '/farm/deliveries', 'rgb(31, 107, 54)', 'rgb(169, 216, 176)'],
    ['driver', '/account', 'rgb(27, 90, 146)', 'rgb(166, 205, 242)'],
    ['employee', '/office/vehicles', 'rgb(91, 63, 168)', 'rgb(201, 187, 242)'],
    ['admin', '/admin/warehouses', 'rgb(15, 104, 100)', 'rgb(143, 214, 207)'],
  ];
  for (const [role, path, light, dark] of WORK_COLOURS)
    test(`${role}: buttons have the colour of the role, and the shop stays beetroot`, async ({ open }) => {
      const { page } = await open(role);
      const button = page.locator('main .btn-filled').first();
      for (const [colorScheme, colour] of [
        ['light', light],
        ['dark', dark],
      ] as const) {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        await expect(button).toHaveCSS('background-color', colour);
        await page.goto('/products');
        await expect(page.locator('main a').first()).toBeVisible();
        expect(await page.locator('[data-role]').count()).toBe(0);
      }
    });

  test('a window over a work page has the colour of the role too', async ({ open }) => {
    const { page } = await open('admin');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/admin/warehouses');
    await page.getByRole('button', { name: 'Add a warehouse' }).click();
    const add = page.getByRole('dialog').getByRole('button', { name: 'Add', exact: true });
    await expect(add).toHaveCSS('background-color', 'rgb(143, 214, 207)');
  });

  test('the search keeps its room beside the longest suburb, a long name and a large sum', async ({
    join,
  }) => {
    const { page, api } = await join('restaurant', { city: 'University Of Queensland', postalCode: '4072' });
    await api.saveProfile({ name: 'Christopher Montgomery' });
    const { data } = await api.products({ pageSize: 24 });
    const lines = data.map(({ id, priceCents }) => ({ productId: id, quantity: 20, seenCents: priceCents }));
    await page.goto('/how-it-works');
    await page.evaluate(
      (basket) => localStorage.setItem('shop.basket', basket),
      JSON.stringify({ lines, orderKey: 'a-test-that-orders-nothing' }),
    );
    await page.reload();
    await expect(page.getByRole('button', { name: /^Basket, 480 items, \$\d,\d{3}\.\d\d$/ })).toBeVisible();
    for (const width of [320, 768, 1024, 1118, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const spare = await page.getByRole('combobox', { name: 'Search the shop' }).evaluate((field) => {
        const { font, paddingLeft, paddingRight } = getComputedStyle(field);
        const pen = document.createElement('canvas').getContext('2d');
        if (!pen || !(field instanceof HTMLInputElement)) throw new Error('This is no field');
        pen.font = font;
        const room = field.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight);
        return room - pen.measureText(field.placeholder).width;
      });
      expect.soft(spare, `at ${width} px`).toBeGreaterThan(8);
      const sideways = () => document.documentElement.scrollWidth - innerWidth;
      expect.soft(await page.evaluate(sideways), `at ${width} px`).toBeLessThanOrEqual(0);
    }
  });

  test('what stays in view while scrolling is never behind the header', async ({ open }) => {
    const { page } = await open('customer');
    for (const width of [1024, 1280])
      for (const path of ['/menus', '/farms']) {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(path);
        await page.evaluate(() => scrollTo(0, 240));
        const top = (await page.locator('.below-head').boundingBox())?.y ?? 0;
        const header = await page.getByRole('banner').boundingBox();
        expect(top, `${path} at ${width} px`).toBeGreaterThanOrEqual(header?.height ?? 999);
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
