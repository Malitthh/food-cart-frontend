'use client';

import { useEffect, useRef } from 'react';
import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Button } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { flyToBasket } from './flight';
import { Stepper } from './stepper';
import { basket, countOf, useBasket } from './store';

type Props = {
  product: Pick<Product, 'id' | 'name' | 'priceCents' | 'stock'>;
  large?: boolean;
  className?: string;
};

/** An add button that turns into a stepper once the product is in the basket. */
export function AddToBasket({ product, large, className }: Props) {
  const { lines } = useBasket();
  const ref = useRef<HTMLDivElement>(null);
  const isOurs = useRef(false);
  const quantity = lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const isIn = quantity > 0;

  // biome-ignore lint/correctness/useExhaustiveDependencies: only the change of button matters
  useEffect(() => {
    // The pressed button is gone now. Without this the keyboard would start again at the top of the page.
    if (isOurs.current) ref.current?.querySelector<HTMLElement>('[data-next-focus]')?.focus();
    isOurs.current = false;
  }, [isIn]);

  const setQuantity = (next: number) => {
    isOurs.current = next === 0 || !isIn;
    if (!isIn && ref.current) flyToBasket(ref.current, countOf(lines));
    basket.set(product.id, next, product.priceCents);
  };

  if (product.stock === 0) return null;
  return (
    <div ref={ref} className={cx(large && 'w-fit', className)}>
      {isIn ? (
        <Stepper name={product.name} quantity={quantity} max={product.stock} onChange={setQuantity} />
      ) : large ? (
        <Button icon="add" data-next-focus onClick={() => setQuantity(1)}>
          Add to basket
        </Button>
      ) : (
        <button
          type="button"
          data-next-focus
          aria-label={`Add ${product.name} to basket`}
          onClick={() => setQuantity(1)}
          className="btn btn-filled state w-full px-2.5 @min-[12rem]:w-11"
        >
          <Icon name="add" size={24} />
          <span className="@min-[12rem]:hidden">Add</span>
        </button>
      )}
    </div>
  );
}
