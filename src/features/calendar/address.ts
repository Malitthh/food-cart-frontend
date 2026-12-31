import { toQuery } from '@/api/client';
import { addDays, addMonths, firstOfWeek, monthOf, weeksOf } from '@/lib/calendar';
import { dayParam, oneOf, type RawParams } from '@/lib/params';

export const VIEWS = ['month', 'week'] as const;
export type View = (typeof VIEWS)[number];
export type Shown = { view: View; day: string };
/** The page, what it shows without any choice, and the choices that stay when the day changes. */
export type Place = { path: string; usual: View; today: string; keep?: { warehouseId?: string | undefined } };

/** The address holds the view and the day, so a link shows a colleague the same week. */
export const readShown = (params: RawParams, { usual, today }: Pick<Place, 'usual' | 'today'>): Shown => ({
  view: oneOf(VIEWS, params.view) ?? usual,
  day: dayParam(params.day) ?? today,
});

export const hrefOf = ({ path, usual, today, keep }: Place, { view, day }: Shown) =>
  path + toQuery({ ...keep, view: view === usual ? undefined : view, day: day === today ? undefined : day });

/** Whole weeks, because the first and the last week of a month show days of its neighbours. */
export function rangeOf({ view, day }: Shown): { from: string; to: string } {
  const monday = firstOfWeek(day);
  if (view === 'week') return { from: monday, to: addDays(monday, 6) };
  const weeks = weeksOf(day);
  return { from: weeks[0]?.[0] ?? day, to: weeks.at(-1)?.[6] ?? day };
}

export const move = ({ view, day }: Shown, by: 1 | -1): Shown => ({
  view,
  day: view === 'week' ? addDays(day, 7 * by) : addMonths(day, by),
});

/** Another day of the weeks on the screen needs nothing new from the server. */
export const isLoaded = (shown: Shown, day: string) =>
  shown.view === 'week' ? firstOfWeek(day) === firstOfWeek(shown.day) : monthOf(day) === monthOf(shown.day);
