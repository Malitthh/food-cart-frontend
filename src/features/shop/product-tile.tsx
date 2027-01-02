import Link from 'next/link';
import type { Product } from '@/api/schemas';
import { AddToBasket } from '@/features/basket/add-to-basket';
import { Heart } from '@/features/favourites/heart';
import type { Buyer } from '@/features/layout/menu';
import { Rating } from '@/features/reviews/rating';
import { kcalText } from '@/lib/amounts';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { unitPrice } from '@/lib/units';
import { SharedPhoto } from '@/ui/shared-photo';
import { StockNote } from './stock-note';

type Props = { product: Product; buyer: Buyer; place?: string; eager?: boolean; isTwin?: boolean };

/** Photo, name, then the price right beside the add button: the two things a shopper compares and presses. */
export function ProductTile({ product, buyer, place, eager, isTwin }: Props) {
  const { id, name, unit, priceCents, bulk, stock, image, photoId, category, farm, rating, nutrition } =
    product;
  return (
    <article
      data-testid="product-card"
      data-id={id}
      data-product
      className="product-card group @container relative flex h-full flex-col"
    >
      <div className="overflow-hidden rounded-lg bg-tile">
        <SharedPhoto
          id={id}
          image={image}
          photoId={photoId}
          category={category}
          eager={eager}
          isTwin={isTwin}
          sizes="(min-width: 1280px) 16vw, (min-width: 768px) 23vw, (min-width: 640px) 31vw, 46vw"
          className={cx('w-full', stock === 0 && 'opacity-75')}
        />
      </div>
      <h3 className="mt-3 font-text text-base leading-snug font-semibold">
        <Link data-testid="product-link" href={`/products/${id}`} className="cover-link">
          {name}
        </Link>
      </h3>
      <p data-testid="product-unit" className="text-[0.875rem] text-ink-soft tabular-nums">
        {[unit, unitPrice(unit, priceCents)].filter(Boolean).join(', ')}
      </p>
      <p data-testid="product-farm" className="easy-hide truncate text-[0.875rem] text-ink-soft">
        {farm.name}
      </p>
      {nutrition?.kcal != null && (
        <p className="easy-hide text-[0.875rem] text-ink-soft tabular-nums">
          {kcalText(nutrition.kcal)} per {nutrition.per}
        </p>
      )}
      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[0.875rem]">
        {rating.average !== null && (
          <span className="easy-hide">
            <Rating rating={rating} />
          </span>
        )}
        <StockNote product={product} place={place} />
      </div>
      {bulk && buyer === 'restaurant' && (
        <p className="text-[0.875rem] font-medium text-leaf tabular-nums">
          {formatMoney(bulk.priceCents)} from {bulk.from}
        </p>
      )}
      <div className="tile-price">
        <p data-testid="product-price" className="text-lg leading-tight font-bold tabular-nums">
          {formatMoney(priceCents)}
        </p>
        {buyer && <AddToBasket product={product} className="z-10" />}
      </div>
      {buyer && <Heart product={product} className="easy-hide absolute top-0.5 right-0.5 z-10" />}
    </article>
  );
}
