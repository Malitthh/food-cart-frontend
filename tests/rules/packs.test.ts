import { describe, expect, it } from 'vitest';
import { loadText, packAmount, packTimes, packWords } from '@/lib/packs';

describe('R4 a farmer sees what a pack is and what the number comes to', () => {
  it.each([
    ['350 g', 'Sold in packs of 350 g'],
    ['1 kg', 'Sold in packs of 1 kg'],
    ['2 l', 'Sold in packs of 2 l'],
    ['1 piece', 'Sold by the piece'],
    ['1 bunch', 'Sold by the bunch'],
    ['1 head', 'Sold by the head'],
    ['3 pack', 'Sold in packs of 3'],
    ['24 pieces', 'Sold in packs of 24 pieces'],
    ['bunch', 'Sold by the bunch'],
    ['a big box', 'Sold as a big box'],
  ])('%s: %s', (unit, words) => expect(packWords(unit)).toBe(words));

  it.each([
    ['3 pack', 'pack of 3'],
    ['350 g', '350 g'],
    ['1 bunch', '1 bunch'],
  ])('40 × %s reads: 40 × %s', (unit, words) => expect(packTimes(unit)).toBe(words));

  const foods = [
    { key: 'milk', unit: 'ml' as const },
    { key: 'kale', unit: 'g' as const },
  ];
  it.each([
    [
      { unit: '1 bunch', food: 'kale', packAmount: 250 },
      { amount: 250, unit: 'g' },
    ],
    [
      { unit: '2 l', food: 'milk', packAmount: 2000 },
      { amount: 2000, unit: 'ml' },
    ],
    [
      { unit: '0.5 kg', food: null, packAmount: null },
      { amount: 500, unit: 'g' },
    ],
    [{ unit: '1 bunch', food: null, packAmount: null }, null],
  ])('%o holds %o', (product, amount) => expect(packAmount(product, foods)).toEqual(amount));

  it('adds up packs of different sizes, and litres apart from kilograms', () => {
    const grams = { amount: 350, unit: 'g' as const };
    expect(loadText([{ packs: 40, pack: grams }])).toBe('14 kg');
    expect(loadText([{ packs: 1, pack: grams }])).toBe('350 g');
    const milk = { packs: 3, pack: { amount: 2000, unit: 'ml' as const } };
    expect(loadText([{ packs: 40, pack: grams }, milk])).toBe('14 kg, 6 L');
  });

  it('says no sum when one pack is unknown, because half a sum is wrong', () =>
    expect(
      loadText([
        { packs: 1, pack: { amount: 350, unit: 'g' } },
        { packs: 1, pack: null },
      ]),
    ).toBeNull());
});
