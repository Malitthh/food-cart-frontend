'use client';

import { cx } from '@/lib/cx';
import { BasketIcon, useBasketWords } from './basket-icon';
import { useBasketState } from './provider';

/** For wide screens. On a phone the bar at the bottom has the basket, except in Easy view, which has no bar. */
export function BasketButton({ always }: { always?: boolean }) {
  const { setOpen } = useBasketState();
  const { count, sum, spoken } = useBasketWords();
  return (
    <button
      data-testid="basket-button"
      id="basket-button"
      type="button"
      onClick={() => setOpen(true)}
      aria-label={spoken}
      className={cx('head-link state -mr-2.5 gap-4', !always && 'max-md:hidden')}
    >
      <BasketIcon count={count} />
      {/* As wide as most sums, so the header stands still when the first product comes in. */}
      <span className="min-w-16 text-left tabular-nums">{count === 0 ? 'Basket' : (sum ?? '…')}</span>
    </button>
  );
}
