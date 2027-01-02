import { describe, expect, it } from 'vitest';
import { rangeProblem, usualRanges } from '@/features/admin/range';

describe('R11 the days of a report', () => {
  it.each([
    ['one day', '2026-12-31', '2026-12-31', null],
    ['366 days', '2025-12-31', '2026-12-31', null],
    ['367 days', '2025-12-30', '2026-12-31', 'Choose at most 366 days'],
    ['the wrong way round', '2026-12-31', '2026-12-30', 'The last day must not be before the first'],
  ])('%s', (_name, from, to, problem) => expect(rangeProblem({ from, to })).toBe(problem));

  it.each([
    ['2026-12-31', '2026-12-25', '2026-12-01', '2026-11-01', '2026-11-30'],
    ['2027-01-01', '2026-12-26', '2027-01-01', '2026-12-01', '2026-12-31'],
    ['2028-03-31', '2028-03-25', '2028-03-01', '2028-02-01', '2028-02-29'],
  ])('on %s the usual choices start and end right', (today, week, month, first, last) =>
    expect(usualRanges(today)).toEqual([
      { key: 'last-7-days', label: 'Last 7 days', from: week, to: today },
      { key: 'this-month', label: 'This month', from: month, to: today },
      { key: 'last-month', label: 'Last month', from: first, to: last },
    ]),
  );
});
