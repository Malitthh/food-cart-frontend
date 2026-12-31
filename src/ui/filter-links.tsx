import Link from 'next/link';
import { cx } from '@/lib/cx';

type Entry = { label: string; href: string; count?: number; isActive: boolean };

type Props = {
  label: string;
  entries: Entry[];
  /** One control with parts, for a choice that stands beside others of this kind. */
  isJoined?: boolean;
};

/** Filters that are links: the address says what is shown, and "back" undoes a choice. */
export function FilterLinks({ label, entries, isJoined = false }: Props) {
  return (
    <nav aria-label={label}>
      <ul className={isJoined ? 'segments' : 'chips'}>
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link
              href={entry.href}
              aria-current={entry.isActive ? 'page' : undefined}
              className={cx('state', isJoined ? 'segment' : 'chip')}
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
