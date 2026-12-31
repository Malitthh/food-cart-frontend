import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import type { Meal, Recipe, RecipeInList } from '@/api/schemas';
import { basket } from '@/features/basket/store';
import { Planner } from '@/features/menus/planner';
import { changeMenu, forgetMenu } from '@/features/menus/store';
import { makeNeed, NUTRITION } from '../support/make';

/** Grams for one person, and packs of 400 g for $4.50 each: easy to count in the head. */
const DISHES: Record<string, Record<string, number>> = {
  soup: { onion: 150, carrot: 100 },
  curry: { onion: 150, rice: 200 },
};
const PACK = 400;

const dish = (id: string) =>
  ({
    id,
    name: id,
    meal: 'dinner',
    image: id,
    minutes: 20,
    summary: 'Good.',
    vegetarian: true,
    kcal: 400,
    costCents: 300,
    eatingOut: { cents: 2000, dish: 'A pub meal', source: 'A newspaper', url: 'https://news.example/a' },
  }) as RecipeInList;

function answerFor(meals: Meal[]) {
  const needed = new Map<string, number>();
  for (const { recipeId, people } of meals)
    for (const [food, grams] of Object.entries(DISHES[recipeId] ?? {}))
      needed.set(food, (needed.get(food) ?? 0) + grams * people);
  const items = [...needed].map(([food, grams]) =>
    makeNeed({ id: `p-${food}`, name: food, food, unit: '400 g' }, Math.ceil(grams / PACK)),
  );
  const goodsCents = items.reduce((sum, { quantity }) => sum + quantity * 450, 0);
  return {
    items,
    missing: [],
    atHome: [],
    goodsCents,
    costCents: 900,
    eatingOutCents: 4000,
    savedCents: 3100,
  };
}

beforeEach(() => {
  forgetMenu();
  basket.empty();
  vi.spyOn(api, 'menuBasket').mockImplementation(async (meals) => answerFor(meals));
  vi.spyOn(api, 'recipe').mockImplementation(
    async (id) =>
      ({
        ...dish(id),
        nutrition: NUTRITION,
        ingredients: Object.keys(DISHES[id] ?? {}).map((food) => ({ food })),
      }) as Recipe,
  );
});

const show = (people = 2) => {
  changeMenu({ people });
  render(<Planner dishes={['soup', 'curry'].map(dish)} isVegetarian={false} shelf={null} filter={null} />);
};
const add = (name: string) => userEvent.click(screen.getByRole('button', { name: `Add to menu, ${name}` }));
const panel = () => within(screen.getByRole('region', { name: 'Your menu' }));
const tick = async (food: string) =>
  userEvent.click(await panel().findByRole('checkbox', { name: new RegExp(food) }));
const put = async (name: string) => {
  const button = await panel().findByRole('button', { name });
  await waitFor(() => expect(button).toBeEnabled());
  await userEvent.click(button);
};
const inBasket = () =>
  Object.fromEntries(basket.read().lines.map(({ productId, quantity }) => [productId.slice(2), quantity]));

describe('R8 from a menu to the basket', () => {
  it.each([
    [1, { onion: 1, carrot: 1 }, '$9.00'],
    [4, { onion: 2, carrot: 1 }, '$13.50'],
  ])('brings the right packs for %i', async (people, packs, total) => {
    show(people);
    await add('soup');
    expect((await panel().findByText(/^Food for/)).parentElement).toHaveTextContent(total);
    expect(panel().getByText('Nothing is in your basket yet.')).toBeInTheDocument();
    expect(inBasket()).toEqual({});
    await put('Add 2 products to the basket');
    await waitFor(() => expect(inBasket()).toEqual(packs));
    expect(panel().queryByText('Nothing is in your basket yet.')).toBeNull();
  });

  it('adds up what two dishes share', async () => {
    show();
    await add('soup');
    await add('curry');
    // 300 g for each dish: one pack alone, two packs for both.
    await put('Add 3 products to the basket');
    await waitFor(() => expect(inBasket()).toEqual({ onion: 2, carrot: 1, rice: 1 }));
    expect(panel().getByRole('link', { name: 'See the basket' })).toHaveFocus();
  });

  it('adds it once for a double click, and then shows the way to the basket', async () => {
    show();
    await add('soup');
    const button = await panel().findByRole('button', { name: 'Add 2 products to the basket' });
    await waitFor(() => expect(button).toBeEnabled());
    await userEvent.dblClick(button);
    expect(await panel().findByText('In your basket')).toBeInTheDocument();
    expect(inBasket()).toEqual({ onion: 1, carrot: 1 });
    expect(panel().queryByRole('button', { name: /to the basket$/ })).toBeNull();
  });

  it.each([
    ['another dish', () => add('curry'), { onion: 2, carrot: 1, rice: 1 }],
    [
      'more people',
      () => userEvent.click(screen.getByRole('button', { name: 'One person more' })),
      { onion: 2, carrot: 1 },
    ],
    [
      'fewer people, who need the same packs',
      () => userEvent.click(screen.getByRole('button', { name: 'One person less' })),
      { onion: 1, carrot: 1 },
    ],
    [
      'a larger portion',
      () => userEvent.click(screen.getByRole('radio', { name: 'Large' })),
      { onion: 1, carrot: 1 },
    ],
    ['a tick', () => tick('carrot'), { onion: 1, carrot: 1 }],
    [
      'food taken out of the basket',
      async () => act(() => basket.set('p-carrot', 0, 450)),
      { onion: 1, carrot: 1 },
    ],
  ])('offers it again after %s, and adds only what is missing', async (_, change, packs) => {
    show();
    await add('soup');
    await put('Add 2 products to the basket');
    expect(await panel().findByText('In your basket')).toBeInTheDocument();
    await change();
    const again = await panel().findByRole('button', { name: /^Add \d products? to the basket$/ });
    expect(panel().queryByText('In your basket')).toBeNull();
    await waitFor(() => expect(again).toBeEnabled());
    await userEvent.click(again);
    expect(await panel().findByText('In your basket')).toBeInTheDocument();
    expect(inBasket()).toEqual(packs);
  });

  it('leaves out what somebody has at home, in the number, the sum and the basket', async () => {
    show();
    await add('soup');
    await tick('carrot');
    expect(panel().getByRole('checkbox', { name: /carrot/ })).not.toBeChecked();
    expect(screen.getByRole('link', { name: /Your menu, 1 dish/ })).toHaveTextContent('$4.50');
    await put('Add 1 product to the basket');
    await waitFor(() => expect(inBasket()).toEqual({ onion: 1 }));
    await tick('onion');
    expect(panel().getByRole('button', { name: 'Choose a product' })).toBeDisabled();
  });

  it('keeps it out when another dish comes, unless that one needs it too', async () => {
    show();
    await add('soup');
    await tick('carrot');
    await tick('onion');
    await add('curry');
    await waitFor(() => expect(panel().getByRole('checkbox', { name: /onion/ })).toBeChecked());
    expect(panel().getByRole('checkbox', { name: /carrot/ })).not.toBeChecked();
    await put('Add 2 products to the basket');
    await waitFor(() => expect(inBasket()).toEqual({ onion: 2, rice: 1 }));
  });

  it('remembers it for a dish that is in the basket already, when the menu is a new one', async () => {
    show();
    await add('soup');
    await tick('carrot');
    await put('Add 1 product to the basket');
    await waitFor(() => expect(inBasket()).toEqual({ onion: 1 }));
    await userEvent.click(panel().getByRole('button', { name: 'Take soup off the menu' }));
    await add('curry');
    expect(panel().getByText('This menu is not in your basket yet.')).toBeInTheDocument();
    await put('Add 2 products to the basket');
    await waitFor(() => expect(inBasket()).toEqual({ onion: 2, rice: 1 }));
  });
});
