import { z } from 'zod';
import { PORTIONS } from '@/api/schemas';
import { MAX_PEOPLE } from '@/lib/amounts';
import { createLocalStore } from '@/lib/local-store';

/** Breakfast, lunch and dinner for four days. The back end takes no more. */
export const MOST_DISHES = 12;

/** One number of people and one portion for the whole menu: that is how a family plans. */
const menu = z.object({
  recipeIds: z.array(z.string()).max(MOST_DISHES),
  people: z.int().min(1).max(MAX_PEOPLE),
  portion: z.enum(PORTIONS),
});
export type Menu = z.infer<typeof menu>;

const EMPTY: Menu = { recipeIds: [], people: 2, portion: 'normal' };

export function readMenu(text: string | null): Menu {
  try {
    return menu.parse(JSON.parse(text ?? ''));
  } catch {
    return EMPTY;
  }
}

const store = createLocalStore('shop.menu', readMenu);
export const useMenu = store.use;
export const forgetMenu = store.clear;
export const changeMenu = (change: Partial<Menu>) => store.set({ ...store.get(), ...change });

export function toggleDish(id: string) {
  const { recipeIds } = store.get();
  const isIn = recipeIds.includes(id);
  if (!isIn && recipeIds.length >= MOST_DISHES) return;
  changeMenu({ recipeIds: isIn ? recipeIds.filter((entry) => entry !== id) : [...recipeIds, id] });
}
