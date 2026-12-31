import { z } from 'zod';
import { type Meal, meal, type Role } from '@/api/schemas';
import { createLocalStore } from '@/lib/local-store';

/** The most of one product that the back end takes from a restaurant. */
const MAX_QUANTITY = 500;
const MAX_FOR_HOMES = 50;
export const maxPerLine = (role: Role | undefined) => (role === 'restaurant' ? MAX_QUANTITY : MAX_FOR_HOMES);

const line = z.object({
  productId: z.string(),
  quantity: z.int().positive(),
  /** The price the customer saw. Comparing it with today's price lets us say that it changed. */
  seenCents: z.int(),
});
/** A dish that some of the food is for. Its name is here, so the basket can show it without a question. */
const plannedMeal = meal.extend({ name: z.string() });
const stored = z.object({
  lines: z.array(z.unknown()),
  /** Names one try to buy exactly these lines, so a double click or a lost answer never buys twice. */
  orderKey: z.string(),
  meals: z.array(plannedMeal).catch([]),
});

export type BasketLine = z.infer<typeof line>;
export type PlannedMeal = z.infer<typeof plannedMeal>;
export type Basket = { lines: BasketLine[]; orderKey: string; meals: PlannedMeal[] };

const EMPTY: Basket = { lines: [], orderKey: '', meals: [] };

export function readBasket(text: string | null): Basket {
  try {
    const { lines, ...rest } = stored.parse(JSON.parse(text ?? ''));
    return { lines: lines.map((entry) => line.safeParse(entry).data).filter((entry) => !!entry), ...rest };
  } catch {
    return EMPTY;
  }
}

export function withQuantity(lines: BasketLine[], productId: string, quantity: number, seenCents: number) {
  const allowed = Math.min(quantity, MAX_QUANTITY);
  if (allowed <= 0) return lines.filter((entry) => entry.productId !== productId);
  if (!lines.some((entry) => entry.productId === productId)) {
    return [...lines, { productId, quantity: allowed, seenCents }];
  }
  return lines.map((entry) =>
    entry.productId === productId ? { ...entry, quantity: allowed, seenCents } : entry,
  );
}

/** The dishes of the basket and those of a new menu. A dish that is in both counts once, as in the new one. */
export const joinMeals = <T extends Meal>(old: T[], next: T[]) => [
  ...old.filter(({ recipeId }) => !next.some((entry) => entry.recipeId === recipeId)),
  ...next,
];

// randomUUID needs https, and a phone on the same wifi opens the dev server without it.
const newKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16)).join('');

const store = createLocalStore('shop.basket', readBasket);
const save = (lines: BasketLine[], meals = store.get().meals) =>
  store.set({ lines, orderKey: newKey(), meals: lines.length === 0 ? [] : meals });
const setAll = (more: BasketLine[]) =>
  more.reduce(
    (lines, { productId, quantity, seenCents }) => withQuantity(lines, productId, quantity, seenCents),
    store.get().lines,
  );

/** The basket lives in this browser. It holds ids and quantities; names and prices always come from the back end. */
export const basket = {
  read: store.get,
  set: (productId: string, quantity: number, seenCents: number) =>
    save(withQuantity(store.get().lines, productId, quantity, seenCents)),
  add: (more: BasketLine[]) => save(setAll(more)),
  addMenu: (more: BasketLine[], meals: PlannedMeal[]) => save(setAll(more), meals),
  empty: () => save([]),
  forget: store.clear,
};

export const useBasket = store.use;
export const countOf = (lines: BasketLine[]) => lines.reduce((sum, entry) => sum + entry.quantity, 0);
