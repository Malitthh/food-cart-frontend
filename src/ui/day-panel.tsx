'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { addMonths, firstOfMonth, weeksOf } from '@/lib/calendar';
import { formatMonth } from '@/lib/dates';
import { IconButton } from './button';
import { DayGrid } from './day-grid';

type Props = {
  id: string;
  testId: string;
  label: string;
  /** Where the month opens and the keyboard starts. */
  chosen: string | undefined;
  today: string;
  onChoose: (day: string) => void;
  isOff?: (day: string) => boolean;
  isInside?: (day: string) => boolean;
  isEnd?: (day: string) => boolean;
  /** Quick choices, above or below the days. */
  before?: ReactNode;
  after?: ReactNode;
};

/** One small month that opens at a field. */
export function DayPanel(props: Props) {
  const { id, testId, label, chosen, today, onChoose, isOff, isInside, isEnd, before, after } = props;
  const [month, setMonth] = useState(chosen ?? today);
  const panel = useRef<HTMLDivElement>(null);
  const title = formatMonth(month);

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')?.focus();
  }, []);
  // The focus of the keyboard stays on the button, so somebody can go on through the year.
  const turn = (by: number) => setMonth(firstOfMonth(addMonths(month, by)));
  return (
    <div ref={panel} id={id} data-testid={testId} role="dialog" aria-label={label} className="day-panel">
      {before}
      <div className="day-panel-head">
        <IconButton
          icon="back"
          label="Month before"
          data-testid="calendar-previous"
          onClick={() => turn(-1)}
        />
        <p aria-live="polite" data-testid="calendar-title" className="font-semibold">
          {title}
        </p>
        <IconButton icon="next" label="Next month" data-testid="calendar-next" onClick={() => turn(1)} />
      </div>
      <DayGrid
        label={title}
        weeks={weeksOf(month)}
        month={month}
        chosen={chosen}
        start={month}
        today={today}
        onChoose={onChoose}
        onLeave={setMonth}
        isOff={isOff}
        isInside={isInside}
        isEnd={isEnd}
      />
      {after}
    </div>
  );
}
