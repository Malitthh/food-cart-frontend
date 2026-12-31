import type { ReactNode } from 'react';
import type { OwnProduct } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { Photo } from '@/ui/photo';
import { ProductTag } from '@/ui/tag';

type Props = {
  products: OwnProduct[];
  caption: string;
  withFarm?: boolean;
  actions: (product: OwnProduct) => ReactNode;
};

const isLow = ({ stock, lowStockAt }: OwnProduct) => stock <= lowStockAt;

/** A table on a wide screen; on a phone every row becomes a small block, so nothing scrolls sideways. */
export function ProductTable({ products, caption, withFarm, actions }: Props) {
  return (
    <table className="stack-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {withFarm && <th scope="col">Farm</th>}
          <th scope="col">State</th>
          <th scope="col" className="num">
            Price
          </th>
          <th scope="col" className="num">
            Farm gets
          </th>
          <th scope="col" className="num">
            All warehouses
          </th>
          <th scope="col" className="num">
            Sold
          </th>
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id}>
            <th scope="row">
              <span className="flex items-center gap-3">
                <Photo
                  image={product.image}
                  category={product.category}
                  sizes="44px"
                  className="size-11 rounded-sm"
                />
                <span className="wrap-anywhere">
                  {product.name}
                  <span className="block text-[0.875rem] font-normal text-ink-soft">{product.unit}</span>
                </span>
              </span>
              {product.rejectionReason && (
                <span className="mt-2 block max-w-sm text-[0.9375rem] font-normal text-error">
                  Rejected: {product.rejectionReason}
                </span>
              )}
            </th>
            {withFarm && (
              <td data-label="Farm" className="min-w-32 wrap-anywhere">
                {product.farm.name}
              </td>
            )}
            <td data-label="State">
              <ProductTag status={product.status} />
            </td>
            <td data-label="Price" className="num">
              {formatMoney(product.priceCents)}
              {product.bulk && (
                <span className="block text-[0.875rem] text-ink-soft">
                  {formatMoney(product.bulk.priceCents)} from {product.bulk.from}
                </span>
              )}
            </td>
            <td data-label="Farm gets" className="num">
              {formatMoney(product.farmCents)}
            </td>
            <td data-label="All warehouses" className={cx('num', isLow(product) && 'font-bold text-error')}>
              {product.stock}
              {isLow(product) && <span className="font-semibold">, low</span>}
            </td>
            <td data-label="Sold" className="num">
              {product.sold}
            </td>
            <td>
              <div className="row-actions">{actions(product)}</div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
