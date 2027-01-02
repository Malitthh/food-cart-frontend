import Link from 'next/link';
import type { Overview, Trouble } from '@/api/platform-schemas';
import { formatWait } from '@/lib/dates';
import { timeName } from '@/lib/delivery';
import { Empty } from '@/ui/empty';
import { Tag } from '@/ui/tag';

const WORDS: Record<Trouble, string> = {
  'not-accepted': 'No answer yet',
  'no-driver': 'No driver yet',
};

/** Orders that stand still. An admin calls the store or finds a driver, before the customer has to ask. */
export function Troubles({ troubles, now }: { troubles: Overview['troubles']; now: Date }) {
  if (troubles.length === 0)
    return (
      <Empty icon="check" title="Every order is moving" className="py-8">
        An order shows up here when a store does not answer for 30 minutes, or nobody brings it.
      </Empty>
    );
  return (
    <table id="trouble-table" data-testid="trouble-table" className="stack-table [--facts:2]">
      <caption className="sr-only">Orders that stand still</caption>
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Store</th>
          <th scope="col">Expected</th>
          <th scope="col">Waits for</th>
          <th scope="col" className="at-end">
            Problem
          </th>
        </tr>
      </thead>
      <tbody>
        {troubles.map(({ id, number, store, trouble, createdAt, ...time }) => (
          <tr data-testid="trouble-row" data-id={id} className="trouble-row" key={id}>
            <th scope="row">
              <Link
                data-testid="trouble-link"
                href={`/store/orders/${id}`}
                className="cover-link tabular-nums"
              >
                {number}
              </Link>
            </th>
            <td>{store}</td>
            <td data-label="Expected">{timeName(time, now)}</td>
            <td data-label="Waits for" className="whitespace-nowrap">
              {formatWait(createdAt, now)}
            </td>
            <td className="at-end">
              <Tag tone="bad" status={trouble}>
                {WORDS[trouble]}
              </Tag>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
