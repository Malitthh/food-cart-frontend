import Link from 'next/link';
import type { ReactNode } from 'react';
import type { WatchedWarehouse } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { Tag } from '@/ui/tag';

type Props = { warehouses: WatchedWarehouse[]; actions?: (warehouse: WatchedWarehouse) => ReactNode };

export function WarehouseTable({ warehouses, actions }: Props) {
  return (
    <table className="stack-table">
      <caption className="sr-only">Warehouses</caption>
      <thead>
        <tr>
          <th scope="col">Warehouse</th>
          <th scope="col">Address</th>
          <th scope="col" className="num">
            Units
          </th>
          <th scope="col" className="num">
            Low
          </th>
          <th scope="col" className="num">
            Empty
          </th>
          <th scope="col" className="num">
            Open orders
          </th>
          <th scope="col">State</th>
          {actions && (
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {warehouses.map((warehouse) => (
          <tr key={warehouse.id}>
            <th scope="row">
              <Link
                href={`/office/stock?warehouseId=${warehouse.id}`}
                className="text-primary hover:underline"
              >
                {warehouse.name}
              </Link>
            </th>
            <td data-label="Address">
              {warehouse.line1}, {warehouse.town} {warehouse.postalCode}
              <span className="block text-ink-soft">{warehouse.phone}</span>
            </td>
            <td data-label="Units" className="num">
              {warehouse.units.toLocaleString('en-AU')}
            </td>
            <td data-label="Low" className={cx('num', warehouse.low > 0 && 'font-bold')}>
              {warehouse.low}
            </td>
            <td data-label="Empty" className={cx('num', warehouse.empty > 0 && 'font-bold text-error')}>
              {warehouse.empty}
            </td>
            <td data-label="Open orders" className="num">
              {warehouse.orders}
            </td>
            <td data-label="State">
              <Tag tone={warehouse.active ? 'good' : 'quiet'}>{warehouse.active ? 'Open' : 'Closed'}</Tag>
            </td>
            {actions && (
              <td>
                <div className="row-actions">{actions(warehouse)}</div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
