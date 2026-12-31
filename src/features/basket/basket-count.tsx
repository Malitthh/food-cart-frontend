'use client';

import { useLayoutEffect, useRef } from 'react';
import { Cart } from '@/ui/cart';
import { play } from '@/ui/motion';

export const spokenCount = (count: number) => `Basket, ${count} ${count === 1 ? 'item' : 'items'}`;

/** The cart with the number of things in it. The number grows for a moment when it changes, and that is all. */
export function BasketCount({ count, cartWidth }: { count: number; cartWidth: number }) {
  const badge = useRef<HTMLSpanElement>(null);
  const before = useRef(count);

  useLayoutEffect(() => {
    if (before.current === count) return;
    before.current = count;
    play(badge.current, [{}, { transform: 'scale(1.25)' }, {}], 'tap');
  }, [count]);

  return (
    <span className="relative">
      <Cart width={cartWidth} />
      {count > 0 && (
        <span ref={badge} className="basket-count">
          {count}
        </span>
      )}
    </span>
  );
}
