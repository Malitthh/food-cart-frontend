import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import type { Entry } from './menu';

export const barPlace = (isActive: boolean) =>
  cx(
    'flex h-14 w-full flex-col items-center justify-center gap-0.5 text-center text-xs leading-tight font-semibold',
    isActive ? 'text-primary' : 'text-ink-soft',
  );

export function Place({ entry, isActive }: { entry: Entry; isActive: boolean }) {
  return (
    <Link
      data-testid="bottom-bar-link"
      data-id={entry.href}
      href={entry.href}
      aria-current={isActive ? 'page' : undefined}
      className={barPlace(isActive)}
    >
      <Icon name={entry.icon} size={24} />
      {entry.label}
    </Link>
  );
}

type Props = { label: string; className: string; children: ReactNode[] };

/** The menu of a small screen, where a thumb reaches it. It takes its own space at the end of the page. */
export function Bar({ label, className, children }: Props) {
  return (
    <nav data-testid="bottom-bar" aria-label={label} className={cx('bottom-bar', className)}>
      <ul className="mx-auto flex max-w-xl">
        {children.map((child, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the places of a bar never move
          <li data-testid="bottom-bar-item" key={index} className="min-w-0 flex-1">
            {child}
          </li>
        ))}
      </ul>
    </nav>
  );
}
