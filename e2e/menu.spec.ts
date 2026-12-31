import { chooseTime } from './support/shop';
import { expect, NEW_FARM, test } from './support/test';

test.describe('R8 from a menu to an order', () => {
  test('dishes for four people become a basket, an order and recipes', async ({ join }) => {
    const { page, api } = await join('customer', NEW_FARM);
    await page.goto('/menus');
    const people = page.getByRole('group', { name: 'Who eats?' });
    await people.getByRole('button', { name: 'One person more' }).click();
    await people.getByRole('button', { name: 'One person more' }).click();
    await expect(people).toContainText('4 people');
    for (const dish of ['Mushroom omelette', 'Eggplant curry with brown rice'])
      await page.getByRole('button', { name: `Add to menu, ${dish}` }).click();

    const menu = page.getByRole('region', { name: 'Your menu' });
    await expect(menu.getByText('Food for 4 people')).toBeVisible();
    await expect(menu.getByText(/^All dishes, per person: [\d,]+ kJ \([\d,]+ kcal\)$/)).toBeVisible();
    const comparison = menu.getByRole('region', { name: 'Cooking or eating out' });
    await expect(comparison).toContainText(/Eating out\$[\d.]+Cooking this yourself\$[\d.]+You save\$[\d.]+/);
    await expect(comparison.getByRole('link').first()).toHaveAttribute('href', /^https:/);

    await menu.getByRole('button', { name: 'Put it in the basket' }).click();
    await expect(menu.getByText(/products are new in your basket/)).toBeVisible();
    const needs = await api.menuBasket(
      ['mushroom-omelette', 'eggplant-curry'].map((recipeId) => ({ recipeId, people: 4, portion: 'normal' })),
      null,
    );
    const packs = needs.items.reduce((sum, { quantity }) => sum + quantity, 0);
    await expect(page.getByRole('button', { name: `Basket, ${packs} items` })).toBeVisible();
    await menu.getByRole('button', { name: 'Put it in the basket' }).click();
    await expect(menu.getByText('Your basket already has everything for this menu.')).toBeVisible();

    await page.goto('/checkout');
    await chooseTime(page);
    await page.getByRole('button', { name: /^Order for/ }).click();
    await page.getByRole('link', { name: 'Eggplant curry with brown rice' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eggplant curry with brown rice');
    await expect(page.getByText('4 people', { exact: true })).toBeVisible();
  });

  test('a recipe counts with the people and says what is in it', async ({ open }) => {
    const { page } = await open('guest');
    await page.goto('/menus/baked-salmon');
    await expect(page.getByText('Contains fish.')).toBeVisible();
    await expect(page.getByRole('row', { name: /^Salmon fillet/ }).or(page.getByText('300 g'))).toBeVisible();
    await page.getByRole('radio', { name: 'Large' }).check();
    await expect(page.getByText('300 g')).toBeHidden();
    await expect(page).toHaveURL(/portion=large/);
    await expect(page.getByRole('table', { name: 'Nutrition' })).toContainText('per person');
  });
});
