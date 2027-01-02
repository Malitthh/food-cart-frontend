import { addDays, addMonths, firstOfMonth, lastOfMonth } from '@/lib/calendar';
import { REPORT_DAYS } from '@/lib/limits';

export type Range = { from: string; to: string };

/** The same two rules as the back end, said before anything is sent. */
export function rangeProblem({ from, to }: Range): string | null {
  if (to < from) return 'The last day must not be before the first';
  if (to > addDays(from, REPORT_DAYS - 1)) return `Choose at most ${REPORT_DAYS} days`;
  return null;
}

/** The ranges that people ask for most. This month ends today: later days have no sales yet. */
export function usualRanges(today: string): (Range & { key: string; label: string })[] {
  const before = addMonths(firstOfMonth(today), -1);
  return [
    { key: 'last-7-days', label: 'Last 7 days', from: addDays(today, -6), to: today },
    { key: 'this-month', label: 'This month', from: firstOfMonth(today), to: today },
    { key: 'last-month', label: 'Last month', from: before, to: lastOfMonth(before) },
  ];
}
