import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon, type IconName } from './icon';

type Props = {
  icon: IconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
};

/** What a page or a list says when there is nothing in it: what is missing, why, and a way on. */
export function Empty({ icon, title, children, action, as: Heading = 'h2', className }: Props) {
  return (
    <div
      data-testid="empty-state"
      className={cx(
        'empty-state mx-auto grid max-w-md justify-items-center gap-3 px-4 py-14 text-center',
        className,
      )}
    >
      <span className="mb-1 text-ink-soft">
        <Icon name={icon} size={40} />
      </span>
      <Heading
        id={Heading === 'h1' ? 'page-title' : undefined}
        data-testid={Heading === 'h1' ? 'page-title' : 'empty-title'}
        className="text-heading"
      >
        {title}
      </Heading>
      {children && <div className="text-ink-soft">{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
