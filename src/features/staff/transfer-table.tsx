import type { ReactNode } from 'react';
import type { Transfer } from '@/api/schemas';
import { dayName } from '@/lib/delivery';
import { TransferTag } from '@/ui/tag';

type Props = {
  transfers: Transfer[];
  caption: string;
  now: Date;
  actions: (transfer: Transfer) => ReactNode;
};

const MANY = 5;

/** When fewer arrived than were sent, the line says both numbers. A long load is folded after the first lines. */
function Goods({ items }: { items: Transfer['items'] }) {
  const isLong = items.length > MANY;
  const lines = items.map(({ productId, name, unit, quantity, received }) => (
    <li key={productId}>
      <strong>{received ?? quantity}</strong>
      {received !== null && received < quantity && ` of ${quantity}`} × {name}, {unit}
    </li>
  ));
  const cut = isLong ? MANY - 1 : MANY;
  return (
    <div className="text-[0.9375rem] tabular-nums">
      <ul>{lines.slice(0, cut)}</ul>
      {isLong && (
        <details>
          <summary className="font-semibold text-primary">and {items.length - cut} more</summary>
          <ul>{lines.slice(cut)}</ul>
        </details>
      )}
    </div>
  );
}

/** Goods on the move, from a farm or from another warehouse. */
export function TransferTable({ transfers, caption, now, actions }: Props) {
  return (
    <table className="stack-table align-rows">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Transfer</th>
          <th scope="col">From</th>
          <th scope="col">To</th>
          <th scope="col">Day</th>
          <th scope="col">Goods</th>
          <th scope="col">State</th>
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {transfers.map((transfer) => (
          <tr key={transfer.id}>
            <th scope="row" className="tabular-nums">
              {transfer.number}
              {transfer.order && (
                <span className="block whitespace-nowrap text-[0.875rem] font-normal text-ink-soft">
                  for order {transfer.order.number}
                </span>
              )}
            </th>
            <td data-label="From">{transfer.from.name}</td>
            <td data-label="To">
              {transfer.to.name}, {transfer.km} km
            </td>
            <td data-label="Day">{dayName(transfer.day, now)}</td>
            <td data-label="Goods">
              <Goods items={transfer.items} />
            </td>
            <td data-label="State">
              <TransferTag status={transfer.status} />
            </td>
            <td>
              <div className="row-actions">{actions(transfer)}</div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
