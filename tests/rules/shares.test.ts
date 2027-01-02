import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/api/schemas';
import { arcsOf, RADIUS } from '@/features/admin/ring';
import { foodParts, percentsOf, percentText, shareText, splitParts, sumOf } from '@/lib/shares';

const partsOf = (...amounts: number[]) => amounts.map((cents, index) => ({ name: `Part ${index}`, cents }));
const totalOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

describe('R5 the parts of the revenue', () => {
  it.each([
    [
      [1, 1, 1],
      [34, 33, 33],
    ],
    [
      [287_135, 65_444, 354, 990],
      [81, 19, 0, 0],
    ],
    [
      [1, 0, 0],
      [100, 0, 0],
    ],
    [
      [995, 5],
      [100, 0],
    ],
    [
      [9, 9, 9, 9, 964],
      [1, 1, 1, 1, 96],
    ],
  ])('%j are whole percents that add up to 100', (amounts, wanted) => {
    expect(percentsOf(partsOf(...amounts))).toEqual(wanted);
    expect(totalOf(percentsOf(partsOf(...amounts)))).toBe(100);
  });

  it('are 0 and never "not a number" when nothing was sold', () => {
    expect(percentsOf(partsOf(0, 0))).toEqual([0, 0]);
  });

  it('say so when something is less than one percent', () => {
    expect([percentText(0, 354), percentText(0, 0), percentText(12, 900)]).toEqual([
      'less than 1%',
      '0%',
      '12%',
    ]);
  });

  it('put every category of the shop into exactly one group', () => {
    for (const category of CATEGORIES) {
      const parts = foodParts({ byCategory: [{ category, goodsCents: 700 }] });
      expect(sumOf(parts), category).toBe(700);
      expect(parts.filter(({ cents }) => cents > 0)).toHaveLength(1);
    }
  });

  it('are everybody who gets money, and the bonus counts for the farms', () => {
    const paid = { farmersCents: 80, storesCents: 10, driversCents: 5, bonusCents: 1, keptCents: 4 };
    expect(splitParts(paid).map(({ cents }) => cents)).toEqual([81, 10, 5, 4]);
    expect(splitParts({ ...paid, keptCents: -3 }).at(-1)?.cents).toBe(0);
  });

  it('give our own part with one more digit, also when it is a loss or nobody paid', () => {
    expect([shareText(550, 10_000), shareText(-20, 1000), shareText(0, 0)]).toEqual([
      '5.5% of it',
      '-2.0% of it',
      '0% of it',
    ]);
  });
});

describe('R5 the ring', () => {
  const around = 2 * Math.PI * RADIUS;
  const lengthOf = ({ dash }: { dash: string }) => Number(dash.split(' ')[0]);

  it('is full when there is only one part', () => {
    expect(arcsOf(partsOf(0, 50))).toEqual([{ index: 1, dash: `${around} 0`, offset: 0 }]);
  });

  it('starts at 12 o’clock, leaves a gap after each part and closes', () => {
    const arcs = arcsOf(partsOf(500, 300, 200));
    expect(arcs[0]?.offset).toBe(-1);
    expect(totalOf(arcs.map(lengthOf)) + 3 * 2).toBeCloseTo(around);
    expect(lengthOf(arcs[0] ?? { dash: '' })).toBeGreaterThan(lengthOf(arcs[1] ?? { dash: '' }));
  });

  it('shows a tiny part as a thin line', () => {
    const [, tiny] = arcsOf(partsOf(1_000_000, 1));
    expect(lengthOf(tiny ?? { dash: '' })).toBeGreaterThan(1.4);
  });
});
