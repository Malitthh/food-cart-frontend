import type { Category } from '@/api/schemas';

const listOf = (names: string | undefined) => (names ?? '').split(',').filter(Boolean);

/** The photographs of food in public/pictures. Their names are the keys of the back end. */
export const PICTURES = listOf(process.env.PICTURES);

/** The photographs of dishes in public/pictures/dishes. Their names are the ids of the recipes. */
export const DISHES = listOf(process.env.DISHES);

/** What the back end stores for a product without a photograph. */
export const NO_PICTURE = 'basket';

export const pictureOf = (key: string) => `/pictures/${DISHES.includes(key) ? 'dishes/' : ''}${key}.webp`;
export const hasPicture = (key: string) => PICTURES.includes(key) || DISHES.includes(key);

/** For the first page, where people look before they read. The order stays the same apart from that. */
export const photosFirst = <T extends { image: string }>(products: T[]): T[] =>
  products.toSorted((a, b) => Number(hasPicture(b.image)) - Number(hasPicture(a.image)));

/** A line of an order knows its picture and not its category. This helps until the photo is there. */
const CATEGORIES_OF: Record<string, Category> = {
  'brown-rice': 'grains-flour',
  'wholemeal-flour': 'grains-flour',
  prawns: 'fish',
  'white-fish-fillet': 'fish',
  'lamb-chops': 'meat',
  'beef-mince': 'meat',
  turmeric: 'spices',
  paprika: 'spices',
  cumin: 'spices',
  'curry-powder': 'spices',
};

export const signFor = (key: string, category?: Category): Category | typeof NO_PICTURE =>
  category ?? CATEGORIES_OF[key] ?? NO_PICTURE;

/** "sweet-corn" -> "Sweet corn". */
export const pictureName = (key: string) =>
  key === NO_PICTURE ? 'No picture yet' : key.charAt(0).toUpperCase() + key.slice(1).replaceAll('-', ' ');
