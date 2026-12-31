'use client';

import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Button } from '@/ui/button';
import { Icon } from '@/ui/icon';
import { Stepper } from './stepper';
import { basket, useBasket } from './store';

type Props = {
  product: Pick<Product, 'id' | 'name' | 'priceCents' | 'stock'>;
  large?: boolean;
  className?: string;
};

/** An add button that turns into a stepper once the product is in the basket. */
export function AddToBasket({ product, large, className }: Props) {
  const { lines } = useBasket();
  const quantity = lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const setQuantity = (next: number) => basket.set(product.id, next, product.priceCents);

  if (product.stock === 0) return null;
  if (quantity > 0) {
    return (
      <Stepper
        name={product.name}
        quantity={quantity}
        max={product.stock}
        onChange={setQuantity}
        className={className}
      />
    );
  }
  if (large) {
    return (
      <Button icon="add" className={className} onClick={() => setQuantity(1)}>
        Add to basket
      </Button>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Add ${product.name} to basket`}
      onClick={() => setQuantity(1)}
      className={cx(
        'state grid size-11 place-items-center rounded-md bg-primary text-on-primary shadow-raised',
        className,
      )}
    >
      <Icon name="add" size={26} />
    </button>
  );
}
