import { describe, expect, it, vi } from 'vitest';
import { createSend, toQuery } from '@/api/client';
import { reportCsv } from '@/features/admin/report-csv';
import { labelEvery, ticksAround, ticksFor } from '@/features/admin/scale';
import { readMenu } from '@/features/menus/store';
import { toCsv } from '@/lib/csv';
import { dayParam, filtersToQuery, idParam, pageParam, readFilters, safeNext } from '@/lib/params';

describe('R7 a link cannot send people somewhere else', () => {
  it.each(['/basket', '/products?q=milk&page=2', '/orders/65f0c0ffee65f0c0ffee65f0'])(
    'goes back to %s',
    (path) => expect(safeNext(path)).toBe(path),
  );
  it.each([
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/..//evil.example',
    '/%2e%2e//evil.example',
    'https://evil.example',
    'https:evil.example',
    'javascript:alert(1)',
    'basket',
    '',
  ])('does not follow %j', (path) => expect(safeNext(path)).toBeUndefined());
});

describe('R7 a strange address still shows a page', () => {
  it('reads the filters of the shop, and ignores nonsense', () => {
    expect(
      readFilters({ q: ['milk', 'x'], category: 'cars', sort: 'evil', page: '-1', inStock: 'yes' }),
    ).toEqual({
      q: 'milk',
      category: undefined,
      sort: 'popular',
      inStock: false,
      page: 1,
    });
  });

  it('keeps the address short, and starts at page 1 after a change', () => {
    const filters = readFilters({ category: 'fish', page: '3' });
    expect(toQuery(filtersToQuery(filters))).toBe('?category=fish');
    expect(toQuery(filtersToQuery(filters, { page: 2 }))).toBe('?category=fish&page=2');
    expect(toQuery(filtersToQuery(filters, { category: undefined }))).toBe('');
  });

  it('knows ids, pages and days', () => {
    expect(idParam('65f0c0ffee65f0c0ffee65f0')).toBe('65f0c0ffee65f0c0ffee65f0');
    expect(idParam('../users')).toBeUndefined();
    expect(['2', '0', '1.5', '999999'].map(pageParam)).toEqual([2, 1, 1, 1]);
    expect(['2026-01-31', '2026-02-30', 'soon'].map(dayParam)).toEqual(['2026-01-31', undefined, undefined]);
  });

  it('starts an empty menu when the stored one is broken', () => {
    const empty = { recipeIds: [], people: 2, portion: 'normal', leftOut: {}, saved: null };
    expect(readMenu('{"recipeIds":["soup"],"people":0,"portion":"normal"}')).toEqual(empty);
    expect(
      readMenu(JSON.stringify({ recipeIds: Array(13).fill('soup'), people: 2, portion: 'normal' })),
    ).toEqual(empty);
  });
});

describe('R7 a name cannot run as a formula in the spreadsheet of the admin', () => {
  it('puts a quote in front, and leaves numbers alone', () => {
    expect(toCsv([['=1+1', '@sum', -5, 'say "hi"']])).toBe('"\'=1+1","\'@sum","-5","say ""hi"""');
  });
});

describe('R9 the front end notices when the back end answers in another way', () => {
  const answerWith = (status: number, body: string) =>
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(body, { status })));
  const send = createSend('http://shop.example/api/v1');

  it('passes on the message that the back end wrote for people', async () => {
    answerWith(409, '{"error":{"code":"SLOT_FULL","message":"This time is full."}}');
    await expect(send('GET', '/x')).rejects.toMatchObject({ message: 'This time is full.', status: 409 });
  });

  it('never shows the page of a broken server', async () => {
    answerWith(502, '<html>nginx: bad gateway</html>');
    await expect(send('GET', '/x')).rejects.toThrow(/cannot be reached/);
  });

  it('says so when nobody answers', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('failed')));
    await expect(send('GET', '/x')).rejects.toMatchObject({ status: 0, details: { code: 'UNREACHABLE' } });
  });
});

describe('R5 the admin reads the right numbers', () => {
  it('writes every part of the report in one sheet', () => {
    const csv = reportCsv({
      goodsCents: 10_000,
      paidCents: 10_490,
      farmersCents: 8000,
      storesCents: 1000,
      driversCents: 490,
      deliveryCents: 490,
      transferCents: 0,
      plusCents: 0,
      revenueCents: 1000,
      bonusCents: 0,
      keptCents: 1000,
      orders: 3,
      averageCents: 3333,
      byDay: [{ day: '2027-01-02', goodsCents: 10_000, revenueCents: 1000, orders: 3 }],
      topProducts: [{ id: 'p1', name: 'Navel Orange', quantity: 7, goodsCents: 3150 }],
      byCategory: [{ category: 'fruit', goodsCents: 3150 }],
      topFarms: [{ id: 'f1', name: 'Rangeview Orchard', goodsCents: 3150 }],
      byWarehouse: [{ id: 'w1', name: 'Brisbane', goodsCents: 10_000, orders: 3 }],
      byBuyer: { homesCents: 10_000, restaurantsCents: 0 },
    }).split('\r\n');
    expect(csv).toHaveLength(13);
    expect(csv[1]).toBe('"Total","","3","100.00","10.00",""');
    expect(csv[4]).toBe('"Money","Stores","","","","10.00"');
    expect(csv[12]).toBe('"Product","Navel Orange","7","31.50","",""');
  });

  it('draws the lines of a chart at round numbers, above the highest bar', () => {
    expect(ticksFor(0)).toEqual([0]);
    expect(ticksFor(97)).toEqual([0, 25, 50, 75, 100]);
    expect(ticksFor(100_100).at(-1)).toBeGreaterThanOrEqual(100_100);
    expect(ticksAround(0, 97)).toEqual(ticksFor(97));
    expect(ticksAround(-30, 97)).toEqual([-50, -25, 0, 25, 50, 75, 100]);
    expect(ticksAround(-97, 10)).toEqual([-100, -75, -50, -25, 0, 25]);
    expect([1, 7, 8, 30].map((days) => labelEvery(days))).toEqual([1, 1, 2, 5]);
  });
});
