import { randomUUID } from 'node:crypto';
import type { Locator, Page } from '@playwright/test';
import type { Api, BasketItem, Destination } from '@/api/endpoints';
import type { DeliveryDay, Order, Product } from '@/api/schemas';
import type { Actor } from './test';
import { addressAt, expect, type Home } from './test';

type Staff = { farmer: Actor; employee: Actor };
type Wish = { stock: Record<string, number>; bulk?: { from: number; farmCents: number } };

/** A product that only this test knows, approved and counted into the named warehouses. */
export async function sell({ farmer, employee }: Staff, { stock, bulk }: Wish): Promise<Product> {
  const name = `Test Apple ${randomUUID().slice(0, 8)}`;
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

/** A day far enough away that no other test books it full. */
export function lateTime(days: DeliveryDay[]) {
  for (const { day, windows } of days.toReversed()) {
    const free = windows.find(({ open }) => open);
    if (free) return { day, window: free.window };
  }
  throw new Error('No free delivery time');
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
    delivery: lateTime(way.days),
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

/** Takes the first time that is free, on whichever day that is. */
export async function chooseTime(page: Page) {
  const times = page.getByRole('radiogroup', { name: 'When do we come?' });
  await times.getByRole('radio', { disabled: false }).first().check();
}

export const addTo = async (page: Page, product: Pick<Product, 'id' | 'name'>) => {
  await page.goto(`/products/${product.id}`);
  await page.getByRole('button', { name: 'Add to basket' }).click();
  await expect(page.getByRole('group', { name: `Quantity of ${product.name}` })).toBeVisible();
};
