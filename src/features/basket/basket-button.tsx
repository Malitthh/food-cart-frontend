'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/money';
import { Icon } from '@/ui/icon';
import { RollingNumber } from '@/ui/rolling-number';
import { useLandedCount } from './flight';
import { useBasketState } from './provider';

export const spokenCount = (count: number) => `Basket, ${count} ${count === 1 ? 'item' : 'items'}`;

/** The sum changes when the product lands in the basket and the back end has the new price, not before. */
function useShownSum(goodsCents: number | undefined, isSettled: boolean) {
  const [shown, setShown] = useState(goodsCents);
  if (isSettled && goodsCents !== undefined && goodsCents !== shown) setShown(goodsCents);
  return shown;
}

/** For wide screens. On a phone the bar at the bottom has the basket. */
export function BasketButton() {
  const { count, checked, setOpen } = useBasketState();
  const landed = useLandedCount(count);
  const goodsCents = useShownSum(checked?.quote.goodsCents, landed === count);
  return (
    <button
      type="button"
      data-basket
      onClick={() => setOpen(true)}
      aria-label={spokenCount(count)}
      className="btn btn-filled state min-h-12 min-w-31 px-5 max-md:hidden"
    >
      <Icon name="basket" size={24} />
      <span className="overflow-hidden tabular-nums">
        {landed === 0 ? (
          'Basket'
        ) : goodsCents === undefined ? (
          '…'
        ) : (
          <RollingNumber value={goodsCents}>{formatMoney(goodsCents)}</RollingNumber>
        )}
      </span>
    </button>
  );
}
