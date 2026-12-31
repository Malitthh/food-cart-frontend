import Link from 'next/link';
import type { Product } from '@/api/schemas';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { unitPrice } from '@/lib/units';
import { Photo } from '@/ui/photo';

/** From this many on, the number on the shelf helps nobody. */
const FEW_LEFT = 10;

export function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <span className="font-semibold text-error">Sold out</span>;
  if (stock <= FEW_LEFT)
    return <span className="font-semibold text-on-turmeric-soft">Only {stock} left</span>;
  return null;
}

type Props = { product: Product; canBuy: boolean; eager?: boolean };

/** Photo, name, then the price right beside the add button: the two things a shopper compares and presses. */
export function ProductTile({ product, canBuy, eager }: Props) {
  const { id, name, unit, priceCents, stock, image } = product;
  return (
    <article className="group relative flex h-full flex-col">
      <div className="overflow-hidden rounded-lg bg-tile">
        <Photo
          image={image}
          eager={eager}
          sizes="(min-width: 1024px) 14vw, (min-width: 640px) 30vw, 45vw"
          className={cx(
            'w-full transition-transform duration-300 ease-out group-hover:scale-105',
            stock === 0 && 'opacity-45 grayscale',
          )}
        />
      </div>
      <h3 className="mt-3 font-text text-base leading-snug font-semibold">
        <Link href={`/products/${id}`} className="cover-link">
          {name}
        </Link>
      </h3>
      <p className="text-[0.875rem] text-ink-soft tabular-nums">
        {[unit, unitPrice(unit, priceCents)].filter(Boolean).join(', ')}
      </p>
      <p className="text-[0.875rem]">
        <StockNote stock={stock} />
      </p>
      <div className="mt-auto flex min-h-13 items-center justify-between gap-2 pt-2">
        <p className="text-lg font-bold tabular-nums">{formatMoney(priceCents)}</p>
        {canBuy && <AddToBasket product={product} className="z-10" />}
      </div>
    </article>
  );
}
