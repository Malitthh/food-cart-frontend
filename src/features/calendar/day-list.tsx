import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { CalendarEntry, Role } from '@/api/schemas';
import { formatLongDay } from '@/lib/dates';
import { windowName } from '@/lib/delivery';
import { Icon } from '@/ui/icon';
import { RunTag, TransferTag } from '@/ui/tag';
import { KIND_ICONS, wordsOf } from './words';

type Props = { day: string; entries: CalendarEntry[]; viewer: Role; warehouseId: string | undefined };

function State({ entry }: { entry: CalendarEntry }) {
  if (entry.kind === 'run') return <RunTag status={entry.status} />;
  if (entry.kind === 'transfer') return <TransferTag status={entry.status} />;
  return null;
}

/** Everything on one day, in the order of the clock. What has no time comes first. */
export function DayList({ day, entries, viewer, warehouseId }: Props) {
  return (
    <section aria-labelledby="chosen-day" className="day-list">
      <h3 id="chosen-day" className="text-heading">
        {formatLongDay(day)}
      </h3>
      {entries.length === 0 && <p className="mt-2 text-ink-soft">Nothing on this day.</p>}
      <ul>
        {entries.map((entry) => {
          const { title, note, href } = wordsOf(entry, viewer, warehouseId);
          const { kind, window } = entry;
          const plan = kind === 'orders' && entry.withoutRun > 0;
          return (
            <li key={`${kind} ${window} ${'id' in entry ? entry.id : ''}`}>
              <Icon name={KIND_ICONS[kind]} />
              <div className="min-w-0">
                {window && <p className="day-time">{windowName(window)}</p>}
                <p className="font-semibold">
                  <Link href={href} className="cover-link">
                    {title}
                  </Link>
                </p>
                <p className="text-[0.9375rem] text-ink-soft">{note}</p>
                {plan && (
                  <Link href={`/office/runs/new${toQuery({ warehouseId })}`} className="day-plan">
                    {entry.withoutRun} without a run, plan it
                  </Link>
                )}
              </div>
              <State entry={entry} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
