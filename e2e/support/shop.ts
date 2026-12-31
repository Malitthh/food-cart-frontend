import { randomUUID } from 'node:crypto';
import type { Locator, Page } from '@playwright/test';
import type { Api, BasketItem, Destination } from '@/api/endpoints';
import type { DeliveryDay, Order, Product } from '@/api/schemas';
import type { Actor } from './test';
import { addressAt, expect, type Home, test } from './test';

type Staff = { farmer: Actor; employee: Actor };
type Wish = {
  stock: Record<string, number>;
  bulk?: { from: number; farmCents: number };
  name?: string;
};

/** A product that only this test knows, approved and counted into the named warehouses. */
export async function sell({ farmer, employee }: Staff, wish: Wish): Promise<Product> {
  const { stock, bulk } = wish;
  const name = `${wish.name ?? 'Test Apple'} ${randomUUID().slice(0, 8)}`;
  await farmer.api.addProduct({
    name,
    description: 'An apple that one test buys.',
    category: 'fruit',
    unit: '1 kg',
    farmCents: 400,
    lowStockAt: 1,
    image: 'apple',
    bulk: bulk ?? null,
  });
  const [own] = (await farmer.api.ownProducts({ q: name })).data;
  if (!own) throw new Error(`The farmer does not see ${name}`);
  await employee.api.approveProduct(own.id);
  for (const { id, name: warehouse } of await employee.api.staffWarehouses()) {
    const change = stock[warehouse];
    if (change) await employee.api.changeStock(own.id, { warehouseId: id, change, reason: 'For a test' });
  }
  return employee.api.product(own.id);
}

/** Any product of the demo that is on the shelf. The tests must not know its name: names change. */
export async function anyProduct(api: Api): Promise<Product> {
  const [product] = (await api.products({ category: 'fruit', inStock: true })).data;
  if (!product) throw new Error('The demo has no fruit');
  return product;
}

/**
 * A delivery time has few places. Each worker has a day of its own, or one test takes the last place of another.
 * It counts from the end, because all lists have the same last day, and far homes have a later first one.
 */
const ownDay = (days: number) => days - 1 - (test.info().parallelIndex % (days - 1));

function freeTime(days: DeliveryDay[]) {
  const own = days[ownDay(days.length)];
  const free = own?.windows.find(({ open }) => open);
  if (!own || !free) throw new Error('No free delivery time');
  return { day: own.day, window: free.window };
}

/** Buys without the screens, for tests that are about what happens after it. */
export async function buy({ api }: Actor, items: BasketItem[], home: Home): Promise<Order> {
  const to: Destination = home;
  const [way] = (await api.quote(items, to)).ways;
  if (!way) throw new Error('Nobody can bring this');
  const order = {
    items,
    expectedCents: way.totalCents,
    address: addressAt(home),
    delivery: freeTime(way.days),
    way: { kind: way.kind, warehouseId: way.warehouse.id, fromId: way.from?.id ?? null },
  };
  return api.placeOrder(order, randomUUID());
}

export async function choosePlace(page: Page, label: string, { city, postalCode }: Home) {
  await page.getByRole('combobox', { name: label }).fill(postalCode);
  await page.getByRole('option', { name: city }).click();
}

/** "$13.90", as the button says it. The button rests while the shop asks for the price. */
export async function totalOn(button: Locator) {
  await expect(button).toBeEnabled();
  return (await button.innerText()).match(/\$[\d.]+/)?.[0] ?? 'no total';
}

/** The first free time on the day of this worker. */
export async function chooseTime(page: Page) {
  const times = page.getByRole('radiogroup', { name: 'When do we come?' });
  const days = times.getByRole('tab');
  await days.nth(ownDay(await days.count())).click();
  await times.getByRole('radio', { disabled: false }).first().check();
}

export const addTo = async (page: Page, product: Pick<Product, 'id' | 'name'>) => {
  await page.goto(`/products/${product.id}`);
  await page.getByRole('button', { name: 'Add to basket' }).click();
  await expect(page.getByRole('group', { name: `Quantity of ${product.name}` })).toBeVisible();
};
