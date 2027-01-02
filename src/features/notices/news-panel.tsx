import Link from 'next/link';
import { useRef } from 'react';
import type { Notices } from '@/api/platform-schemas';
import type { Role } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatAgo } from '@/lib/dates';
import { Icon } from '@/ui/icon';
import { wordsOf } from './words';

type Item = Notices['items'][number];

type Props = {
  items: Item[];
  role: Role;
  isOpen: boolean;
  onFollow: () => void;
  onClear: (ids: string[], older: boolean) => void;
};

type RowProps = Pick<Props, 'role' | 'onFollow'> & { item: Item; onClear: () => void };

function Row({ item, role, onFollow, onClear }: RowProps) {
  const { icon, title, href } = wordsOf(item, role);
  return (
    <li data-testid="news-item" data-id={item.id} className="news-item flex items-start">
      <Link data-testid="news-link" href={href} onClick={onFollow} className="news-row state">
        <span className={cx('news-icon', !item.read && 'is-new')}>
          <Icon name={icon} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cx('block leading-snug', !item.read && 'font-semibold')}>{title}</span>
          <span className="text-[0.875rem] text-ink-soft">
            {formatAgo(item.at, new Date())}
            {!item.read && <span className="sr-only">, new</span>}
          </span>
        </span>
      </Link>
      <button
        data-testid="news-clear"
        type="button"
        aria-label={`Clear: ${title}`}
        onClick={onClear}
        className="icon-btn state text-ink-soft"
      >
        <Icon name="close" size={20} />
      </button>
    </li>
  );
}

/** What happened, the newest first. Each can be cleared alone, or all at once. */
export function NewsPanel({ items, role, isOpen, onFollow, onClear }: Props) {
  const panel = useRef<HTMLElement>(null);
  /** The button that had the focus is gone afterwards, so the list takes it. */
  const clear = (gone: Item[], older: boolean) => {
    panel.current?.focus();
    onClear(
      gone.map(({ id }) => id),
      older,
    );
  };
  return (
    <section
      data-testid="news-panel"
      ref={panel}
      id="news"
      aria-label="News"
      tabIndex={-1}
      hidden={!isOpen}
      className="news-panel"
    >
      <div className="news-head">
        <h2 className="text-heading">News</h2>
        {items.length > 0 && (
          <button
            data-testid="news-clear-all"
            type="button"
            onClick={() => clear(items, true)}
            className="news-clear state"
          >
            Clear all
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="px-3 pb-3 text-ink-soft">Nothing new. We tell you here when something happens.</p>
      ) : (
        <ul data-testid="news-list">
          {items.map((item) => (
            <Row
              key={item.id}
              item={item}
              role={role}
              onFollow={onFollow}
              onClear={() => clear([item], false)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
