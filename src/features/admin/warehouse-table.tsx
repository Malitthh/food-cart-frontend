import Link from 'next/link';
import type { ReactNode } from 'react';
import type { WatchedWarehouse } from '@/api/schemas';
import { Tag } from '@/ui/tag';

type Props = { warehouses: WatchedWarehouse[]; actions?: (warehouse: WatchedWarehouse) => ReactNode };

/** Nothing missing is no news, so a zero stays quiet. */
const alarm = (count: number, tone: string) => (count > 0 ? `num font-bold ${tone}` : 'num text-ink-soft');

/** One line for each store. Street and phone are in the window behind "Edit". */
export function WarehouseTable({ warehouses, actions }: Props) {
  return (
    <table id="store-table" data-testid="store-table" className="stack-table [--facts:4]">
      <caption className="sr-only">Stores</caption>
      <thead>
        <tr>
          <th scope="col">Store</th>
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
          <th scope="col" className="at-end">
            State
          </th>
          {actions && (
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {warehouses.map((warehouse) => (
          <tr data-testid="store-row" data-id={warehouse.id} className="store-row" key={warehouse.id}>
            <th scope="row">
              <Link
                data-testid="store-link"
                href={`/store/stock?warehouseId=${warehouse.id}`}
                className="text-primary hover:underline"
              >
                {warehouse.name}
              </Link>
              <span className="under">
                {warehouse.town} {warehouse.postalCode}
              </span>
            </th>
            <td data-label="Units" className="num">
              {warehouse.units.toLocaleString('en-AU')}
            </td>
            <td data-label="Low" className={alarm(warehouse.low, 'text-on-honey-soft')}>
              {warehouse.low}
            </td>
            <td data-label="Empty" className={alarm(warehouse.empty, 'text-error')}>
              {warehouse.empty}
            </td>
            <td data-label="Orders" className="num">
              {warehouse.orders}
            </td>
            <td className="at-end">
              <Tag tone={warehouse.active ? 'good' : 'quiet'} status={warehouse.active ? 'open' : 'closed'}>
                {warehouse.active ? 'Open' : 'Closed'}
              </Tag>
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
