import Link from 'next/link';
import { cx } from '@/lib/cx';

type Entry = { label: string; href: string; count?: number; isActive: boolean };

/** Filters that are links: the address says what is shown, and "back" undoes a choice. */
export function FilterLinks({ label, entries }: { label: string; entries: Entry[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-1.5">
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link
              href={entry.href}
              aria-current={entry.isActive ? 'page' : undefined}
              className={cx(
                'state flex min-h-10 items-center gap-2 rounded-md px-3.5 font-semibold',
                entry.isActive ? 'bg-primary text-on-primary' : 'bg-surface-high',
              )}
            >
              {entry.label}
              {entry.count !== undefined && <span className="tabular-nums">{entry.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
