'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { readDay } from '@/lib/calendar';
import { formatDate } from '@/lib/dates';
import { IconButton } from './button';
import { DayPanel } from './day-panel';
import { describe, Frame, type Texts, useBase } from './field';
import { useDismiss } from './use-dismiss';
import { useReady } from './use-ready';

type Props = Texts & {
  /** Empty while nobody has chosen one. */
  value: string;
  today: string;
  min: string;
  max: string;
  /** For a day that is saved by itself, as soon as it can be read. */
  onDay?: (day: string) => void;
};

/**
 * A day of a form. It can be typed, "2 Dec 2026" or "2/12/2026", or chosen from a small calendar.
 * Before the scripts run it is the date field of the browser.
 */
export function DateField({ name, label, hint, error, testId, value, today, min, max, onDay }: Props) {
  const base = useBase({ name, label, hint, error, testId });
  const [text, setText] = useState(value && formatDate(value));
  const [isOpen, setOpen] = useState(false);
  const isReady = useReady();
  const box = useRef<HTMLSpanElement>(null);
  const sent = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  useDismiss(box, isOpen, close);

  if (!isReady)
    return (
      <Frame {...base}>
        <input {...describe(base)} type="date" min={min} max={max} defaultValue={value} className="control" />
      </Frame>
    );
  const day = readDay(text);
  const choose = (next: string) => {
    flushSync(() => setText(formatDate(next)));
    // The form hears of a day that was typed by itself, and of a chosen one only like this.
    sent.current?.dispatchEvent(new Event('input', { bubbles: true }));
    onDay?.(next);
    close();
    box.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
  };
  return (
    <Frame {...base}>
      <span ref={box} className="day-pick" data-field={name}>
        {/* What cannot be read goes along as it is, and the form then says what is wrong. */}
        <input ref={sent} type="hidden" name={name} value={day ?? text} />
        <input
          {...describe(base)}
          name={undefined}
          value={text}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
          onBlur={() => {
            if (!day) return;
            setText(formatDate(day));
            onDay?.(day);
          }}
          className="control pr-12"
        />
        <IconButton
          icon="calendar"
          label="Choose a day"
          data-testid={`${base.testId}-open`}
          aria-expanded={isOpen}
          aria-controls={`${base.id}-days`}
          onClick={() => setOpen(!isOpen)}
          className="day-open"
        />
        {isOpen && (
          <DayPanel
            id={`${base.id}-days`}
            testId={`${base.testId}-calendar`}
            label={label}
            chosen={day ?? undefined}
            today={today}
            onChoose={choose}
            isOff={(date) => date < min || date > max}
          />
        )}
      </span>
    </Frame>
  );
}
