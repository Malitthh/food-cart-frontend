'use client';

import { useRef } from 'react';
import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Icon } from '@/ui/icon';
import { play } from '@/ui/motion';
import { useFavourites } from './provider';

type Props = { product: Pick<Product, 'id' | 'name'>; className?: string };

/** One name and a pressed state, so a screen reader says "Mango a favourite, pressed". */
export function Heart({ product, className }: Props) {
  const { has, toggle } = useFavourites();
  const ref = useRef<HTMLSpanElement>(null);
  const isIn = has(product.id);

  const press = () => {
    if (!isIn) play(ref.current, [{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], 'move');
    toggle(product.id, product.name);
  };

  return (
    <button
      data-testid="favourite-button"
      type="button"
      aria-pressed={isIn}
      aria-label={`${product.name} is a favourite`}
      onClick={press}
      className={cx('heart', isIn && 'text-heart', className)}
    >
      <span ref={ref}>
        <Icon name={isIn ? 'heart-full' : 'heart'} size={22} />
      </span>
    </button>
  );
}
