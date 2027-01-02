import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icon';

type Props = { kind?: 'bad' | 'info' | 'good'; children: ReactNode; className?: string };

const LOOK = {
  bad: { box: 'bg-error-soft text-on-error-soft', icon: 'warning' },
  info: { box: 'bg-honey-soft text-on-honey-soft', icon: 'info' },
  good: { box: 'bg-leaf-soft text-on-leaf-soft', icon: 'check' },
} as const;

/** A message that stays. Bad news interrupts a screen reader; the rest waits its turn. */
export function Notice({ kind = 'bad', children, className }: Props) {
  const { box, icon } = LOOK[kind];
  return (
    <div
      data-testid="notice"
      data-kind={kind}
      role={kind === 'bad' ? 'alert' : 'status'}
      className={cx('notice flex items-start gap-2.5 rounded-md px-4 py-3 font-medium', box, className)}
    >
      <Icon name={icon} />
      <div>{children}</div>
    </div>
  );
}
