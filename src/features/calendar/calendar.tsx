'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import type { CalendarEntry, Role } from '@/api/schemas';
import { firstOfWeek, weekOf, weeksOf } from '@/lib/calendar';
import { formatDate, formatMonth, formatPlainDay } from '@/lib/dates';
import { dayParam } from '@/lib/params';
import { DayGrid } from '@/ui/day-grid';
import { FilterLinks } from '@/ui/filter-links';
import { Icon } from '@/ui/icon';
import { hrefOf, isLoaded, move, type Place, type Shown } from './address';
import { DayList } from './day-list';
import { DayMarks } from './day-marks';
import { WeekTable } from './week-table';
import { dayInWords } from './words';

type Props = { place: Place; shown: Shown; entries: CalendarEntry[]; viewer: Role };

const titleOf = ({ view, day }: Shown) => {
  if (view === 'month') return formatMonth(day);
  const [first = day, last = day] = [weekOf(day)[0], weekOf(day)[6]];
  return `${formatPlainDay(first)} to ${formatDate(last)}`;
};

/** A month or a week with everything that has a date. A click on a day shows all of it. */
export function Calendar({ place, shown, entries, viewer }: Props) {
  const router = useRouter();
  const [isLoading, startLoading] = useTransition();
  // A day of the same weeks changes only the address, without a trip to the server.
  const typed = dayParam(useSearchParams().get('day') ?? undefined) ?? place.today;
  const day = isLoaded(shown, typed) ? typed : shown.day;
  const { view } = shown;
  const link = (next: Partial<Shown>) => hrefOf(place, { view, day, ...next });
  const on = (date: string) => entries.filter((entry) => entry.day === date);

  const choose = (next: string) => {
    if (isLoaded(shown, next)) window.history.pushState(null, '', link({ day: next }));
    else startLoading(() => router.push(link({ day: next }), { scroll: false }));
  };
  const title = titleOf(shown);
  const isWeek = view === 'week';
  return (
    <div className="calendar" data-view={view} aria-busy={isLoading}>
      <div className="calendar-head">
        <h2 aria-live="polite" className="text-heading">
          {title}
        </h2>
        <nav data-testid="calendar-nav" aria-label={isWeek ? 'Weeks' : 'Months'} className="calendar-steps">
          <Link
            data-testid="calendar-previous"
            href={hrefOf(place, move({ view, day }, -1))}
            scroll={false}
            className="icon-btn state"
          >
            <Icon name="back" />
            <span className="sr-only">{isWeek ? 'Week before' : 'Month before'}</span>
          </Link>
          <Link
            data-testid="calendar-today"
            href={link({ day: place.today })}
            scroll={false}
            className="btn btn-line state"
          >
            Today
          </Link>
          <Link
            data-testid="calendar-next"
            href={hrefOf(place, move({ view, day }, 1))}
            scroll={false}
            className="icon-btn state"
          >
            <Icon name="next" />
            <span className="sr-only">{isWeek ? 'Next week' : 'Next month'}</span>
          </Link>
        </nav>
        <FilterLinks
          testId="calendar-view"
          label="View"
          isJoined
          entries={(['month', 'week'] as const).map((entry) => ({
            key: entry,
            label: entry === 'month' ? 'Month' : 'Week',
            href: link({ view: entry }),
            isActive: view === entry,
          }))}
        />
      </div>
      {isWeek && (
        <WeekTable
          days={weekOf(day)}
          today={place.today}
          entries={entries}
          viewer={viewer}
          warehouseId={place.keep?.warehouseId}
          hrefOf={(date) => link({ view: 'month', day: date })}
        />
      )}
      <div className="calendar-days">
        <DayGrid
          key={view}
          label={title}
          weeks={isWeek ? [weekOf(firstOfWeek(day))] : weeksOf(day)}
          month={isWeek ? undefined : day}
          chosen={day}
          today={place.today}
          onChoose={choose}
          onLeave={choose}
          hrefOf={(date) => link({ day: date })}
          nameOf={(date) => dayInWords(on(date), viewer)}
          className="calendar-grid"
        >
          {(date) => <DayMarks entries={on(date)} viewer={viewer} />}
        </DayGrid>
        <DayList day={day} entries={on(day)} viewer={viewer} warehouseId={place.keep?.warehouseId} />
      </div>
    </div>
  );
}
