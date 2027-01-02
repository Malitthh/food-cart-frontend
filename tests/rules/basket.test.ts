import { describe, expect, it } from 'vitest';
import { checkLines, stopsTheOrder } from '@/features/basket/check';
import { countOf, maxPerLine, readBasket, withQuantity } from '@/features/basket/store';
import { mostOf } from '@/lib/stock';
import { makeQuote } from '../support/make';

const line = (change = {}) => ({ productId: 'p1', quantity: 2, seenCents: 450, ...change });

describe('R1 the basket holds what the customer chose', () => {
  it('adds, changes and removes a product', () => {
    const added = withQuantity([], 'p1', 1, 450);
    expect(added).toEqual([line({ quantity: 1 })]);
    expect(withQuantity(added, 'p1', 4, 460)).toEqual([line({ quantity: 4, seenCents: 460 })]);
    expect(withQuantity(added, 'p1', 0, 450)).toEqual([]);
  });

  it('stops at the most that the back end takes', () => {
    expect(withQuantity([], 'p1', 501, 450)).toEqual([line({ quantity: 500 })]);
    expect([maxPerLine(false), maxPerLine(true)]).toEqual([50, 500]);
  });

  it.each([
    [3, 50, 3],
    [9, 500, 9],
    [10, 50, 50],
    [10, 500, 500],
  ])('with %i in stock and a limit of %i allows %i, because 10 means 10 or more', (stock, limit, most) =>
    expect(mostOf(stock, limit)).toBe(most),
  );

  it('counts every pack, not every product', () => {
    expect(countOf([line(), line({ productId: 'p2', quantity: 3 })])).toBe(5);
  });
});

describe('R7 a basket that somebody changed by hand does not break the shop', () => {
  it.each([null, '', '{', '[]', '{"lines":1}', '{"lines":[],"orderKey":5}'])('reads %j as empty', (text) =>
    expect(readBasket(text)).toEqual({ lines: [], orderKey: '', isSent: false, meals: [] }),
  );

  it('keeps the good lines and drops the others', () => {
    const lines = [line(), line({ quantity: -1 }), line({ quantity: 1.5 }), 'x', null];
    expect(readBasket(JSON.stringify({ lines, orderKey: 'k' })).lines).toEqual([line()]);
  });

  it('still opens a basket from before there were menus', () => {
    expect(readBasket(JSON.stringify({ lines: [line()], orderKey: 'k' })).meals).toEqual([]);
  });
});

describe('R2 a basket that cannot be delivered is stopped before the checkout', () => {
  const trouble = (code: 'OUT_OF_STOCK' | 'NOT_FOR_SALE', available: number) => {
    const quote = makeQuote({
      problems: [{ productId: 'p1', name: 'Navel Orange', code, available, similar: [] }],
    });
    return checkLines([line()], quote)[0]?.trouble;
  };

  it.each([
    ['NOT_FOR_SALE', 0, { kind: 'gone' }],
    ['OUT_OF_STOCK', 0, { kind: 'sold-out' }],
    ['OUT_OF_STOCK', 1, { kind: 'too-many', available: 1 }],
    // The basket wants two. Exactly enough is not too little.
    ['OUT_OF_STOCK', 2, { kind: 'apart' }],
    ['OUT_OF_STOCK', 9, { kind: 'apart' }],
  ] as const)('%s with %i left', (code, available, expected) => {
    expect(trouble(code, available)).toEqual(expected);
    expect(stopsTheOrder(trouble(code, available))).toBe(true);
  });

  it('tells about a new price, and lets the customer go on', () => {
    const [checked] = checkLines([line({ seenCents: 400 })], makeQuote());
    expect(checked?.trouble).toEqual({ kind: 'price-changed', fromCents: 400 });
    expect(stopsTheOrder(checked?.trouble)).toBe(false);
  });

  it('does not call the bulk price a new price', () => {
    const [item] = makeQuote().items;
    if (!item) throw new Error('The quote has no line');
    const quote = makeQuote({ items: [{ ...item, priceCents: 400, normalCents: 450, bulk: true }] });
    expect(checkLines([line()], quote)[0]?.trouble).toBeUndefined();
  });
});
