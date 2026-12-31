import { formatMoney } from '@/lib/money';
import { addTo, buy, choosePlace, chooseTime, sell } from './support/shop';
import { emailOf, expect, NEW_FARM, PASSWORD, test } from './support/test';

test.describe('R1, R2 buying food', () => {
  test('a guest finds food, joins at the checkout and gets what the screen said', async ({ open }) => {
    const { page, api } = await open('guest');
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Search the shop' }).fill('full cream');
    await page.getByRole('option', { name: /Full Cream Milk/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Full Cream Milk');
    await page.getByRole('button', { name: 'Add to basket' }).click();
    await page.getByRole('button', { name: 'One more' }).click();

    await page.getByRole('button', { name: 'Basket, 2 items' }).click();
    const sheet = page.getByRole('dialog', { name: 'Your basket' });
    await sheet.getByRole('button', { name: 'Choose your suburb' }).click();
    await choosePlace(page, 'Suburb or postcode', NEW_FARM);
    await expect(sheet.getByRole('definition').last()).toBeVisible();
    await sheet.getByRole('link', { name: 'Go to checkout' }).click();

    await expect(page).toHaveURL(/sign-in\?next=%2Fcheckout/);
    await page.getByRole('link', { name: 'Create an account' }).click();
    await page.getByLabel('Your name').fill('Harriet Cole');
    await page.getByLabel('Email').fill(emailOf(`harriet-${Date.now()}`));
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByRole('heading', { name: 'When do we come?' })).toBeVisible();
    await page.getByLabel('Mobile').fill('0491 570 156');
    await page.getByLabel('Street and number').fill('12 Example Lane');
    await chooseTime(page);
    const order = page.getByRole('button', { name: /^Order for/ });
    const total = (await order.innerText()).match(/\$[\d.]+/)?.[0] ?? 'no total';
    await order.click();

    await expect(page.getByRole('heading', { name: 'Thank you, Harriet' })).toBeVisible();
    await expect(page.getByText(`${total} in cash at the door`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Basket, 0 items' })).toBeVisible();
    const [saved] = (await api.orders({})).data;
    expect(saved?.items.map(({ name, quantity }) => ({ name, quantity }))).toEqual([
      { name: 'Full Cream Milk', quantity: 2 },
    ]);
    expect(formatMoney(saved?.totalCents ?? 0)).toBe(total);
  });

  test('pressing the button twice buys once', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 5 } });
    const { page, api } = await join('customer', NEW_FARM);
    await addTo(page, apple);
    await page.goto('/checkout');
    await chooseTime(page);
    await page.getByRole('button', { name: /^Order for/ }).dblclick();
    await expect(page.getByRole('heading', { name: /^Thank you/ })).toBeVisible();
    expect((await api.orders({})).total).toBe(1);
  });

  test('a mistake in the form is shown at its field, and nothing is lost', async ({ join }) => {
    const { page, api } = await join('customer');
    const [apple] = (await api.products({ q: 'apple', inStock: true })).data;
    if (!apple) throw new Error('The demo has no apple');
    await addTo(page, apple);
    await page.goto('/checkout');
    await page.getByLabel('Mobile').fill('12');
    await page.getByRole('button', { name: /^Order/ }).click();
    await expect(page.getByLabel('Mobile')).toBeFocused();
    await expect(page.getByLabel('Mobile')).toHaveAccessibleDescription(/9 to 15 digits/);
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Grace Miller');
  });

  test('an order can be cancelled until packing starts', async ({ open, join }) => {
    const employee = await open('employee');
    const staff = { farmer: await open('farmer'), employee };
    const apple = await sell(staff, { stock: { Brisbane: 5 } });
    const customer = await join('customer', NEW_FARM);
    const items = [{ productId: apple.id, quantity: 1 }];
    const [first, second] = [await buy(customer, items, NEW_FARM), await buy(customer, items, NEW_FARM)];

    await customer.page.goto(`/orders/${first.id}`);
    await customer.page.getByRole('button', { name: 'Cancel this order' }).click();
    await customer.page.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(customer.page.getByRole('heading', { name: 'This order was cancelled' })).toBeVisible();

    await employee.api.moveOrder(second.id, 'processing');
    await customer.page.goto(`/orders/${second.id}`);
    await expect(customer.page.getByRole('heading', { name: 'We are packing your order' })).toBeVisible();
    await expect(customer.page.getByRole('button', { name: 'Cancel this order' })).toBeHidden();
  });

  test('a restaurant pays the bulk price from the right number on', async ({ open, join }) => {
    const staff = { farmer: await open('farmer'), employee: await open('employee') };
    const apple = await sell(staff, { stock: { Brisbane: 60 }, bulk: { from: 10, farmCents: 300 } });
    const { page, api } = await join('restaurant');
    await page.goto('/business');
    await page.getByLabel('Name of the business').fill('The Corner Table');
    await page.getByLabel('ABN').fill('51 824 753 556');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status').filter({ hasText: /saved/i })).toBeVisible();
    await api.saveProfile({
      address: {
        name: 'Jack Turner',
        phone: '0491 570 156',
        line1: '1 Example Lane',
        line2: '',
        ...NEW_FARM,
      },
    });

    await addTo(page, apple);
    const amount = page.getByRole('textbox', { name: `Quantity of ${apple.name}` });
    await amount.fill('9');
    await amount.press('Enter');
    await page.goto('/basket');
    const line = page.getByRole('main').getByRole('listitem').filter({ hasText: apple.name });
    await expect(line).toContainText(`${formatMoney(apple.bulk?.priceCents ?? 0)} each from 10`);
    await line.getByRole('button', { name: 'One more' }).click();
    await expect(line).toContainText('Bulk price. You save');

    await page.goto('/checkout');
    await page.getByLabel('Your reference').fill('Kitchen 7');
    await chooseTime(page);
    await page.getByRole('button', { name: /^Order for/ }).click();
    await expect(page.getByText('Your reference: Kitchen 7')).toBeVisible();
    await expect(page.getByText(`10 × 1 kg, ${formatMoney(apple.bulk?.priceCents ?? 0)} each`)).toBeVisible();
  });
});
