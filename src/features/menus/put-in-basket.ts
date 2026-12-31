import { api } from '@/api/browser';
import type { MenuBasket } from '@/api/schemas';
import { type BasketLine, basket, joinMeals, type PlannedMeal } from '@/features/basket/store';

type Raise = { lines: BasketLine[]; news: string };

/** What the basket needs on top. Food that is there already counts, so nothing is bought twice. */
export function raiseTo(items: MenuBasket['items'], old: BasketLine[]): Raise {
  const had = new Map(old.map(({ productId, quantity }) => [productId, quantity]));
  const short = items.filter(({ product, quantity }) => quantity > (had.get(product.id) ?? 0));
  const raised = short.filter(({ product }) => had.has(product.id));
  const isNew = short.length - raised.length;
  const words = [
    isNew > 0 && `${isNew} ${isNew === 1 ? 'product is' : 'products are'} new in your basket.`,
    ...raised.map(
      ({ product, quantity }) => `${product.name}: now ${quantity}, you had ${had.get(product.id)}.`,
    ),
  ].filter(Boolean);
  return {
    lines: short.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
      seenCents: product.priceCents,
    })),
    news: words.join(' ') || 'Your basket already has everything for this menu.',
  };
}

/** What nobody wants for any of the dishes stays out. */
export const wantedOf = (items: MenuBasket['items'], meals: Pick<PlannedMeal, 'foods'>[]) =>
  items.filter(({ product }) =>
    meals.some(({ foods }) => !foods || foods.includes(product.food ?? product.id)),
  );

/** Counts the dishes that are in the basket already too: two half onions are one onion. */
export async function putMenuInBasket(meals: PlannedMeal[], at: string | null): Promise<string> {
  const { lines: old, meals: before } = basket.read();
  const all = joinMeals(before, meals);
  const needs = await api.menuBasket(
    all.map(({ recipeId, people, portion }) => ({ recipeId, people, portion })),
    at,
  );
  const { lines, news } = raiseTo(wantedOf(needs.items, all), old);
  basket.addMenu(lines, all);
  return news;
}
