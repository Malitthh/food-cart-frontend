import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import type { Locator } from '@playwright/test';
import { layoutFaults } from './support/layout';
import { PAGES, PEOPLE } from './support/pages';
import { addTo, anyProduct, buy, sell } from './support/shop';
import { type Actor, addressAt, expect, NEW_FARM, test } from './support/test';

const WIDTHS = [320, 360, 768, 1024, 1280, 1920];
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('R6 everybody can use every page', () => {
  test.describe.configure({ timeout: 180_000 });
  for (const who of PEOPLE) {
    test(`${who}: no page has a fault that a tool can find, light or dark`, async ({ open }) => {
      const actor = await open(who);
      for (const path of await PAGES[who](actor)) {
        await actor.page.goto(path);
        await expect(actor.page.getByRole('heading', { level: 1 })).toHaveCount(1);
        for (const colorScheme of ['light', 'dark'] as const) {
          await actor.page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          const { violations } = await new AxeBuilder({ page: actor.page }).withTags(RULES).analyze();
          const found = violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html.slice(0, 150)}`);
          expect.soft(found, `${path}, ${colorScheme}`).toEqual([]);
        }
      }
    });

    test(`${who}: every page fits every screen`, async ({ open }) => {
      const actor = await open(who);
      await actor.page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of await PAGES[who](actor))
        for (const width of WIDTHS) {
          await actor.page.setViewportSize({ width, height: 800 });
          await actor.page.goto(path);
          expect.soft(await actor.page.evaluate(layoutFaults), `${path} at ${width} px`).toEqual([]);
        }
    });
  }

  test('a long name breaks or ends in dots, and never pushes the page sideways', async ({ open, join }) => {
    const LONG = 'Gooseberryblackcurrantraspberryjamtart';
    const farmer = await join('farmer');
    await farmer.api.saveFarm({
      name: `${LONG} Farm`,
      story: `We grow what goes into a ${LONG}.`,
      town: 'Gatton',
      postalCode: '4343',
    });
    const employee = await open('employee');
    const food = await sell({ farmer, employee }, { name: LONG, stock: { Brisbane: 5 } });
    const customer = await join('customer', NEW_FARM);
    await customer.api.saveProfile({
      name: `${LONG} Miller`,
      address: addressAt(NEW_FARM, `${LONG} Miller`),
    });
    const order = await buy(customer, [{ productId: food.id, quantity: 1 }], NEW_FARM);
    await addTo(customer.page, food);

    const pages: [Actor, string[]][] = [
      [
        customer,
        [
          `/products/${food.id}`,
          `/products?q=${LONG}`,
          `/farms/${food.farm.id}`,
          '/basket',
          '/checkout',
          `/orders/${order.id}`,
          '/orders',
        ],
      ],
      [farmer, ['/farm', '/farm/products', `/farm/products/${food.id}`, '/farm/stock']],
      [employee, [`/office/orders/${order.id}`, `/office/orders`, `/office/products?q=${LONG}`]],
    ];
    for (const [{ page }, paths] of pages)
      for (const path of paths)
        for (const width of [320, 768, 1280]) {
          await page.setViewportSize({ width, height: 800 });
          await page.goto(path);
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
          if (/basket|checkout/.test(path))
            await expect(page.getByRole('main').getByText(food.name).first()).toBeVisible();
          expect.soft(await page.evaluate(layoutFaults), `${path} at ${width} px`).toEqual([]);
        }
  });

  test('a sold-out card keeps its shape, so the prices of a row stay in line', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const name = `Row ${randomUUID().slice(0, 8)}`;
    const full = await sell(staff, { name, stock: { Brisbane: 5 } });
    const empty = await sell(staff, { name, stock: {} });
    const { page, api } = await join('customer', NEW_FARM);
    for (const { id } of [full, empty]) await api.addFavourite(id);
    const card = (food: typeof full) => page.getByRole('article').filter({ hasText: food.name });
    const placeOf = async (part: Locator) => {
      const { y = 0, height = 0 } = (await part.boundingBox()) ?? {};
      return [Math.round(y), Math.round(height)];
    };
    for (const path of [`/products?q=${encodeURIComponent(name)}`, '/favourites'])
      for (const width of [320, 375, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const add = card(full).getByRole('button', { name: /^Add / });
        const soldOut = card(empty).getByRole('button', { name: `Add ${empty.name}, sold out` });
        await expect(card(empty).getByText('Sold out')).toHaveCount(1);
        const where = `${path} at ${width} px`;
        expect(await placeOf(soldOut), where).toEqual(await placeOf(add));
        await soldOut.click({ force: true });
        await expect(page.getByRole('group', { name: /^Quantity of/ })).toHaveCount(0);
        const priceOf = (food: typeof full) => placeOf(card(food).getByText(/^\$[\d.]+$/));
        expect(await priceOf(empty), where).toEqual(await priceOf(full));
      }
  });

  test('the way to the basket works with the keyboard alone', async ({ open }) => {
    const { page, api } = await open('guest');
    const { name: food } = await anyProduct(api);
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to the content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await page.getByRole('combobox', { name: 'Search the shop' }).focus();
    await page.keyboard.type(food);
    await expect(page.getByRole('option', { name: food }).first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(food);
    await page.getByRole('button', { name: 'Add to basket' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'One more' })).toBeFocused();
    await page.getByRole('button', { name: 'Basket, 1 item' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Your basket' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Basket, 1 item' })).toBeFocused();
  });

  test('nothing moves for people who asked for less movement', async ({ open }) => {
    const { page } = await open('guest');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const moving = await page.evaluate(() =>
      document.getAnimations().filter((animation) => {
        const { duration } = animation.effect?.getComputedTiming() ?? {};
        return animation.playState === 'running' && Number(duration) > 1;
      }),
    );
    expect(moving).toEqual([]);
  });
});
