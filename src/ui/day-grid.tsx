'use client';

import Link from 'next/link';
import { type KeyboardEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { monthOf, stepOf } from '@/lib/calendar';
import { cx } from '@/lib/cx';
import { formatLongDay } from '@/lib/dates';

const WEEKDAYS = [
  ['Mon', 'Monday'],
  ['Tue', 'Tuesday'],
  ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'],
  ['Fri', 'Friday'],
  ['Sat', 'Saturday'],
  ['Sun', 'Sunday'],
] as const;

type Props = {
  /** What this grid shows, such as "January 2027". */
  label: string;
  weeks: string[][];
  /** Days outside this month are quieter. */
  month?: string;
  chosen: string | undefined;
  /** The day the keyboard starts at when none is chosen. */
  start?: string;
  today: string;
  onChoose: (day: string) => void;
  /** An arrow leads out of these weeks. The new weeks come from outside, and the focus goes on there. */
  onLeave: (day: string) => void;
  /** With it each day is a link, and works before any script has loaded. */
  hrefOf?: (day: string) => string;
  /** What is on this day, for a screen reader: "12 orders, 3 runs". */
  nameOf?: (day: string) => string;
  isOff?: (day: string) => boolean;
  /** From the first to the last of several days. */
  isInside?: (day: string) => boolean;
  /** The first and the last of them. */
  isEnd?: (day: string) => boolean;
  children?: (day: string) => ReactNode;
  className?: string;
};

/** Days in weeks, from Monday. One tab stop: the arrows go from day to day, Enter chooses. */
export function DayGrid(props: Props) {
  const { label, weeks, month, chosen, start, today, onChoose, onLeave } = props;
  const { hrefOf, nameOf, isOff, isInside, isEnd, children, className } = props;
  const grid = useRef<HTMLTableElement>(null);
  const follows = useRef(false);
  const [at, setAt] = useState(chosen);
  // Another day was chosen from outside, for example with "Today": the keyboard goes on there.
  const [last, setLast] = useState(chosen);
  if (chosen !== last) {
    setLast(chosen);
    setAt(chosen);
  }
  const isShown = (day: string | undefined) => day !== undefined && weeks.some((week) => week.includes(day));
  // Exactly one day must be reachable with Tab, whatever the page shows now.
  const stop = [at, chosen, start, today].find(isShown) ?? weeks[0]?.[0];

  useEffect(() => {
    if (!follows.current || at === undefined) return;
    const day = grid.current?.querySelector<HTMLElement>(`[data-day="${at}"]`);
    if (!day) return;
    follows.current = false;
    day.focus();
  });

  const onKeyDown = (event: KeyboardEvent) => {
    const day = event.target instanceof HTMLElement ? event.target.dataset.day : undefined;
    const next = day && !event.ctrlKey && !event.altKey && !event.metaKey && stepOf(event.key, day);
    if (!next) return;
    event.preventDefault();
    follows.current = true;
    setAt(next);
    if (!isShown(next) || (month && monthOf(next) !== monthOf(month))) onLeave(next);
  };
  const choose = (day: string) => (event: MouseEvent) => {
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (opensElsewhere && hrefOf) return;
    event.preventDefault();
    if (isOff?.(day)) return;
    setAt(day);
    onChoose(day);
  };
  return (
    <table
      ref={grid}
      // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: this is how a grid of days is written
      role="grid"
      data-testid="calendar-grid"
      aria-label={label}
      className={cx('day-grid', className)}
      onKeyDown={onKeyDown}
    >
      <thead>
        <tr>
          {WEEKDAYS.map(([short, long]) => (
            <th key={long} scope="col" abbr={long}>
              {short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr data-testid="calendar-week" key={week[0]}>
            {week.map((day) => {
              const what = nameOf?.(day);
              const shared = {
                'data-testid': 'calendar-day',
                'data-day': day,
                tabIndex: day === stop ? 0 : -1,
                'aria-current': day === today ? ('date' as const) : undefined,
                className: 'day',
                onClick: choose(day),
              };
              const face = (
                <>
                  <span className="sr-only">{[formatLongDay(day), what].filter(Boolean).join(', ')}</span>
                  {/* The same in short, for the eye. */}
                  <span aria-hidden="true" className="day-face">
                    <span className="day-number">{Number(day.slice(8))}</span>
                    {children?.(day)}
                  </span>
                </>
              );
              return (
                // biome-ignore lint/a11y/useFocusableInteractive: the link or the button inside takes the focus
                <td
                  key={day}
                  // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the same, for one day of it
                  role="gridcell"
                  aria-selected={day === chosen || isEnd?.(day) === true}
                  data-inside={isInside?.(day) || undefined}
                  className={cx(month && monthOf(day) !== monthOf(month) && 'is-outside')}
                >
                  {hrefOf ? (
                    <Link href={hrefOf(day)} scroll={false} {...shared}>
                      {face}
                    </Link>
                  ) : (
                    <button type="button" aria-disabled={isOff?.(day) || undefined} {...shared}>
                      {face}
                    </button>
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
