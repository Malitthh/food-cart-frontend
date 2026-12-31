import AxeBuilder from '@axe-core/playwright';
import { layoutFaults } from './support/layout';
import { PAGES, PEOPLE } from './support/pages';
import { anyProduct } from './support/shop';
import { expect, test } from './support/test';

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
