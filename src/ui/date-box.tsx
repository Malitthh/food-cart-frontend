'use client';

import { useState } from 'react';
import { formatDate } from '@/lib/dates';
import { useNames } from './named-form';

/**
 * A date in one line with other controls: its label stands inside. It is read as "2 Dec 2026", because 12/02/2026
 * means two different days. While somebody types, the field of the browser is there.
 */
export function DateBox({ name, label, value }: { name: string; label: string; value: string }) {
  const { id, testId } = useNames(name);
  const [date, setDate] = useState(value);
  return (
    <div className="date-box control">
      <label htmlFor={id} className="date-label">
        {label}
      </label>
      <span aria-hidden="true" className="date-read">
        {date && formatDate(date)}
      </span>
      <input
        id={id}
        name={name}
        data-testid={`${testId}-input`}
        type="date"
        className="date-field"
        defaultValue={value}
        onChange={(event) => setDate(event.target.value)}
      />
    </div>
  );
}
