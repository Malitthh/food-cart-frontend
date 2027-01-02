'use client';

import Link from 'next/link';
import { useActiveInView } from './use-active-in-view';

type Entry = { key: string; label: string; href: string; count?: number | undefined; isActive: boolean };

type Props = { label: string; testId: string; entries: Entry[] };

/** The parts of one list, as links: the address says what is shown, and "back" undoes a choice. */
export function Tabs({ label, testId, entries }: Props) {
  const list = useActiveInView(entries.find((entry) => entry.isActive)?.label);
  return (
    <nav aria-label={label} data-testid={testId} className="min-w-0">
      <ul ref={list} className="tabs">
        {entries.map((entry) => (
          <li data-testid="tab-item" key={entry.key}>
            <Link
              href={entry.href}
              data-testid="tab"
              data-id={entry.key}
              aria-current={entry.isActive ? 'page' : undefined}
            >
              {entry.label}
              {Boolean(entry.count) && <span className="tabular-nums">{entry.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
