import { describe, expect, it } from 'vitest';
import { storeFor } from '@/features/area/place';
import { formatMoment, formatWait, plainDay } from '@/lib/dates';
import { compareTimes, dayName, farText, nextTime, timeInSentence, windowName } from '@/lib/delivery';
import { groupForRuns, nextStop } from '@/lib/runs';
import { chosenWay, missingText, readWay, sourceText, wayId, wayText, wayTitle } from '@/lib/ways';
import { makeOrder, makeWay, WAREHOUSES } from '../support/make';

const { BRISBANE, IPSWICH } = WAREHOUSES;
const transfer = makeWay({ kind: 'transfer', from: IPSWICH, transferKm: 38, transferCents: 600 });
const next = makeWay({ kind: 'next', warehouse: IPSWICH, km: 35 });
const missing = [{ productId: 'p1', name: 'Salmon', wanted: 3, here: 1, similar: [] }];

describe('R2 the customer chooses the way, not the shop', () => {
  it('takes the normal way without a question when nothing is missing', () => {
    expect(chosenWay({ ways: [transfer], missing: [] }, null)).toBe(transfer);
  });

  it('chooses nothing when something is missing', () => {
    expect(chosenWay({ ways: [transfer, next], missing }, null)).toBeUndefined();
  });

  it('forgets a choice that is not offered any more', () => {
    expect(chosenWay({ ways: [next], missing }, wayId(transfer))).toBeUndefined();
    expect(chosenWay({ ways: [transfer, next], missing }, wayId(next))).toBe(next);
  });

  it('sends the same way that the card showed', () => {
    expect(readWay(wayId(transfer))).toEqual({ kind: 'transfer', warehouseId: 'w1', fromId: 'w2' });
    expect(readWay(wayId(next))).toEqual({ kind: 'next', warehouseId: 'w2', fromId: null });
  });

  it('says in words what is missing and where it comes from', () => {
    expect(missing.map((entry) => missingText(entry, 'Brisbane'))).toEqual([
      'Brisbane has 1 of the 3 Salmon you want.',
    ]);
    expect(wayTitle(next)).toBe('All from Ipswich');
    expect(wayTitle(transfer)).toBe('Wait for it, from Brisbane');
    expect(wayText(transfer)).toBe(
      'Ipswich sends the missing food along with the next supply trip, 38\u00a0km. ' +
        'From Brisbane it is 8\u00a0km to you.',
    );
    expect(sourceText({ warehouse: { ...BRISBANE, lat: 0, lng: 0 }, from: null, km: 8 })).toBe(
      'From Brisbane, 8\u00a0km away.',
    );
  });
});

describe('R2 how far a store comes', () => {
  const store = { ...BRISBANE, postalCode: '4005', lat: 0, lng: 0, rating: { average: null, count: 0 } };
  const at = (delivers: boolean, farFromCents: number | null) =>
    storeFor({
      warehouse: store,
      km: 30,
      delivers,
      farFromCents,
      to: { city: 'X', postalCode: '4000' },
      isSaved: false,
    });

  it('shows the shelves of a store only to somebody it can come to', () => {
    expect([at(true, null), at(false, 30_000), at(false, null), storeFor(null)]).toEqual([
      ...[store, store],
      ...[undefined, undefined],
    ]);
  });

  it('says what is missing for a far delivery, and nothing when there is no problem', () => {
    const far = { goodsCents: 29_995, farFromCents: 30_000 };
    expect(farText({ ...far, problem: 'TOO_SMALL_FOR_FAR' }, 'Ipswich')).toContain(
      'Add $0.05 more.',
    );
    expect(farText({ ...far, problem: null }, 'Ipswich')).toBeNull();
  });
});

// 2 January, 00:30 in Brisbane, is still 1 January in London.
const now = new Date('2027-01-01T14:30:00Z');

describe('R2 a delivery time means the same for everybody', () => {
  it('uses the day in Brisbane, wherever the browser is', () => {
    expect(plainDay(now)).toBe('2027-01-02');
    expect(['2027-01-02', '2027-01-03', '2027-01-04'].map((day) => dayName(day, now))).toEqual([
      'Today',
      'Tomorrow',
      'Mon 4 Jan',
    ]);
    expect(formatMoment(now.toISOString())).toMatch(/^2 Jan.*12:30/);
  });

  it.each([
    ['08-11', '8 to 11 am'],
    ['11-14', '11 am to 2 pm'],
    ['14-17', '2 to 5 pm'],
    ['17-20', '5 to 8 pm'],
  ] as const)('%s is %s', (window, name) => expect(windowName(window)).toBe(name));

  it('writes a time inside a sentence', () => {
    expect(timeInSentence({ day: '2027-01-03', window: '08-11' }, now)).toBe('tomorrow, 8 to 11 am');
  });

  it('offers the first time that is still free', () => {
    const days = [
      { day: '2027-01-02', windows: [{ window: '08-11' as const, left: 0, open: false }] },
      { day: '2027-01-03', windows: [{ window: '14-17' as const, left: 1, open: true }] },
    ];
    expect(nextTime(days)).toEqual({ day: '2027-01-03', window: '14-17' });
    expect(nextTime(days.slice(0, 1))).toBeUndefined();
  });
});

describe('R4 a store puts orders together that one driver can bring', () => {
  it('groups by store, day and window, the earliest first', () => {
    const late = makeOrder({ id: 'late', delivery: { day: '2027-01-03', window: '08-11' } });
    const early = makeOrder({ id: 'early' });
    const same = makeOrder({ id: 'same' });
    const other = makeOrder({ id: 'other', warehouse: { ...IPSWICH, lat: 0, lng: 0 } });
    const groups = groupForRuns([late, early, other, same]).map((group) => group.map(({ id }) => id));
    expect(groups).toEqual([['early', 'same'], ['other'], ['late']]);
  });

  it('sorts times of one day by the clock', () => {
    const times = ['17-20', '08-11', '14-17'] as const;
    const sorted = times.map((window) => ({ day: '2027-01-02', window })).sort(compareTimes);
    expect(sorted.map(({ window }) => window)).toEqual(['08-11', '14-17', '17-20']);
  });

  it('shows the driver the first stop that is not done', () => {
    const stop = (doneAt: string | null) => ({ doneAt }) as never;
    expect(nextStop({ stops: [stop('2027-01-01T01:00:00Z'), stop(null), stop(null)] })).toBe(1);
    expect(nextStop({ stops: [stop('2027-01-01T01:00:00Z')] })).toBe(-1);
  });

  it.each([
    [0, '0 min'],
    [59, '59 min'],
    [60, '1 h'],
    [47 * 60 + 59, '47 h'],
    [48 * 60, '2 days'],
  ])('an order that waits %i minutes shows %s', (minutes, text) => {
    const since = new Date(now.getTime() - minutes * 60_000).toISOString();
    expect(formatWait(since, now)).toBe(text);
  });
});
