'use client';

import Link from 'next/link';
import { useActiveInView } from './use-active-in-view';

type Entry = { label: string; href: string; count?: number | undefined; isActive: boolean };

/** The parts of one list, as links: the address says what is shown, and "back" undoes a choice. */
export function Tabs({ label, entries }: { label: string; entries: Entry[] }) {
  const list = useActiveInView(entries.find((entry) => entry.isActive)?.label);
  return (
    <nav aria-label={label} className="min-w-0">
      <ul ref={list} className="tabs">
        {entries.map((entry) => (
          <li key={entry.label}>
            <Link href={entry.href} aria-current={entry.isActive ? 'page' : undefined}>
              {entry.label}
              {Boolean(entry.count) && <span className="tabular-nums">{entry.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
