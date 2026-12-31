import type { ReactNode } from 'react';
import type { Shelf } from '@/api/schemas';
import { ProductName } from './product-name';

type Props = {
  shelves: Shelf[];
  caption: string;
  withWarehouse?: boolean;
  actions?: (shelf: Shelf) => ReactNode;
};

function toneOf({ quantity, lowStockAt }: Shelf) {
  if (quantity === 0) return 'num font-bold text-error';
  return quantity <= lowStockAt ? 'num font-bold text-on-orange-soft' : 'num';
}

/** Products on the shelves of the warehouses, the emptiest first. */
export function ShelfTable({ shelves, caption, withWarehouse, actions }: Props) {
  return (
    <table className="stack-table [--facts:2]">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {withWarehouse && <th scope="col">Warehouse</th>}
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
          const { product, warehouse, quantity, lowStockAt, coming } = shelf;
          return (
            <tr key={`${warehouse.id} ${product.id}`}>
              <th scope="row">
                <ProductName product={product} />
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
