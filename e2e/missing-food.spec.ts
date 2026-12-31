import { addTo, buy, chooseTime, sell } from './support/shop';
import { expect, NEW_FARM, test } from './support/test';

const SURFERS = { city: 'Surfers Paradise', postalCode: '4217' };

test.describe('R2 the nearest warehouse does not have it', () => {
  test('the customer sees the ways, chooses one, and pays what it said', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 9 } });
    const { page } = await join('customer', SURFERS);

    await page.goto(`/products/${apple.id}`);
    await expect(page.getByText('Not in Gold Coast today')).toBeVisible();
    await expect(page.getByText(`Gold Coast has no ${apple.name} today.`)).toBeVisible();
    await addTo(page, apple);

    await page.goto('/checkout');
    const ways = page.getByRole('radiogroup', { name: 'Not everything is in Gold Coast today' });
    await expect(ways.getByRole('radio')).toHaveCount(2);
    for (const way of await ways.getByRole('radio').all()) await expect(way).not.toBeChecked();
    await page.getByRole('button', { name: 'Order', exact: true }).click();
    await expect(ways).toHaveAccessibleDescription('Choose how we bring it');

    const later = ways.locator('label', { hasText: 'From Gold Coast, a little later' });
    await later.click();
    const total = page.getByRole('button', { name: /^Order for/ });
    const cheap = await total.innerText();
    await ways.locator('label', { hasText: 'All from Brisbane' }).click();
    await expect(total).not.toHaveText(cheap, { useInnerText: true });
    await later.click();
    await expect(ways.getByRole('radio', { name: /a little later/ })).toBeChecked();
    await expect(total).toHaveText(cheap, { useInnerText: true });

    await chooseTime(page);
    await total.click();
    await expect(page.getByRole('heading', { name: /^Thank you/ })).toBeVisible();
    await expect(page.getByText(/Some of it comes from Brisbane first/)).toBeVisible();
    await expect(page.getByText(`${cheap.match(/\$[\d.]+/)?.[0]} in cash at the door`)).toBeVisible();
  });

  test('somebody else takes the last one while the form is open', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 1 } });
    const slow = await join('customer', NEW_FARM);
    await addTo(slow.page, apple);
    await slow.page.goto('/checkout');
    await chooseTime(slow.page);
    await slow.page.getByLabel('Street and number').fill('99 Example Avenue');

    const quick = await join('customer', NEW_FARM);
    await buy(quick, [{ productId: apple.id, quantity: 1 }], NEW_FARM);
    await slow.page.getByRole('button', { name: /^Order for/ }).click();

    await expect(slow.page.getByRole('alert').first()).toBeVisible();
    await expect(slow.page.getByText('Something in your basket cannot be delivered.')).toBeVisible();
    await expect(slow.page.getByRole('button', { name: /^Order/ })).toBeDisabled();
    await expect(slow.page.getByLabel('Street and number')).toHaveValue('99 Example Avenue');
    await slow.page.getByRole('link', { name: 'Look at the basket' }).click();
    await slow.page.getByRole('button', { name: `Remove ${apple.name}` }).click();
    await expect(slow.page.getByRole('heading', { name: 'Your basket is empty' })).toBeVisible();
    expect((await slow.api.orders({})).total).toBe(0);
  });

  test('the shelf runs empty while the form is open, and the new ways appear', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 5, 'Gold Coast': 1 } });
    const { page } = await join('customer', SURFERS);
    await addTo(page, apple);
    await page.goto('/checkout');
    await chooseTime(page);
    await expect(page.getByRole('radiogroup', { name: /^Not everything/ })).toBeHidden();

    const neighbour = await join('customer', SURFERS);
    await buy(neighbour, [{ productId: apple.id, quantity: 1 }], SURFERS);
    await page.getByRole('button', { name: /^Order for/ }).click();
    const ways = page.getByRole('radiogroup', { name: 'Not everything is in Gold Coast today' });
    await expect(ways.getByRole('radio')).toHaveCount(2);
    for (const way of await ways.getByRole('radio').all()) await expect(way).not.toBeChecked();
  });
});
