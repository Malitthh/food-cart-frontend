import Link from 'next/link';
import type { Product } from '@/api/schemas';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { Heart } from '@/features/favourites/heart';
import { Rating } from '@/features/reviews/rating';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { unitPrice } from '@/lib/units';
import { SharedPhoto } from '@/ui/shared-photo';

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
  const { id, name, unit, priceCents, stock, image, rating } = product;
  return (
    <article data-product className="group @container relative flex h-full flex-col">
      <div className="overflow-hidden rounded-lg bg-tile">
        <SharedPhoto
          id={id}
          image={image}
          eager={eager}
          sizes="(min-width: 1280px) 16vw, (min-width: 768px) 23vw, (min-width: 640px) 31vw, 46vw"
          className={cx('w-full', stock === 0 && 'opacity-45 grayscale')}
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
      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[0.875rem]">
        <Rating rating={rating} />
        <StockNote stock={stock} />
      </div>
      <div className="mt-auto grid grid-cols-1 items-center gap-1.5 pt-2 @min-[12rem]:flex @min-[12rem]:min-h-13 @min-[12rem]:justify-between">
        <p className="text-lg font-bold tabular-nums">{formatMoney(priceCents)}</p>
        {canBuy && <AddToBasket product={product} className="z-10" />}
      </div>
      {canBuy && <Heart product={product} className="absolute top-0.5 right-0.5 z-10" />}
    </article>
  );
}
