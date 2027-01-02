import type { ReactNode } from 'react';
import type { Shelf } from '@/api/schemas';
import { formatDay } from '@/lib/dates';
import { Tag } from '@/ui/tag';
import { ProductName } from './product-name';

type Props = {
  shelves: Shelf[];
  caption: string;
  withWarehouse?: boolean;
  actions?: (shelf: Shelf) => ReactNode;
  /** How the reader calls it that the store asked the farm for more. */
  askedName?: string;
};

function toneOf({ quantity, lowStockAt }: Shelf) {
  if (quantity === 0) return 'num font-bold text-error';
  return quantity <= lowStockAt ? 'num font-bold text-on-honey-soft' : 'num';
}

/** Products on the shelves of the stores, the emptiest first. */
export function ShelfTable({
  shelves,
  caption,
  withWarehouse,
  actions,
  askedName = 'The store asks for more',
}: Props) {
  return (
    <table id="stock-table" data-testid="stock-table" className="stack-table [--facts:2]">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {withWarehouse && <th scope="col">Store</th>}
          <th scope="col" className="num">
            On the shelf
          </th>
          <th scope="col" className="num">
            Coming
          </th>
          {actions && (
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {shelves.map((shelf) => {
          const { product, warehouse, quantity, lowStockAt, askedAt, coming } = shelf;
          return (
            <tr
              data-testid="stock-row"
              data-id={product.id}
              data-store={warehouse.id}
              className="stock-row"
              key={`${warehouse.id} ${product.id}`}
            >
              <th scope="row">
                <ProductName product={product} />
                {askedAt && (
                  <span className="mt-2 block">
                    <Tag tone="waiting" status="asked">{`${askedName}, ${formatDay(askedAt)}`}</Tag>
                  </span>
                )}
              </th>
              {withWarehouse && <td className="whole-line">{warehouse.name}</td>}
              <td data-label="On the shelf" className={toneOf(shelf)}>
                {quantity === 0 ? 'Empty' : quantity}
                <span className="under">low from {lowStockAt}</span>
              </td>
              <td data-label="Coming" className={coming === 0 ? 'num text-ink-soft' : 'num'}>
                {coming === 0 ? 'Nothing' : coming}
              </td>
              {actions && (
                <td>
                  <div className="row-actions">{actions(shelf)}</div>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
