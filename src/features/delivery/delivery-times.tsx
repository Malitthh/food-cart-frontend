'use client';

import { type KeyboardEvent, useId, useState } from 'react';
import type { DeliveryDay } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { plainDay } from '@/lib/dates';
import { dayName, nextTime, windowName } from '@/lib/delivery';
import { Icon } from '@/ui/icon';
import { Notice } from '@/ui/notice';

type Window = DeliveryDay['windows'][number];

/** The back end never says more than this, because the rest is nobody's business. */
const ENOUGH = 3;

/** The times of a day close one after the other, so a closed time after an open one has too little room. */
function note({ open, left }: Window, isLate: boolean) {
  if (left === 0) return 'Full';
  if (!open) return isLate ? 'Closed' : 'Not enough room for this basket';
  return left < ENOUGH ? `Only ${left} left` : '';
}

type Props = { days: DeliveryDay[]; now: Date; error: string | undefined };

/** Days as tabs, and the four times of a day. A time that is full or closed stays in view, so people see why. */
export function DeliveryTimes({ days, now, error }: Props) {
  const id = useId();
  const [shown, setShown] = useState(nextTime(days)?.day ?? days[0]?.day);
  const [chosen, setChosen] = useState('');

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (days.findIndex(({ day }) => day === shown) + step + days.length) % days.length;
    setShown(days[index]?.day);
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[index]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-title`}
      aria-invalid={error ? true : undefined}
      aria-describedby={error && `${id}-error`}
      tabIndex={-1}
    >
      <h2 id={`${id}-title`} className="text-heading">
        When do we come?
      </h2>
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 font-medium text-error">
          <Icon name="warning" size={18} />
          {error}
        </p>
      )}
      {!nextTime(days) && (
        <Notice kind="info" className="mt-4">
          No time has enough room for this basket. Please take something out, or order again tomorrow.
        </Notice>
      )}
      <div role="tablist" aria-label="Day" className="mt-4 flex border-b border-line" onKeyDown={onKeyDown}>
        {days.map(({ day }) => {
          const [name, ...date] = dayName(day, now).split(' ');
          const isShown = day === shown;
          return (
            <button
              key={day}
              type="button"
              role="tab"
              id={`${id}-${day}`}
              aria-selected={isShown}
              aria-controls={`${id}-${day}-times`}
              tabIndex={isShown ? 0 : -1}
              onClick={() => setShown(day)}
              className={cx(
                '-mb-px min-h-14 flex-1 border-b-3 px-0.5 text-[0.8125rem] leading-tight font-semibold sm:text-base',
                isShown ? 'border-primary text-primary' : 'border-transparent',
              )}
            >
              {name}
              {date.length > 0 && <span className="block font-medium">{date.join(' ')}</span>}
            </button>
          );
        })}
      </div>
      {days.map(({ day, windows }) => (
        <div
          key={day}
          role="tabpanel"
          id={`${id}-${day}-times`}
          aria-labelledby={`${id}-${day}`}
          hidden={day !== shown}
        >
          <div className="grid gap-3 pt-4 grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
            {windows.map((entry, index) => {
              const isLate = day === plainDay(now) && !windows.slice(0, index).some(({ open }) => open);
              const value = `${day} ${entry.window}`;
              return (
                <label key={value} className="choice">
                  <input
                    type="radio"
                    name="delivery"
                    value={value}
                    disabled={!entry.open}
                    checked={entry.open && value === chosen}
                    onChange={() => setChosen(value)}
                  />
                  <span className="flex-1 font-semibold">{windowName(entry.window)}</span>
                  <span className="text-[0.9375rem]">{note(entry, isLate)}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
