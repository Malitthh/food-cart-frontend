import { formatMoney, withShare } from '@/lib/money';
import { choosePlace } from './support/shop';
import { expect, NEW_FARM, test } from './support/test';

test.describe('R5, R4 from the farm to the shelf', () => {
  test('a new farm offers food, the office checks and counts it, a customer sees it', async ({
    open,
    join,
  }) => {
    const { page, api } = await join('farmer');
    const { sharePercent } = await api.terms();
    const name = `Test Pear ${Date.now()}`;
    await page.goto('/farm/profile');
    await page.getByLabel('Name of the farm').fill('Creek Bend Farm');
    await choosePlace(page, 'Town or postcode', { city: 'Gatton', postalCode: '4343' });
    await page.getByLabel('Your story').fill('Pears from old trees beside the creek, picked by hand.');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page).toHaveURL(/farm\/products\/new$/);
    await page.getByLabel('Name', { exact: true }).fill(name);
    await page.getByLabel('Description').fill('Firm and sweet, and good for a week.');
    await page.getByLabel('Category').selectOption({ label: 'Fruit' });
    await page.getByLabel('Sold as').fill('1 kg');
    await page.getByLabel('What you get, in dollars').fill('4.10');
    const shown = formatMoney(withShare(410, sharePercent));
    await expect(page.getByLabel('What you get, in dollars')).toHaveAccessibleDescription(
      new RegExp(`\\${shown}`),
    );
    await page.getByLabel('Warn me at').fill('5');
    await page.getByLabel('Picture').selectOption({ label: 'Pear' });
    await page.getByRole('button', { name: 'Add product' }).click();
    await expect(page).toHaveURL(/farm\/products$/);

    const office = await open('employee');
    await office.page.goto('/office/products');
    await office.page.getByRole('button', { name: `Approve ${name}` }).click();
    await expect(office.page.getByRole('status').filter({ hasText: name })).toBeVisible();

    await page.goto('/farm/deliveries/new');
    await page.getByLabel('To which warehouse?').selectOption({ label: 'Brisbane, Rocklea' });
    await page.getByLabel(name).fill('30');
    await expect(page.getByText('1 product, 30 packs, 30 kg')).toBeVisible();
    await page.getByRole('button', { name: 'Tell the warehouse' }).click();
    await expect(page).toHaveURL(/farm\/deliveries/);
    const [load] = (await api.ownDeliveries({})).data;

    await office.page.goto('/office/transfers?status=on-the-way&pageSize=48');
    await office.page.getByRole('button', { name: `Receive ${load?.number}` }).click();
    await office.page.getByLabel(`${name}, 1 kg`).fill('28');
    await office.page.getByRole('button', { name: 'Put it on the shelf' }).click();
    await expect(office.page.getByRole('button', { name: `Receive ${load?.number}` })).toBeHidden();

    const customer = await join('customer', NEW_FARM);
    await customer.page.goto(`/products?q=${encodeURIComponent(name)}`);
    const tile = customer.page.getByRole('article').filter({ hasText: name });
    await expect(tile).toContainText(shown);
    await expect(tile).toContainText('Creek Bend Farm');
    await expect(tile).toContainText('In stock');
    // 28 are there. The shop learns only that there are 10 or more.
    expect((await customer.api.products({ q: name })).data[0]?.stock).toBe(10);
  });

  test('a rejected product comes back with the reason', async ({ open }) => {
    const farmer = await open('farmer');
    const office = await open('employee');
    const name = `Test Plum ${Date.now()}`;
    await farmer.api.addProduct({
      name,
      description: 'A plum that is not good enough yet.',
      category: 'fruit',
      unit: '1 kg',
      farmCents: 300,
      lowStockAt: 1,
      image: 'basket',
      bulk: null,
    });
    await office.page.goto('/office/products');
    await office.page.getByRole('button', { name: `Reject ${name}` }).click();
    await office.page.getByLabel('What should the farmer change?').fill('Please say where it grows.');
    await office.page.getByRole('button', { name: 'Reject', exact: true }).click();
    await expect(office.page.getByRole('button', { name: `Reject ${name}` })).toBeHidden();
    await farmer.page.goto(`/farm/products?q=${encodeURIComponent(name)}`);
    await expect(farmer.page.getByText('Please say where it grows.')).toBeVisible();
  });

  test('the admin pays a farm, and the farmer sees it', async ({ open }) => {
    const farmer = await open('farmer');
    const admin = await open('admin');
    const { unpaidCents, paidCents } = await farmer.api.earnings();
    const due = (await admin.api.openPayouts()).find(({ farm }) => farm.name === 'Hillside Farm');
    expect(due?.unpaidCents).toBe(unpaidCents);
    const payCents = due?.payCents ?? 0;
    expect(payCents).toBe(unpaidCents + (due?.bonusCents ?? 0));
    await admin.page.goto('/admin/payouts');
    await admin.page.getByRole('button', { name: 'Record payout, Hillside Farm' }).click();
    await expect(admin.page.getByRole('dialog')).toContainText(formatMoney(payCents));
    await admin.page.getByRole('button', { name: 'Yes, it is paid' }).click();
    await expect(admin.page.getByRole('button', { name: 'Record payout, Hillside Farm' })).toBeHidden();
    const after = await farmer.api.earnings();
    expect(after.unpaidCents).toBe(0);
    expect(after.paidCents).toBe(paidCents + payCents);
    await farmer.page.goto('/farm/earnings');
    await expect(farmer.page.getByText(formatMoney(after.paidCents)).first()).toBeVisible();
  });
});
