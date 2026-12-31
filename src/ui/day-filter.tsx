'use client';

import { useId, useRef, useState } from 'react';
import { formatWeekday } from '@/lib/dates';
import { Button } from './button';
import { DayPanel } from './day-panel';
import { TypedDay } from './typed-day';
import { useDismiss } from './use-dismiss';
import { useReady } from './use-ready';

export type DayChoice = {
  name: string;
  label: string;
  value: string | undefined;
  today: string;
  /** The words for no choice, such as "Any day". */
  any: string;
};
type Props = DayChoice & { onChoose: (day: string) => void };

/** A day as a small filter beside others. Without scripts it is the date field of the browser. */
export function DayFilter({ name, label, value, today, any, onChoose }: Props) {
  const id = useId();
  const [isOpen, setOpen] = useState(false);
  const isReady = useReady();
  const box = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDismiss(box, isOpen, close);

  if (!isReady)
    return <input type="date" name={name} aria-label={label} defaultValue={value} className="control" />;
  const choose = (day: string) => {
    close();
    box.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
    onChoose(day);
  };
  return (
    <div ref={box} className="day-pick">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setOpen(!isOpen)}
        className="control select-look"
      >
        <span className="sr-only">{label}: </span>
        {value ? formatWeekday(value) : any}
      </button>
      {isOpen && (
        <DayPanel
          id={id}
          label={label}
          chosen={value}
          today={today}
          onChoose={choose}
          before={<TypedDay label="Day" value={value} onDay={choose} />}
          after={
            value && (
              <Button look="text" small className="mt-1 w-full" onClick={() => choose('')}>
                {any}
              </Button>
            )
          }
        />
      )}
    </div>
  );
}
