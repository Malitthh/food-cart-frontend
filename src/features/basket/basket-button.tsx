'use client';

import { formatMoney } from '@/lib/money';
import { BasketCount, spokenCount } from './basket-count';
import { useBasketState } from './provider';

/** For wide screens. On a phone the bar at the bottom has the basket. */
export function BasketButton() {
  const { count, checked, setOpen } = useBasketState();
  const sum = checked ? formatMoney(checked.quote.goodsCents) : '…';
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={spokenCount(count)}
      className="btn on-beetroot state min-h-12 min-w-36 gap-3.5 bg-brand px-4.5 text-on-brand max-md:hidden"
    >
      <BasketCount count={count} cartWidth={34} />
      <span className="tabular-nums">{count === 0 ? 'Basket' : sum}</span>
    </button>
  );
}
