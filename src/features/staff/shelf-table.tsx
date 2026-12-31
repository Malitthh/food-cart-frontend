import type { ReactNode } from 'react';
import type { Shelf } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Photo } from '@/ui/photo';

type Props = {
  shelves: Shelf[];
  caption: string;
  withWarehouse?: boolean;
  actions?: (shelf: Shelf) => ReactNode;
};

/** Products on the shelves of the warehouses, the emptiest first. */
export function ShelfTable({ shelves, caption, withWarehouse, actions }: Props) {
  return (
    <table className="stack-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          {withWarehouse && <th scope="col">Warehouse</th>}
          <th scope="col" className="num">
            On the shelf
          </th>
          <th scope="col" className="num">
            Low from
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
              </th>
              {withWarehouse && <td data-label="Warehouse">{warehouse.name}</td>}
              <td
                data-label="On the shelf"
                className={cx('num', quantity <= lowStockAt && 'font-bold text-error')}
              >
                {quantity === 0 ? 'Empty' : quantity}
              </td>
              <td data-label="Low from" className="num">
                {lowStockAt}
              </td>
              <td data-label="Coming" className="num">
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
