import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, orNotFound } from '@/api/server';
import { Bill } from '@/features/orders/bill';
import { AcceptOrder, StaffCancel } from '@/features/staff/order-buttons';
import { formatMoment } from '@/lib/dates';
import { ORDER_NAMES, ROLE_NAMES } from '@/lib/labels';
import { withPlate } from '@/lib/rides';
import { OrderTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Order' };

export default async function StaffOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await orNotFound((await getApi()).staffOrder(id));

  return (
    <>
      <p>
        <Link
          data-testid="back-link"
          href={`/store/orders?status=${order.status}`}
          className="font-semibold text-primary hover:underline"
        >
          {ORDER_NAMES[order.status]} orders
        </Link>
      </p>
      <div className="mt-2 mb-7 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 id="page-title" data-testid="page-title" className="text-title">
          Order {order.number}
        </h1>
        <OrderTag status={order.status} />
        <div className="ml-auto flex flex-wrap gap-3">
          <StaffCancel order={order} />
          <AcceptOrder order={order} />
        </div>
      </div>
      <Bill order={order} now={new Date()} />
      <section data-testid="history-section" aria-labelledby="history" className="mt-12 max-w-2xl">
        <h2 id="history" className="mb-2 text-heading">
          What happened
        </h2>
        <ol data-testid="order-history" className="divide-y divide-line">
          {order.history.map(({ status, at, by }) => (
            <li
              data-testid="order-history-entry"
              data-status={status}
              key={`${status}-${at}`}
              className="grid grid-cols-[8rem_1fr] gap-x-4 py-2.5 sm:grid-cols-[8rem_10rem_1fr]"
            >
              <span className="font-semibold">{ORDER_NAMES[status]}</span>
              <time dateTime={at} className="tabular-nums">
                {formatMoment(at)}
              </time>
              <span className="col-start-2 text-ink-soft wrap-anywhere sm:col-start-3">
                {[by.name, ROLE_NAMES[by.role].toLowerCase()].filter(Boolean).join(', ')}
              </span>
            </li>
          ))}
        </ol>
        {order.trip && (
          <p className="mt-3 text-ink-soft">
            {order.trip.driver} brings it{withPlate(order.trip)}.
          </p>
        )}
      </section>
    </>
  );
}
