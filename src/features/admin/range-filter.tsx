'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toQuery } from '@/api/client';
import { formatDate } from '@/lib/dates';
import { REPORT_DAYS } from '@/lib/limits';
import { Button } from '@/ui/button';
import { DateBox } from '@/ui/date-box';
import { DayPanel } from '@/ui/day-panel';
import { Icon } from '@/ui/icon';
import { TypedDay } from '@/ui/typed-day';
import { useDismiss } from '@/ui/use-dismiss';
import { useReady } from '@/ui/use-ready';
import { type Range, rangeProblem } from './range';

type Props = Range & { path: string; today: string };

/**
 * The first and the last day in one field. The first click in the calendar is the start, the second one the end,
 * and then the page follows. Without scripts there are two date fields and a button.
 */
export function RangeFilter({ path, from, to, today }: Props) {
  const router = useRouter();
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState<Range>({ from, to });
  const [needsEnd, setNeedsEnd] = useState(false);
  const isReady = useReady();
  const box = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDismiss(box, isOpen, close);

  if (!isReady)
    return (
      <form data-testid="range-form" id="range-form" name="range" action={path} className="control-group">
        <DateBox name="from" label="From" value={from} />
        <DateBox name="to" label="To" value={to} />
        <Button data-testid="range-submit" type="submit" look="line">
          Show
        </Button>
      </form>
    );

  const take = (next: Range) => {
    setDraft(next);
    setNeedsEnd(false);
    if (rangeProblem(next)) return;
    close();
    box.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
    router.push(path + toQuery(next));
  };
  const type = (next: Range, isEnter: boolean) => {
    if (isEnter) return take(next);
    setDraft(next);
    setNeedsEnd(false);
  };
  const choose = (day: string) => {
    if (needsEnd) {
      const [first = day, last = day] = [draft.from, day].sort();
      return take({ from: first, to: last });
    }
    setDraft({ from: day, to: day });
    setNeedsEnd(true);
  };
  const toggle = () => {
    setDraft({ from, to });
    setNeedsEnd(false);
    setOpen(!isOpen);
  };
  const problem = rangeProblem(draft);
  const isNew = draft.from !== from || draft.to !== to;
  const help = needsEnd
    ? `From ${formatDate(draft.from)}. Now choose the last day.`
    : `Choose the first day. At most ${REPORT_DAYS} days.`;
  return (
    <div ref={box} className="day-pick">
      <button
        data-testid="range-button"
        id="range"
        type="button"
        aria-expanded={isOpen}
        aria-controls="range-days"
        onClick={toggle}
        className="control range-open"
      >
        <Icon name="calendar" size={20} />
        <span className="sr-only">Days: </span>
        {formatDate(from)} to {formatDate(to)}
      </button>
      {isOpen && (
        <DayPanel
          id="range-days"
          testId="range-calendar"
          label="Days of the report"
          chosen={draft.to}
          today={today}
          onChoose={choose}
          isOff={(day) => day > today}
          isEnd={(day) => day === draft.from || day === draft.to}
          isInside={(day) => day >= draft.from && day <= draft.to}
          before={
            <div className="mb-2 grid grid-cols-2 gap-2">
              <TypedDay
                name="range-from"
                label="From"
                value={draft.from}
                error={problem}
                onDay={(day, isEnter) => type({ from: day, to: draft.to }, isEnter)}
              />
              <TypedDay
                name="range-to"
                label="To"
                value={draft.to}
                onDay={(day, isEnter) => type({ from: draft.from, to: day }, isEnter)}
              />
            </div>
          }
          after={
            <>
              <p role="status" className="mt-2 min-h-[1.5em] text-[0.9375rem] text-ink-soft">
                {help}
              </p>
              {/* For two days that were typed. Two clicks in the calendar need no button. */}
              {isNew && !needsEnd && !problem && (
                <Button data-testid="range-take" small className="mt-2 w-full" onClick={() => take(draft)}>
                  Show these days
                </Button>
              )}
            </>
          }
        />
      )}
    </div>
  );
}
