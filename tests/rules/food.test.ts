import { describe, expect, it } from 'vitest';
import { joinMeals } from '@/features/basket/store';
import { compareCosts } from '@/features/menus/comparison';
import { raiseTo } from '@/features/menus/put-in-basket';
import {
  aboutText,
  amountText,
  containsText,
  energyText,
  kcalText,
  leftText,
  nutrientText,
  sumOf,
} from '@/lib/amounts';
import { makeMeal, makeNeed, NUTRITION } from '../support/make';

describe('R8 amounts are right and easy to read', () => {
  it.each([
    [999, 'g', '999 g'],
    [1000, 'g', '1 kg'],
    [1250, 'ml', '1.25 L'],
    [0.5, 'g', '0.5 g'],
    [3, 'piece', '3'],
  ] as const)('%d %s is %s', (amount, unit, text) => expect(amountText(amount, unit)).toBe(text));

  it.each([
    [0.25, 'lemon', 'about ¼ lemon'],
    [1, 'onion', 'about 1 onion'],
    [1.5, 'onion', 'about 1½ onions'],
    [2, 'potato', 'about 2 potatoes'],
    [8, 'strawberry', 'about 8 strawberries'],
    [2, 'grapefruit', 'about 2 grapefruit'],
  ])('%d of %s is "%s"', (count, name, text) => expect(aboutText({ count, name })).toBe(text));
});

describe('R8 an unknown value never looks like zero', () => {
  it('shows a dash for null and a number for 0', () => {
    expect([nutrientText(null), nutrientText(0), nutrientText(529.4, 'mg')]).toEqual([
      '–',
      '0.0 g',
      '529 mg',
    ]);
    expect(energyText({ kj: null, kcal: null })).toBe('– kJ (– kcal)');
    expect(kcalText(null)).toBeNull();
    expect(kcalText(0)).toBe('0 kcal');
  });

  it('adds up the dishes of a menu, and one unknown value makes only that sum unknown', () => {
    const sum = sumOf([NUTRITION, { ...NUTRITION, sugars: null }]);
    expect(sum.kcal).toBe(478);
    expect(sum.sugars).toBeNull();
  });

  it('says what is in the food, and never that something is not in it', () => {
    expect(containsText(['egg', 'gluten', 'milk'])).toBe('Contains egg, gluten and milk');
    expect(containsText(['mollusc'])).toBe('Contains molluscs');
    expect(containsText([])).toBeNull();
    expect(containsText(null)).toBeNull();
  });
});

describe('R8 what is left over is said as people count it', () => {
  it.each([
    ['250 g', 1, 40, 210, 'g', '210 g left over'],
    ['2 l', 1, 30, 1970, 'ml', '1.97 L left over'],
    ['12 pack', 1, 100, 500, 'g', 'about 10 of 12 left over'],
    ['12 pack', 2, 700, 500, 'g', 'about 10 of 24 left over'],
    ['4 pack', 1, 32, 368, 'g', 'about 3¾ of 4 left over'],
    ['1 piece', 1, 200, 250, 'g', 'about ½ left over'],
    ['1 bunch', 1, 60, 190, 'g', 'about ¾ left over'],
    ['2 pack', 1, 3, 97, 'g', 'nearly all left over'],
    ['1 head', 1, 890, 10, 'g', null],
    ['12 pack', 1, 600, 0, 'g', null],
    ['1 tray', 1, 100, 100, 'g', null],
  ] as const)('%s × %d, %d used', (unit, quantity, needed, left, measure, text) =>
    expect(leftText({ unit, quantity, needed, left, measure })).toBe(text),
  );
});

describe('R8 cooking is compared with eating out only when every price is known', () => {
  const sums = { goodsCents: 7355, costCents: 2988, eatingOutCents: 13_488, savedCents: 10_500, missing: [] };

  it('shows both prices, the difference, and why the basket costs more than the plates', () => {
    const comparison = compareCosts(sums);
    expect(comparison?.rows.map(({ name, value }) => `${name} ${value}`)).toEqual([
      'Eating out $134.88',
      'Cooking this yourself $29.88',
      'You save $105.00',
    ]);
    expect(comparison?.packs).toBe(
      'You pay $73.55 today, because packs hold more than one meal. $43.67 of it stays in your kitchen.',
    );
  });

  it('shows nothing at all when nobody sells one of the foods', () => {
    expect(compareCosts({ ...sums, costCents: null, savedCents: null })).toBeNull();
  });

  it.each([0, -200])('does not speak of saving when the difference is %i', (savedCents) => {
    const names = compareCosts({ ...sums, savedCents })?.rows.map(({ name }) => name);
    expect(names).toEqual(['Eating out', 'Cooking this yourself']);
  });

  it('says nothing about packs when nothing is left of them', () => {
    expect(compareCosts({ ...sums, goodsCents: 2988 })?.packs).toBe('');
    expect(compareCosts(sums, false)?.packs, 'some of it stays out').toBe('');
  });
});

describe('R8 a menu puts the right food in the basket', () => {
  const inBasket = (quantity: number) => [{ productId: 'p1', quantity, seenCents: 450 }];

  it('raises what is there to what is needed, and never lowers it', () => {
    expect(raiseTo([makeNeed({ id: 'p1' }, 3)], inBasket(1)).lines).toEqual(inBasket(3));
    expect(raiseTo([makeNeed({ id: 'p1' }, 3)], inBasket(5)).lines).toEqual([]);
  });

  it('tells what changed', () => {
    const items = [makeNeed({ id: 'p1' }, 2), makeNeed({ id: 'p2' }, 1)];
    expect(raiseTo(items, inBasket(1)).news).toBe(
      '1 product is new in your basket. Navel Orange: now 2, you had 1.',
    );
    expect(raiseTo([], inBasket(1)).news).toBe('Your basket already has everything for this menu.');
  });

  it('counts a dish once when it is chosen again, with the new number of people', () => {
    const old = [makeMeal('soup'), makeMeal('curry')];
    expect(joinMeals(old, [makeMeal('soup', { people: 6 })])).toEqual([
      makeMeal('curry'),
      makeMeal('soup', { people: 6 }),
    ]);
  });
});
