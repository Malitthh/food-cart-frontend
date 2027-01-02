'use client';

import { useTransition } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { setEasy } from './actions';

type Props = { withWords?: boolean; className?: string };

/** In the header, where people look for it. With little room the words are the tooltip. */
export function EasyLink({ withWords = false, className }: Props) {
  const [isBusy, start] = useTransition();
  return (
    <button
      data-testid="easy-view-button"
      type="button"
      disabled={isBusy}
      onClick={() => start(() => setEasy(true))}
      className={cx(withWords ? 'head-link state' : 'theme-button state', className)}
    >
      <span className={withWords ? 'contents' : 'grid'}>
        <Icon name="larger" size={withWords ? 20 : 24} />
        <span className={withWords ? undefined : 'tooltip'}>
          Easy view<span className="sr-only">, with large letters</span>
        </span>
      </span>
    </button>
  );
}
