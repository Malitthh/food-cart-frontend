import type { ReactNode } from 'react';
import type { OwnProduct, ProductStatus } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { ADMIN_PRODUCT_NAMES, PRODUCT_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { photoToApprove } from '@/lib/products';
import { ProductTag } from '@/ui/tag';
import { ProductName } from './product-name';

type Column = 'farm' | 'price' | 'yours' | 'stock' | 'sold' | 'reason' | 'state' | 'admin-state';
export type Columns = Column[];

type Props = {
  products: OwnProduct[];
  caption: string;
  columns: Columns;
  /** The name as a link or a button that covers the row. */
  nameOf?: (product: OwnProduct) => ReactNode;
  actions?: (product: OwnProduct) => ReactNode;
};

/** A product that waits was never sold and lies in no store, so its 0 is no alarm. */
const isLow = ({ stock, lowStockAt, status }: OwnProduct) => status === 'approved' && stock <= lowStockAt;
const isInShop = ({ status }: OwnProduct) => status === 'approved';

const stateOf = (product: OwnProduct, names: Record<ProductStatus, string>) => (
  <>
    <ProductTag status={product.status} names={names} />
    {(product.status === 'rejected' || product.status === 'declined') && product.rejectionReason && (
      <span className="under max-w-52">{product.rejectionReason}</span>
    )}
    {product.status === 'approved' && photoToApprove(product) && (
      <span className="under">New photo waits</span>
    )}
  </>
);

type Cell = { head: string; className: string; label?: string; cell: (product: OwnProduct) => ReactNode };

const COLUMNS: Record<Column, Cell> = {
  farm: { head: 'Farm', className: 'whole-line', cell: ({ farm }) => farm.name },
  price: {
    head: 'Price',
    className: 'num at-end',
    cell: ({ priceCents, farmCents }) => (
      <>
        {formatMoney(priceCents)}
        <span className="under">farm gets {formatMoney(farmCents)}</span>
      </>
    ),
  },
  yours: {
    head: 'You get',
    className: 'num at-end',
    cell: ({ priceCents, farmCents }) => (
      <>
        {formatMoney(farmCents)}
        <span className="under">in the shop {formatMoney(priceCents)}</span>
      </>
    ),
  },
  stock: {
    head: 'In stock',
    label: 'In stock',
    className: 'num',
    cell: (product) =>
      isInShop(product) ? (
        <span className={cx(isLow(product) && 'font-bold text-error')}>
          {product.stock}
          {isLow(product) && ', low'}
        </span>
      ) : (
        <span className="text-ink-soft">Not yet</span>
      ),
  },
  sold: {
    head: 'Sold',
    label: 'Sold',
    className: 'num',
    cell: (product) => (
      <span className={cx(!isInShop(product) && 'text-ink-soft')}>
        {isInShop(product) ? product.sold : 'Not yet'}
      </span>
    ),
  },
  reason: {
    head: 'Reason',
    className: 'whole-line max-w-64',
    cell: ({ rejectionReason }) => rejectionReason,
  },
  state: { head: 'State', className: 'whole-line', cell: (product) => stateOf(product, PRODUCT_NAMES) },
  'admin-state': {
    head: 'State',
    className: 'whole-line',
    cell: (product) => stateOf(product, ADMIN_PRODUCT_NAMES),
  },
};

/** Each list picks its columns: a tab that says "Waiting" needs no column for the state. */
export function ProductTable({ products, caption, columns, nameOf, actions }: Props) {
  const shown = columns.map((name) => ({ name, ...COLUMNS[name] }));
  return (
    <table id="product-table" data-testid="product-table" className="stack-table [--facts:2]">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {shown.map(({ name, head, className }) => (
            <th key={name} scope="col" className={className}>
              {head}
            </th>
          ))}
          {actions && (
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr
            data-testid="product-row"
            data-id={product.id}
            data-status={product.status}
            className="product-row"
            key={product.id}
          >
            <th scope="row">
              <ProductName product={product}>{nameOf?.(product)}</ProductName>
            </th>
            {shown.map(({ name, label, className, cell }) => (
              <td key={name} data-label={label} className={className}>
                {cell(product)}
              </td>
            ))}
            {actions && (
              <td>
                <div className="row-actions">{actions(product)}</div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
