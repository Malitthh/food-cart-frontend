import { describe, expect, it } from 'vitest';
import { centsInWords, formatMoney, moneyForInput, parseMoney, withShare } from '@/lib/money';
import { unitPrice } from '@/lib/units';

describe('R1 money is written and read without losing a cent', () => {
  it.each([
    [0, '$0.00'],
    [5, '$0.05'],
    [450, '$4.50'],
    [123_456_7, '$12,345.67'],
  ])('%i cents is %s', (cents, text) => expect(formatMoney(cents)).toBe(text));

  it.each([
    ['1.15', 115],
    ['4.5', 450],
    ['1,250', 125_000],
    [' 8 ', 800],
    ['0.05', 5],
    ['$4', 400],
  ])('reads %j as %i cents', (text, cents) => expect(parseMoney(text)).toBe(cents));

  it.each(['', '-3', '1.234', '1,25', '4.', '4$', 'four', '1e3'])('does not guess what %j means', (text) =>
    expect(parseMoney(text)).toBeNull(),
  );

  it('puts a price in a form field so that it reads back the same', () => {
    for (const cents of [5, 50, 115, 99_999]) expect(parseMoney(moneyForInput(cents))).toBe(cents);
  });

  it('writes small amounts in words', () => {
    expect([1, 8, 99, 100].map(centsInWords)).toEqual(['1 cent', '8 cents', '99 cents', '$1.00']);
  });
});

describe('R5 the farmer sees the price that customers will pay', () => {
  it.each([
    [100, 25, 125],
    [101, 25, 130],
    [104, 25, 130],
    [200, 12.5, 225],
  ])('%i cents with a share of %d%% is %i, up to the next 5 cents', (farm, percent, shop) =>
    expect(withShare(farm, percent)).toBe(shop),
  );
});

describe('R1 packs of different sizes can be compared', () => {
  it.each([
    ['500 g', 450, '$9.00 a kg'],
    ['2 kg', 500, '$2.50 a kg'],
    ['250 ml', 200, '$8.00 a litre'],
    ['6 pack', 600, '$1.00 a piece'],
  ])('%s for %i cents is %s', (unit, cents, text) => expect(unitPrice(unit, cents)).toBe(text));

  it.each(['1 kg', '1 piece', 'bunch', '0 g', 'about 2 kg'])('says nothing more for %j', (unit) =>
    expect(unitPrice(unit, 450)).toBeNull(),
  );
});
