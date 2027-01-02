import Link from 'next/link';
import { type CalendarEntry, type Role, WINDOWS } from '@/api/schemas';
import { formatLongDay } from '@/lib/dates';
import { windowName } from '@/lib/delivery';
import { Icon } from '@/ui/icon';
import { KIND_ICONS, wordsOf } from './words';

type Props = {
  days: string[];
  today: string;
  entries: CalendarEntry[];
  viewer: Role;
  warehouseId: string | undefined;
  /** Where a full day is, when a cell has no room for all of it. */
  hrefOf: (day: string) => string;
};

const SHOWN = 3;
const shortName = (day: string) => formatLongDay(day).slice(0, 3);

/** Seven days beside each other, with one line for each delivery time. */
export function WeekTable({ days, today, entries, viewer, warehouseId, hrefOf }: Props) {
  // Payouts and goods on the move have a day but no time. Without any of them the line would stay empty.
  const rows = [null, ...WINDOWS].filter((row) => row || entries.some(({ window }) => window === null));
  return (
    <table id="week-table" data-testid="week-table" className="week-table">
      <caption className="sr-only">The week, by delivery time</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">Time</span>
          </th>
          {days.map((day) => (
            <th key={day} scope="col" aria-current={day === today ? 'date' : undefined}>
              <Link data-testid="week-day" data-day={day} href={hrefOf(day)}>
                <span className="sr-only">{formatLongDay(day)}</span>
                <span aria-hidden="true">
                  {shortName(day)}
                  <span className="day-number">{Number(day.slice(8))}</span>
                </span>
              </Link>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr data-testid="week-row" key={row ?? 'day'}>
            <th scope="row">{row ? windowName(row) : 'All day'}</th>
            {days.map((day) => {
              const here = entries.filter((entry) => entry.day === day && entry.window === row);
              const cut = here.length > SHOWN ? SHOWN - 1 : here.length;
              return (
                <td key={day} data-today={day === today || undefined}>
                  {here.slice(0, cut).map((entry) => {
                    const { brief, href } = wordsOf(entry, viewer, warehouseId);
                    const isAlarm = entry.kind === 'orders' && entry.withoutRun > 0;
                    return (
                      <Link
                        data-testid="week-entry"
                        key={`${entry.kind} ${'id' in entry ? entry.id : ''}`}
                        href={href}
                        className="week-entry state"
                        data-alarm={isAlarm || undefined}
                      >
                        <Icon name={KIND_ICONS[entry.kind]} size={16} />
                        <span>
                          <strong>{brief[0]}</strong>
                          {brief[1] && <span>{brief[1]}</span>}
                        </span>
                      </Link>
                    );
                  })}
                  {cut < here.length && (
                    <Link data-testid="week-more" href={hrefOf(day)} className="week-more">
                      {here.length - cut} more
                    </Link>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
