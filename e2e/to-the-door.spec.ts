import { buy, sell } from './support/shop';
import { expect, NEW_FARM, test } from './support/test';

test.describe('R4 from the warehouse to the door', () => {
  test('the office accepts an order and plans a run that the driver sees', async ({ open, join }) => {
    const office = await open('employee');
    const apple = await sell({ farmer: await open('farmer'), employee: office }, { stock: { Brisbane: 5 } });
    const customer = await join('customer', NEW_FARM);
    const order = await buy(customer, [{ productId: apple.id, quantity: 1 }], NEW_FARM);

    await office.page.goto(`/office/orders/${order.id}`);
    await office.page.getByRole('button', { name: /^Accept/ }).click();
    await expect(office.page.getByRole('button', { name: /^Accept/ })).toBeHidden();

    await office.page.goto('/office/runs/new');
    const group = office.page.getByRole('region').filter({ hasText: order.number });
    // Another test may have an order for the same hours. It stays where it is.
    for (const other of await group.getByRole('listitem').filter({ hasNotText: order.number }).all())
      await other.getByRole('checkbox').uncheck();
    await expect(group.getByRole('status')).toContainText('1 order needs');
    await group.getByLabel('Driver').selectOption({ label: 'Chloe Hughes' });
    // The first vehicle of the demo already has a run tomorrow.
    await group.getByLabel('Vehicle').selectOption({ index: 3 });
    await group.getByRole('button', { name: 'Plan this run' }).click();
    await expect(office.page).toHaveURL(/office\/runs\/(?!new)/);
    await expect(office.page.getByText(order.number).first()).toBeVisible();
    expect((await office.api.staffOrder(order.id)).onRun).toBe(true);
  });

  test('the driver brings the food, takes the cash, and the customer sees it', async ({ open }) => {
    const driver = await open('driver');
    const office = await open('employee');
    await driver.page.goto('/drive');
    await driver.page.getByRole('link', { name: /On the road/ }).click();
    const next = driver.page.getByRole('region').filter({ hasText: /^Stop \d of \d/ });
    const number = await next.getByRole('heading', { level: 3 }).first().innerText();
    await expect(next.getByText(/^Take \$[\d.]+ in cash$/)).toBeVisible();
    await next.getByRole('button', { name: 'Delivered' }).click();
    await driver.page.getByRole('button', { name: 'Yes, delivered' }).click();
    await expect(next.getByRole('heading', { level: 3, name: number })).toBeHidden();
    const [order] = (await office.api.staffOrders({ q: number })).data;
    expect(order?.status).toBe('delivered');
  });

  test('a customer who watches the order hears that it is being packed', async ({ open, join }) => {
    const office = await open('employee');
    const apple = await sell({ farmer: await open('farmer'), employee: office }, { stock: { Brisbane: 5 } });
    const customer = await join('customer', NEW_FARM);
    const order = await buy(customer, [{ productId: apple.id, quantity: 1 }], NEW_FARM);
    await customer.page.clock.install();
    await customer.page.goto(`/orders/${order.id}`);
    await expect(customer.page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
    await office.api.moveOrder(order.id, 'processing');
    await customer.page.clock.runFor('00:20');
    await expect(customer.page.getByRole('heading', { name: 'We are packing your order' })).toBeVisible();
    await expect(
      customer.page.getByRole('status').filter({ hasText: 'We are packing your order' }),
    ).toBeAttached();
  });
});
