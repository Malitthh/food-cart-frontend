import Link from 'next/link';

type Entry = { label: string; href: string; count?: number; isActive: boolean };

/** Filters that are links: the address says what is shown, and "back" undoes a choice. */
export function FilterLinks({ label, entries }: { label: string; entries: Entry[] }) {
  return (
    <nav aria-label={label}>
      <ul className="chips">
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link href={entry.href} aria-current={entry.isActive ? 'page' : undefined} className="chip state">
              {entry.label}
              {entry.count !== undefined && <span className="tabular-nums">{entry.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
