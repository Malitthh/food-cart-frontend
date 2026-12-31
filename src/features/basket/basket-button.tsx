'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/money';
import { Cart } from '@/ui/cart';
import { CountingNumber } from '@/ui/counting-number';
import { useLandedCount } from './flight';
import { useBasketState } from './provider';

const CART_PX = 34;

export const spokenCount = (count: number) => `Basket, ${count} ${count === 1 ? 'item' : 'items'}`;

/** The sum changes when the food lands in the basket and the back end has the new price, not before. */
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
      className="btn on-beetroot state min-h-12 min-w-36 bg-brand px-4.5 text-on-brand max-md:hidden"
    >
      <Cart width={CART_PX} data-cart />
      <span className="tabular-nums">
        {landed === 0 ? (
          'Basket'
        ) : goodsCents === undefined ? (
          '…'
        ) : (
          <CountingNumber value={goodsCents} format={formatMoney} />
        )}
      </span>
    </button>
  );
}
