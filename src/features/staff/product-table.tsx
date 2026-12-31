import type { ReactNode } from 'react';
import type { OwnProduct } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { Photo } from '@/ui/photo';
import { ProductTag } from '@/ui/tag';

type Props = {
  products: OwnProduct[];
  caption: string;
  withSupplier?: boolean;
  actions: (product: OwnProduct) => ReactNode;
};

const isLow = ({ stock, lowStockAt }: OwnProduct) => stock <= lowStockAt;

/** A table on a wide screen; on a phone every row becomes a small block, so nothing scrolls sideways. */
export function ProductTable({ products, caption, withSupplier, actions }: Props) {
  return (
    <table className="stack-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {withSupplier && <th scope="col">Supplier</th>}
          <th scope="col">State</th>
          <th scope="col" className="num">
            Price
          </th>
          <th scope="col" className="num">
            Cost
          </th>
          <th scope="col" className="num">
            In stock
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
                <Photo image={product.image} sizes="44px" className="size-11 rounded-sm" />
                <span>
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
            {withSupplier && <td data-label="Supplier">{product.supplier.name}</td>}
            <td data-label="State">
              <ProductTag status={product.status} />
            </td>
            <td data-label="Price" className="num">
              {formatMoney(product.priceCents)}
            </td>
            <td data-label="Cost" className="num">
              {formatMoney(product.costCents)}
            </td>
            <td data-label="In stock" className={cx('num', isLow(product) && 'font-bold text-error')}>
              {product.stock}
              {isLow(product) && <span className="font-semibold">, low</span>}
            </td>
            <td data-label="Sold" className="num">
              {product.sold}
            </td>
            <td>
              <div className="flex flex-wrap gap-2 lg:justify-end">{actions(product)}</div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
