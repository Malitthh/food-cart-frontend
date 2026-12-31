// Plain days like "2026-12-31". They have no zone, so all sums are done in UTC and no clock change can move them.

const DAY_MS = 86_400_000;
const WEEK = 7;
const timeOf = (day: string) => Date.parse(`${day}T00:00:00Z`);
const plain = (time: number) => new Date(time).toISOString().slice(0, 10);

export const addDays = (day: string, count: number) => plain(timeOf(day) + count * DAY_MS);

/** "2027-01-31" and one month more is "2027-02-28": the same day, or the last one of a shorter month. */
export function addMonths(day: string, count: number): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const last = new Date(Date.UTC(year, month + count, 0)).getUTCDate();
  return plain(Date.UTC(year, month - 1 + count, Math.min(date, last)));
}

/** 0 is Monday, as people here count a week. */
export const weekdayOf = (day: string) => (new Date(timeOf(day)).getUTCDay() + 6) % WEEK;
export const monthOf = (day: string) => day.slice(0, 7);
export const firstOfMonth = (day: string) => `${monthOf(day)}-01`;
export const lastOfMonth = (day: string) => addDays(addMonths(firstOfMonth(day), 1), -1);
export const firstOfWeek = (day: string) => addDays(day, -weekdayOf(day));

const daysFrom = (first: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(first, index));

/** The seven days from Monday to Sunday around this one. */
export const weekOf = (day: string) => daysFrom(firstOfWeek(day), WEEK);

/** Whole weeks that hold the month, so it can start with days of the one before. Never more than six. */
export function weeksOf(day: string): string[][] {
  const weeks: string[][] = [];
  for (
    let monday = firstOfWeek(firstOfMonth(day));
    monday <= lastOfMonth(day);
    monday = addDays(monday, WEEK)
  )
    weeks.push(daysFrom(monday, WEEK));
  return weeks;
}

const STEPS: Record<string, (day: string) => string> = {
  ArrowLeft: (day) => addDays(day, -1),
  ArrowRight: (day) => addDays(day, 1),
  ArrowUp: (day) => addDays(day, -WEEK),
  ArrowDown: (day) => addDays(day, WEEK),
  Home: firstOfWeek,
  End: (day) => addDays(firstOfWeek(day), WEEK - 1),
  PageUp: (day) => addMonths(day, -1),
  PageDown: (day) => addMonths(day, 1),
};
/** Where a key leads in a grid of days, or nothing for a key that means something else. */
export const stepOf = (key: string, day: string) => STEPS[key]?.(day);

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const TYPED = /^(?:[a-z]{3,9},? +)?(\d{1,2})[ ./-]+(\d{1,2}|[a-z]{3,9})\.?[ ./-]+(\d{4})$/;

/** Reads what people type: "2 Dec 2026", "2/12/2026", "2026-12-02". The day comes first, as in Australia. */
export function readDay(text: string): string | null {
  const typed = text.trim().toLowerCase();
  const [, date = '', name = '', year = ''] = TYPED.exec(typed) ?? [];
  const month = /^\d/.test(name) ? Number(name) : MONTHS.indexOf(name.slice(0, 3)) + 1;
  const day = date ? `${year}-${String(month).padStart(2, '0')}-${date.padStart(2, '0')}` : typed;
  // The 31st of February would become a day in March.
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(timeOf(day)) && plain(timeOf(day)) === day
    ? day
    : null;
}
