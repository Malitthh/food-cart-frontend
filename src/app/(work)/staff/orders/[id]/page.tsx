import type { Metadata } from 'next';
import Link from 'next/link';
import { getApi, orNotFound, requireRole } from '@/api/server';
import { Bill } from '@/features/orders/bill';
import { MoveOrder, StaffCancel } from '@/features/staff/move-order';
import { formatMoment } from '@/lib/dates';
import { ORDER_NAMES, ROLE_NAMES } from '@/lib/labels';
import { OrderTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Order' };

export default async function StaffOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(['employee', 'admin'], `/staff/orders/${id}`);
  const api = await getApi();
  const [order, vehicles] = await Promise.all([
    orNotFound(api.staffOrder(id)),
    api.vehicles({ status: 'free' }),
  ]);

  return (
    <>
      <p>
        <Link href={`/staff?status=${order.status}`} className="font-semibold text-primary hover:underline">
          {ORDER_NAMES[order.status]} orders
        </Link>
      </p>
      <div className="mt-2 mb-7 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="text-title">Order {order.number}</h1>
        <OrderTag status={order.status} />
        <div className="ml-auto flex flex-wrap gap-3">
          <StaffCancel order={order} />
          <MoveOrder order={order} freeVehicles={vehicles.data} />
        </div>
      </div>
      <Bill order={order} now={new Date()} />
      <section aria-labelledby="history" className="mt-12 max-w-2xl">
        <h2 id="history" className="mb-2 text-heading">
          What happened
        </h2>
        <ol className="divide-y divide-line">
          {order.history.map(({ status, at, by }) => (
            <li
              key={`${status}-${at}`}
              className="grid grid-cols-[8rem_1fr] gap-x-4 py-2.5 sm:grid-cols-[8rem_10rem_1fr]"
            >
              <span className="font-semibold">{ORDER_NAMES[status]}</span>
              <time dateTime={at} className="tabular-nums">
                {formatMoment(at)}
              </time>
              <span className="col-start-2 text-ink-soft sm:col-start-3">
                {by.name}, {ROLE_NAMES[by.role].toLowerCase()}
              </span>
            </li>
          ))}
        </ol>
        {order.vehicle && <p className="mt-3 text-ink-soft">Vehicle {order.vehicle.plate}</p>}
      </section>
    </>
  );
}
