import type { DeliveryDay, DeliveryTime, Quote } from '@/api/schemas';
import { formatWeekday, plainDay } from './dates';
import { formatMoney } from './money';

const TOMORROW = 1;

/** 17 -> "5 pm". */
const hour = (value: number) => ({ clock: ((value + 11) % 12) + 1, half: value < 12 ? 'am' : 'pm' });

/** "14-17" -> "2 to 5 pm", "11-14" -> "11 am to 2 pm". */
export function windowName(window: DeliveryTime['window']): string {
  const [from, to] = window.split('-').map((part) => hour(Number(part)));
  if (!from || !to) return window;
  return `${from.clock}${from.half === to.half ? '' : ` ${from.half}`} to ${to.clock} ${to.half}`;
}

/** "Today", "Tomorrow", or "Sat 2 Jan". */
export function dayName(day: string, now: Date): string {
  if (day === plainDay(now)) return 'Today';
  if (day === plainDay(now, TOMORROW)) return 'Tomorrow';
  return formatWeekday(day);
}

export const timeName = ({ day, window }: DeliveryTime, now: Date) =>
  `${dayName(day, now)}, ${windowName(window)}`;

/** The same inside a sentence: "tomorrow, 8 to 11 am", but "Sat 2 Jan, 8 to 11 am". */
export const timeInSentence = (time: DeliveryTime, now: Date) =>
  timeName(time, now).replace(/^To/, (start) => start.toLowerCase());

/** The first time that can still be chosen, or nothing when every place is taken. */
export function nextTime(days: DeliveryDay[]): DeliveryTime | undefined {
  for (const { day, windows } of days) {
    const open = windows.find((entry) => entry.open);
    if (open) return { day, window: open.window };
  }
  return undefined;
}

/** Sorts by the moment of delivery: "2027-01-02 08-11" comes before "2027-01-02 11-14". */
export const compareTimes = (a: DeliveryTime, b: DeliveryTime) =>
  `${a.day} ${a.window}`.localeCompare(`${b.day} ${b.window}`);

type Far = Pick<Quote, 'problem' | 'goodsCents' | 'farFromCents'>;

/** Why nobody comes to this place with this basket, and what would change that. */
export function farText({ problem, goodsCents, farFromCents }: Far, place: string): string | null {
  if (problem === 'TOO_FAR')
    return `${place} is too far from all our stores. Nobody can bring food there yet.`;
  if (problem !== 'TOO_SMALL_FOR_FAR') return null;
  const [least, more] = [farFromCents, farFromCents - goodsCents].map(formatMoney);
  return `${place} is far from our stores. They come for orders from ${least}. Add ${more} more.`;
}
