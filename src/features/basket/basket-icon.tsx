'use client';

import { useLayoutEffect, useRef } from 'react';
import { formatMoney } from '@/lib/money';
import { Icon } from '@/ui/icon';
import { play } from '@/ui/motion';
import { useBasketState } from './provider';

const MOST_SHOWN = 99;

/** What the basket says, for the header and for the bar of a phone. The sum comes a moment after the number. */
export function useBasketWords() {
  const { count, checked } = useBasketState();
  const sum = count > 0 && checked ? formatMoney(checked.quote.goodsCents) : null;
  const spoken = `Basket, ${count} ${count === 1 ? 'item' : 'items'}${sum ? `, ${sum}` : ''}`;
  return { count, sum, spoken };
}

/** The basket with the number of things in it. The number grows for a moment when it changes, and that is all. */
export function BasketIcon({ count }: { count: number }) {
  const badge = useRef<HTMLSpanElement>(null);
  const before = useRef(count);

  useLayoutEffect(() => {
    if (before.current === count) return;
    before.current = count;
    play(badge.current, [{}, { transform: 'scale(1.3)' }, {}], 'small');
  }, [count]);

  return (
    <span className="relative">
      <Icon name="basket" size={24} />
      {count > 0 && (
        <span data-testid="basket-count" ref={badge} className="basket-count">
          {count > MOST_SHOWN ? `${MOST_SHOWN}+` : count}
        </span>
      )}
    </span>
  );
}
