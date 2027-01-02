import type { Product } from '@/api/schemas';
import type { Buyer } from '@/features/layout/menu';
import { ProductTile } from './product-tile';

const FIRST_SCREEN = 6;
const GRID =
  'product-grid grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:gap-x-5 xl:grid-cols-6';

type Props = { products: Product[]; buyer: Buyer; place?: string; isFirst?: boolean; areTwins?: boolean };

/**
 * `isFirst` is for the list at the top of a page: its first photos load at once.
 * `place` is the store of the visitor. `areTwins` is for products that a list below shows again.
 */
export function ProductGrid({ products, buyer, place, isFirst, areTwins }: Props) {
  return (
    <ul data-testid="product-list" className={GRID}>
      {products.map((product, index) => (
        <li data-testid="product-item" data-id={product.id} key={product.id}>
          <ProductTile
            product={product}
            buyer={buyer}
            place={place}
            isTwin={areTwins}
            eager={isFirst && index < FIRST_SCREEN}
          />
        </li>
      ))}
    </ul>
  );
}

/** Stands in for the products while they load. It has the same size, so nothing jumps, and it stands still. */
export function GridPlaceholder({ count }: { count: number }) {
  return (
    <div role="status">
      <span className="sr-only">Loading the products</span>
      <div className={GRID}>
        {Array.from({ length: count }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: empty places have nothing else to tell them apart
          <div key={index}>
            <div className="skeleton aspect-square rounded-lg" />
            <div className="skeleton mt-3 h-5 w-3/4" />
            <div className="skeleton mt-2 mb-9 h-5 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
