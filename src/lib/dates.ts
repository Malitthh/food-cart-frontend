// One fixed zone: the server and every browser must print the same text, and the shop delivers in Brisbane.
const timeZone = 'Australia/Brisbane';

const day = new Intl.DateTimeFormat('en-AU', { timeZone, day: 'numeric', month: 'short', year: 'numeric' });
const shortDay = new Intl.DateTimeFormat('en-AU', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const shortDate = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const weekday = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const moment = new Intl.DateTimeFormat('en-AU', {
  timeZone,
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});
const isoDay = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const DAY_MS = 86_400_000;

export const formatDay = (iso: string) => day.format(new Date(iso));
export const formatMoment = (iso: string) => moment.format(new Date(iso));

/** "2026-01-31" -> "31 Jan". A plain day has no zone, so it is read and printed in UTC. */
export const formatPlainDay = (plain: string) => shortDay.format(new Date(`${plain}T00:00:00Z`));

/** "2026-12-02" -> "2 Dec 2026". */
export const formatDate = (plain: string) => shortDate.format(new Date(`${plain}T00:00:00Z`));

/** "2027-01-02" -> "Sat 2 Jan". */
export const formatWeekday = (plain: string) =>
  weekday.format(new Date(`${plain}T00:00:00Z`)).replace(',', '');

const longDay = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const month = new Intl.DateTimeFormat('en-AU', { timeZone: 'UTC', month: 'long', year: 'numeric' });
/** "2027-01-02" -> "Saturday 2 January". */
export const formatLongDay = (plain: string) =>
  longDay.format(new Date(`${plain}T00:00:00Z`)).replace(',', '');
/** "2027-01-02" -> "January 2027". */
export const formatMonth = (plain: string) => month.format(new Date(`${plain}T00:00:00Z`));

/** Today in Brisbane, moved by some days, as "2026-01-31". */
export const plainDay = (now: Date, shift = 0) => isoDay.format(new Date(now.getTime() + shift * DAY_MS));

const HOUR_MS = 3_600_000;

export const hoursSince = (iso: string, now: Date) => (now.getTime() - new Date(iso).getTime()) / HOUR_MS;

/** For news: "5 min ago", and "just now" instead of "0 min ago". */
export function formatAgo(sinceIso: string, now: Date): string {
  const wait = formatWait(sinceIso, now);
  return wait === '0 min' ? 'just now' : `${wait} ago`;
}

/** How long something has waited: "5 min", "3 h", "2 days". */
export function formatWait(sinceIso: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(sinceIso).getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 48 * 60) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / (24 * 60))} days`;
}
