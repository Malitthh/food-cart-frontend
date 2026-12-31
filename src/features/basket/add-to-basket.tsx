'use client';

import { useEffect, useRef } from 'react';
import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { mostOf } from '@/lib/stock';
import { Button, ButtonLink } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { useBasketState } from './provider';
import { Stepper } from './stepper';
import { basket } from './store';

type Props = {
  product: Pick<Product, 'id' | 'name' | 'priceCents' | 'stock' | 'here'>;
  large?: boolean;
  className?: string;
};

/** An add button that turns into a stepper once the product is in the basket. */
export function AddToBasket({ product, large, className }: Props) {
  const { lines, limit, say } = useBasketState();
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
    basket.set(product.id, next, product.priceCents);
    say(next === 0 ? `${product.name} is out of the basket` : `${next} × ${product.name} in the basket`);
  };

  if (product.stock === 0) {
    // On a card this keeps the place of the button, so the price stays in line with the other cards.
    return large ? null : <p className={cx('sold-out', className)}>Sold out</p>;
  }
  if (product.here === 0 && !isIn && !large) {
    return (
      <ButtonLink href={`/products/${product.id}`} look="soft" small className={className}>
        See your options
      </ButtonLink>
    );
  }
  return (
    <div ref={ref} className={cx(large && 'w-fit', className)}>
      {isIn ? (
        <Stepper
          name={product.name}
          quantity={quantity}
          max={mostOf(product.stock, limit)}
          onChange={setQuantity}
        />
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
