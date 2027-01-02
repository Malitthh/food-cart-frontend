import { describe, expect, it } from 'vitest';
import type { CalendarEntry } from '@/api/schemas';
import { hrefOf, isLoaded, move, rangeOf, readShown } from '@/features/calendar/address';
import { dayInWords, linesOf, wordsOf } from '@/features/calendar/words';
import {
  addDays,
  addMonths,
  firstOfWeek,
  lastOfMonth,
  readDay,
  stepOf,
  weekdayOf,
  weekOf,
  weeksOf,
} from '@/lib/calendar';
import { makeEntry } from '../support/make';

describe('R11 days in weeks', () => {
  it.each([
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-01-01', -1, '2026-12-31'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2027-02-28', 1, '2027-03-01'],
    // The night when clocks change in the south of Australia. A day is a day here.
    ['2026-10-03', 1, '2026-10-04'],
    ['2026-10-04', 1, '2026-10-05'],
  ])('%s and %i more is %s', (day, count, result) => expect(addDays(day, count)).toBe(result));

  it.each([
    ['2027-01-31', 1, '2027-02-28'],
    ['2028-01-31', 1, '2028-02-29'],
    ['2026-12-15', 1, '2027-01-15'],
    ['2027-01-15', -1, '2026-12-15'],
    ['2027-03-31', -1, '2027-02-28'],
  ])('a month from %s, by %i, is %s', (day, count, result) => expect(addMonths(day, count)).toBe(result));

  it('starts the week on Monday, also when it began last year', () => {
    expect(weekdayOf('2026-12-28')).toBe(0);
    expect(weekdayOf('2027-01-03')).toBe(6);
    expect(firstOfWeek('2027-01-03')).toBe('2026-12-28');
    expect(weekOf('2027-01-01')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });

  it.each([
    ['2027-02-10', 4, '2027-02-01', '2027-02-28'],
    ['2026-12-31', 5, '2026-11-30', '2027-01-03'],
    ['2026-08-15', 6, '2026-07-27', '2026-09-06'],
    ['2028-02-29', 5, '2028-01-31', '2028-03-05'],
  ])('the month of %s has %i weeks, %s to %s', (day, count, first, last) => {
    const weeks = weeksOf(day);
    expect(weeks).toHaveLength(count);
    expect(weeks[0]?.[0]).toBe(first);
    expect(weeks.at(-1)?.at(-1)).toBe(last);
  });

  it('never asks for more than the 42 days that the back end allows', () => {
    for (let month = 0; month < 48; month += 1) {
      const day = addMonths('2026-01-31', month);
      const { from, to } = rangeOf({ view: 'month', day });
      const inside = weeksOf(day).flat();
      expect(inside).toContain(lastOfMonth(day));
      expect(inside[0]).toBe(from);
      expect(inside.at(-1)).toBe(to);
      expect(inside.length).toBeLessThanOrEqual(42);
    }
  });

  it.each([
    ['ArrowLeft', '2026-12-31'],
    ['ArrowRight', '2027-01-02'],
    ['ArrowUp', '2026-12-25'],
    ['ArrowDown', '2027-01-08'],
    ['Home', '2026-12-28'],
    ['End', '2027-01-03'],
    ['PageUp', '2026-12-01'],
    ['PageDown', '2027-02-01'],
    ['a', undefined],
    ['Enter', undefined],
  ])('%s goes from 1 January to %s', (key, day) => expect(stepOf(key, '2027-01-01')).toBe(day));
});

describe('R11 a day that somebody types', () => {
  it.each([
    ['2 Dec 2026', '2026-12-02'],
    ['02 december 2026', '2026-12-02'],
    ['Wed, 2 Dec 2026', '2026-12-02'],
    ['2/12/2026', '2026-12-02'],
    ['2.12.2026', '2026-12-02'],
    [' 2026-12-02 ', '2026-12-02'],
    ['29 Feb 2028', '2028-02-29'],
    ['29 Feb 2027', null],
    ['31/4/2027', null],
    ['12/31/2026', null],
    ['0 Dec 2026', null],
    ['2 Dec', null],
    ['2 Dec 26', null],
    ['2 Foo 2026', null],
    ['tomorrow', null],
    ['', null],
  ])('%j is %s', (text, day) => expect(readDay(text)).toBe(day));
});

describe('R11 the address of a calendar', () => {
  const place = { path: '/drive/calendar', usual: 'week', today: '2026-12-31' } as const;

  it('shows today and the usual view when the address says nothing, or nonsense', () => {
    const usual = { view: 'week', day: '2026-12-31' };
    expect(readShown({}, place)).toEqual(usual);
    expect(readShown({ view: 'year', day: '2027-02-30' }, place)).toEqual(usual);
    expect(readShown({ view: 'month', day: '2027-02-01' }, place)).toEqual({
      view: 'month',
      day: '2027-02-01',
    });
  });

  it('leaves out what is usual, and keeps the store', () => {
    expect(hrefOf(place, { view: 'week', day: '2026-12-31' })).toBe('/drive/calendar');
    expect(hrefOf({ ...place, keep: { warehouseId: 'w1' } }, { view: 'month', day: '2027-01-02' })).toBe(
      '/drive/calendar?warehouseId=w1&view=month&day=2027-01-02',
    );
  });

  it('moves by a week or by a month', () => {
    expect(move({ view: 'week', day: '2026-12-31' }, 1).day).toBe('2027-01-07');
    expect(move({ view: 'month', day: '2027-03-31' }, -1).day).toBe('2027-02-28');
  });

  it('knows which days are on the screen already', () => {
    expect(isLoaded({ view: 'week', day: '2026-12-31' }, '2027-01-03')).toBe(true);
    expect(isLoaded({ view: 'week', day: '2026-12-31' }, '2027-01-04')).toBe(false);
    expect(isLoaded({ view: 'month', day: '2026-12-31' }, '2026-12-01')).toBe(true);
    expect(isLoaded({ view: 'month', day: '2026-12-31' }, '2027-01-01')).toBe(false);
  });
});

describe('R11 what a day says', () => {
  const orders = (change: Partial<Extract<CalendarEntry, { kind: 'orders' }>> = {}) =>
    makeEntry('orders', change);
  const states = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };

  it('puts the orders of all delivery times together, and says how many have no run', () => {
    const day = [
      orders({ window: '08-11', byStatus: { ...states, pending: 2 }, withoutRun: 2 }),
      orders({ window: '17-20', byStatus: { ...states, processing: 3, cancelled: 1 }, withoutRun: 1 }),
    ];
    expect(linesOf(day, 'store').map(({ text }) => text)).toEqual(['5 orders', '3 without a run']);
  });

  it('does not count a cancelled order as work', () => {
    const day = [orders({ byStatus: { ...states, cancelled: 1 }, withoutRun: 0 })];
    expect(linesOf(day, 'store').map(({ text }) => text)).toEqual(['1 cancelled order']);
  });

  it('opens the list of orders at the first state that has some', () => {
    const entry = orders({ byStatus: { ...states, processing: 1, delivered: 4 } });
    expect(wordsOf(entry, 'store', 'w1').href).toBe(
      '/store/orders?status=processing&day=2026-12-31&warehouseId=w1',
    );
  });

  it('says the same run to a driver and to the store, each in their words', () => {
    const run = makeEntry('run');
    expect(wordsOf(run, 'driver')).toMatchObject({ title: 'Run from Brisbane', href: '/drive/r1' });
    expect(wordsOf(run, 'store')).toMatchObject({
      title: 'Noah Parker drives from Brisbane',
      href: '/store/runs/r1',
    });
  });

  it('leads a farmer to their own pages, and an admin to the payouts of all', () => {
    expect(wordsOf(makeEntry('payout'), 'farmer').href).toBe('/farm/earnings');
    expect(wordsOf(makeEntry('payout'), 'store').href).toBe('/store/earnings');
    expect(wordsOf(makeEntry('payout'), 'driver').href).toBe('/drive/earnings');
    expect(wordsOf(makeEntry('payout'), 'admin')).toMatchObject({ note: 'To Hillside Farm' });
    expect(wordsOf(makeEntry('transfer'), 'farmer').href).toBe('/farm/deliveries');
    expect(linesOf([makeEntry('transfer'), makeEntry('transfer')], 'farmer')[0]?.text).toBe('2 loads');
  });

  it('reads a day aloud with the kind of each thing', () => {
    expect(dayInWords([makeEntry('run'), makeEntry('payout')], 'driver')).toBe(
      'run: 3 homes, payout: $12.50',
    );
    expect(dayInWords([], 'driver')).toBe('nothing planned');
  });
});
