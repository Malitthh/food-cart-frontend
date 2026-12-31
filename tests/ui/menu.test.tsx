import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { Meal, Recipe, RecipeInList, SavedMenu } from '@/api/schemas';
import { basket } from '@/features/basket/store';
import { Planner } from '@/features/menus/planner';
import type { Keeping } from '@/features/menus/save-menu';
import { SavedMenuCard } from '@/features/menus/saved-menu-card';
import { changeMenu, forgetMenu, readMenu } from '@/features/menus/store';
import { makeNeed, NUTRITION } from '../support/make';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {}, refresh: () => {} }) }));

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

const show = (people = 2, keeping: Keeping = 'yes') => {
  changeMenu({ people });
  const dishes = ['soup', 'curry'].map(dish);
  render(<Planner dishes={dishes} isVegetarian={false} shelf={null} keeping={keeping} filter={null} />);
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

const SUNDAY: SavedMenu = {
  id: 'm1',
  name: 'Sunday',
  people: 4,
  portion: 'large',
  dishes: ['soup', 'curry'].map((id) => ({ ...dish(id), nutrition: NUTRITION })),
};
const save = async (button: RegExp, name?: string) => {
  await userEvent.click(panel().getByRole('button', { name: button }));
  const field = await screen.findByLabelText('Name of the menu');
  if (name) {
    await userEvent.clear(field);
    await userEvent.type(field, name);
  }
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
};

describe('R8 a saved menu', () => {
  it('gets a name, and says that it is saved until something changes', async () => {
    const saveMenu = vi.spyOn(api, 'saveMenu').mockResolvedValue(SUNDAY);
    const editMenu = vi.spyOn(api, 'editMenu').mockResolvedValue(SUNDAY);
    show(4);
    await add('soup');
    await save(/^Save this menu/, 'Sunday');
    expect(await panel().findByText(/Saved as “Sunday”/)).toBeInTheDocument();
    const body = { name: 'Sunday', recipeIds: ['soup'], people: 4, portion: 'normal' };
    expect(saveMenu).toHaveBeenCalledWith(body);
    await add('curry');
    await save(/^Save the changes to “Sunday”/);
    await waitFor(() =>
      expect(editMenu).toHaveBeenCalledWith('m1', { ...body, recipeIds: ['soup', 'curry'] }),
    );
  });

  it('is saved as a new one when it was deleted somewhere else', async () => {
    const saveMenu = vi.spyOn(api, 'saveMenu').mockResolvedValue({ ...SUNDAY, id: 'm2' });
    const gone = new ApiError('The menu was not found.', 404, { code: 'NOT_FOUND' });
    vi.spyOn(api, 'editMenu').mockRejectedValue(gone);
    changeMenu({ recipeIds: ['soup'], saved: { id: 'm1', name: 'Sunday', content: 'older' } });
    show();
    await save(/^Save the changes/);
    await waitFor(() => expect(saveMenu).toHaveBeenCalledOnce());
  });

  it('needs an account that can buy', async () => {
    show(2, 'sign-in');
    await add('soup');
    const link = panel().getByRole('link', { name: 'Sign in to save this menu' });
    expect(link).toHaveAttribute('href', '/sign-in?next=%2Fmenus&why=menu');
  });

  it('is not offered to somebody at work', async () => {
    show(2, 'no');
    await add('soup');
    expect(panel().queryByText(/save this menu/i)).toBeNull();
  });

  it('shows what all dishes give one person, and puts their food in the basket', async () => {
    render(<SavedMenuCard menu={SUNDAY} shelf={null} />);
    expect(screen.getByText('4 people, large portion')).toBeInTheDocument();
    expect(screen.getByText('Per person: 478 kcal')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Put Sunday in the basket' }));
    await waitFor(() => expect(inBasket()).toEqual({ onion: 3, carrot: 1, rice: 2 }));
    expect(basket.read().meals).toMatchObject([{ recipeId: 'soup', people: 4, portion: 'large' }, {}]);
  });

  it('opens with its dishes, people and portion', async () => {
    render(<SavedMenuCard menu={SUNDAY} shelf={null} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open Sunday' }));
    const open = readMenu(localStorage.getItem('shop.menu'));
    expect(open).toMatchObject({ recipeIds: ['soup', 'curry'], people: 4, portion: 'large' });
    expect(open.saved).toMatchObject({ id: 'm1', name: 'Sunday' });
  });

  it('is asked about once before it is deleted, and the open one is new again', async () => {
    const deleteMenu = vi.spyOn(api, 'deleteMenu').mockResolvedValue(undefined);
    changeMenu({ recipeIds: ['soup'], saved: { id: 'm1', name: 'Sunday', content: '' } });
    render(<SavedMenuCard menu={SUNDAY} shelf={null} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete Sunday' }));
    expect(deleteMenu).not.toHaveBeenCalled();
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, delete it' }));
    await waitFor(() => expect(readMenu(localStorage.getItem('shop.menu')).saved).toBeNull());
    expect(deleteMenu).toHaveBeenCalledWith('m1');
  });

  it('that has none of our dishes any more can only be deleted', () => {
    render(<SavedMenuCard menu={{ ...SUNDAY, dishes: [] }} shelf={null} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
