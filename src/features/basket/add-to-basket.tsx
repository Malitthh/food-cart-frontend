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

  const isSoldOut = product.stock === 0;
  // It stays in its place and can get the focus, so everybody finds out why nothing happens.
  const forAdding = {
    'data-next-focus': true,
    'aria-disabled': isSoldOut || undefined,
    onClick: isSoldOut ? undefined : () => setQuantity(1),
  };

  if (product.here === 0 && !isSoldOut && !isIn && !large) {
    return (
      <ButtonLink
        data-testid="see-options"
        href={`/products/${product.id}`}
        look="soft"
        small
        className={className}
      >
        See your options
      </ButtonLink>
    );
  }
  return (
    <div ref={ref} className={cx(large && 'w-fit', className)}>
      {isIn && !isSoldOut ? (
        <Stepper
          name={product.name}
          quantity={quantity}
          max={mostOf(product.stock, limit)}
          onChange={setQuantity}
        />
      ) : large ? (
        <Button
          data-testid="add-to-basket"
          icon="add"
          aria-label={isSoldOut ? 'Add to basket, sold out' : undefined}
          {...forAdding}
        >
          Add to basket
        </Button>
      ) : (
        <button
          data-testid="add-to-basket"
          type="button"
          aria-label={`Add ${product.name}${isSoldOut ? ', sold out' : ' to basket'}`}
          {...forAdding}
          className="btn btn-filled state w-full px-2.5 @min-[12rem]:w-11"
        >
          <Icon name="add" size={24} />
          <span className="@min-[12rem]:hidden">Add</span>
        </button>
      )}
    </div>
  );
}
