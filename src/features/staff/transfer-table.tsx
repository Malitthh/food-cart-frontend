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

const SHOWN = 2;

/** When fewer arrived than were sent, the line says both numbers. A long load is folded after the first lines. */
function Goods({ items }: { items: Transfer['items'] }) {
  const lines = items.map(({ productId, name, unit, quantity, received }) => (
    <li data-testid="transfer-product" data-id={productId} key={productId}>
      <strong>{received ?? quantity}</strong>
      {received !== null && received < quantity && ` of ${quantity}`} × {name},{' '}
      {unit.replaceAll(' ', '\u00a0')}
    </li>
  ));
  // One more line takes no more room than the words "and 1 more".
  const cut = items.length > SHOWN + 1 ? SHOWN : items.length;
  return (
    <div className="text-[0.9375rem] tabular-nums">
      <ul>{lines.slice(0, cut)}</ul>
      {cut < items.length && (
        <details data-testid="transfer-more">
          <summary data-testid="transfer-more-toggle" className="font-semibold text-primary">
            and {items.length - cut} more
          </summary>
          <ul>{lines.slice(cut)}</ul>
        </details>
      )}
    </div>
  );
}

/** Goods on the move, from a farm or from another store. */
export function TransferTable({ transfers, caption, now, actions }: Props) {
  return (
    <table id="transfer-table" data-testid="transfer-table" className="stack-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Transfer</th>
          <th scope="col">Way</th>
          <th scope="col">Goods</th>
          <th scope="col" className="at-end">
            State
          </th>
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {transfers.map((transfer) => (
          <tr
            data-testid="transfer-row"
            data-id={transfer.id}
            data-status={transfer.status}
            className="transfer-row"
            key={transfer.id}
          >
            <th scope="row" className="whitespace-nowrap tabular-nums">
              {transfer.number}
              <span className="under">{dayName(transfer.day, now)}</span>
              {transfer.order && <span className="under">for order {transfer.order.number}</span>}
            </th>
            <td className="whole-line">
              {transfer.from.name}
              <span className="under">
                to {transfer.to.name}, {transfer.km}&nbsp;km
              </span>
            </td>
            <td className="whole-line">
              <Goods items={transfer.items} />
            </td>
            <td className="at-end">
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
