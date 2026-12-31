import type { MenuBasket, Recipe } from '@/api/schemas';
import type { Basket, PlannedMeal } from '@/features/basket/store';
import type { Menu } from './store';

type Item = MenuBasket['items'][number];
type Dish = Pick<Recipe, 'id' | 'ingredients'>;
export type Choice = Item & { food: string; isIn: boolean };

const needs = ({ ingredients }: Dish, food: string) => ingredients.some((entry) => entry.food === food);

/** Everything is chosen at first. What somebody has at home stays out until a dish is added that needs it too. */
export function chooseFrom(items: Item[], dishes: Dish[], leftOut: Menu['leftOut']): Choice[] {
  return items.map((item) => {
    const food = item.product.food ?? item.product.id;
    const before = leftOut[food];
    const isNewlyNeeded = dishes.some((dish) => !before?.includes(dish.id) && needs(dish, food));
    return { ...item, food, isIn: !before || isNewlyNeeded };
  });
}

export const totalOf = (choices: Choice[]) =>
  choices.reduce((sum, { isIn, product, quantity }) => sum + (isIn ? product.priceCents * quantity : 0), 0);

/** The food of one dish that should come. It goes into the basket with the dish, so a later one respects it. */
export const foodsOf = (dish: Dish, choices: Choice[]) =>
  dish.ingredients
    .map(({ food }) => food)
    .filter((food) => !choices.some((choice) => choice.food === food && !choice.isIn));

/** The basket holds this very menu: the same people, portion and ticks, and nothing was taken out since. */
export function isInBasket(
  meals: PlannedMeal[],
  choices: Choice[],
  { lines, meals: before }: Basket,
): boolean {
  const isSame = (meal: PlannedMeal) => {
    const old = before.find(({ recipeId }) => recipeId === meal.recipeId);
    const foods = new Set(old?.foods);
    return (
      old?.people === meal.people &&
      old.portion === meal.portion &&
      foods.size === meal.foods?.length &&
      meal.foods.every((food) => foods.has(food))
    );
  };
  const isThere = ({ product, quantity }: Choice) =>
    lines.some((line) => line.productId === product.id && line.quantity >= quantity);
  return meals.length > 0 && meals.every(isSame) && choices.every((one) => !one.isIn || isThere(one));
}
