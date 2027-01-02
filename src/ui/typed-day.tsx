'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { readDay } from '@/lib/calendar';
import { formatDate } from '@/lib/dates';
import { useNames } from './named-form';

type Props = {
  /** Only for finding it. The form around it does not send this field. */
  name: string;
  label: string;
  value: string | undefined;
  /** Why this day does not go with the other one. */
  error?: string | null;
  /** Somebody who presses Enter is done, and somebody who goes on to the next field perhaps not. */
  onDay: (day: string, isEnter: boolean) => void;
};

/** A day as text inside the small calendar, for somebody who knows it already. Enter counts, and leaving it too. */
export function TypedDay({ name, label, value, error, onDay }: Props) {
  const { id, testId } = useNames(name);
  const shown = value ? formatDate(value) : '';
  const [text, setText] = useState(shown);
  // The day was chosen in the calendar below, so the text follows.
  const [last, setLast] = useState(value);
  if (value !== last) {
    setLast(value);
    setText(shown);
  }
  // Enter closes the calendar, and the field is left with that too. The day must count only once.
  const taken = useRef(value);
  const isUnread = text.trim() !== '' && readDay(text) === null;
  const problem = isUnread ? 'Write it like 2 Dec 2026' : error;
  const take = (isEnter: boolean) => {
    const day = readDay(text);
    if (!day || (!isEnter && (day === value || day === taken.current))) return;
    taken.current = day;
    onDay(day, isEnter);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    // Around it is the form of all filters, which must not go off with the old day.
    event.preventDefault();
    take(true);
  };
  return (
    <div className="grid min-w-0 content-start gap-1">
      <label htmlFor={id} className="text-[0.875rem] font-semibold">
        {label}
      </label>
      <input
        id={id}
        data-testid={`${testId}-input`}
        value={text}
        placeholder="2 Dec 2026"
        autoComplete="off"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-help` : undefined}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => take(false)}
        className="control"
      />
      {problem && (
        <p id={`${id}-help`} data-testid={`${testId}-error`} className="text-[0.875rem] text-error">
          {problem}
        </p>
      )}
    </div>
  );
}
