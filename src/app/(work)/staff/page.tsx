import type { Metadata } from 'next';
import Link from 'next/link';
import { type Query, toQuery } from '@/api/client';
import type { Api } from '@/api/endpoints';
import { allPages } from '@/api/pages';
import { ORDER_STATUSES, type Order, type Vehicle } from '@/api/schemas';
import { getApi, requireRole } from '@/api/server';
import { MoveOrder } from '@/features/staff/move-order';
import { formatMoment, formatWait } from '@/lib/dates';
import { compareTimes, dayName, timeName } from '@/lib/delivery';
import { ORDER_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { dayParam, oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';

export const metadata: Metadata = { title: 'Orders' };

const OPEN = ['pending', 'processing', 'shipped'];

/** When the order got into its state. That is how long it waits for us. */
const sinceOf = (order: Order) => order.history.at(-1)?.at ?? order.createdAt;

/** Open orders fit on one list, and the one that is due first is the next job. The back end sorts by newest. */
async function waitingOrders(api: Api, query: Query) {
  const data = await allPages((page) => api.staffOrders({ ...query, ...page }));
  data.sort((a, b) => compareTimes(a.delivery, b.delivery) || sinceOf(a).localeCompare(sinceOf(b)));
  return { data, page: 1, pageSize: data.length || 1, total: data.length };
}

function OrderRow({ order, freeVehicles, now }: { order: Order; freeVehicles: Vehicle[]; now: Date }) {
  const { address } = order;
  return (
    <tr>
      <th scope="row">
        <Link
          href={`/staff/orders/${order.id}`}
          className="font-bold text-primary tabular-nums hover:underline"
        >
          {order.number}
        </Link>
        <span className="block text-[0.875rem] font-normal text-ink-soft">
          {formatMoment(order.createdAt)}
        </span>
      </th>
      <td data-label="Due" className="tabular-nums">
        <span>
          <span className="font-semibold">{timeName(order.delivery, now)}</span>
          {OPEN.includes(order.status) && (
            <span className="block text-[0.875rem] text-ink-soft">
              waits {formatWait(sinceOf(order), now)}
            </span>
          )}
        </span>
      </td>
      <td data-label="To pack">
        <ul className="max-w-md text-[0.9375rem] tabular-nums">
          {order.items.map((line) => (
            <li key={line.productId}>
              <strong>{line.quantity}</strong> × {line.name}, {line.unit}
            </li>
          ))}
        </ul>
      </td>
      <td data-label="Deliver to">
        <span>
          {address.city} {address.postalCode}
          <span className="block text-[0.875rem] text-ink-soft">
            {address.name}, {address.line1}
          </span>
        </span>
      </td>
      <td data-label="Cash" className="num">
        {formatMoney(order.totalCents)}
      </td>
      <td>
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          {order.status === 'shipped' && order.vehicle && (
            <span className="text-[0.9375rem] tabular-nums">{order.vehicle.plate}</span>
          )}
          <MoveOrder order={order} freeVehicles={freeVehicles} small />
        </div>
      </td>
    </tr>
  );
}

export default async function StaffOrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireRole(['employee', 'admin'], '/staff');
  const params = await searchParams;
  const q = textParam(params.q);
  const status = oneOf(ORDER_STATUSES, params.status) ?? 'pending';
  const day = dayParam(params.day);
  const api = await getApi();
  const [orders, summary, vehicles, days] = await Promise.all([
    OPEN.includes(status)
      ? waitingOrders(api, { q, status, day })
      : api.staffOrders({ q, status, day, page: pageParam(params.page) }),
    api.summary(),
    api.vehicles({ status: 'free' }),
    api.deliveryDays(),
  ]);
  const counts = { ...summary, delivered: undefined, cancelled: undefined };
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/staff${toQuery({ q, status, day, ...change })}`;
  const now = new Date();

  return (
    <>
      <h1 className="mb-4 text-title">Orders</h1>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
        <FilterLinks
          label="State"
          entries={ORDER_STATUSES.map((entry) => ({
            label: ORDER_NAMES[entry],
            count: counts[entry],
            href: hrefOf({ status: entry }),
            isActive: status === entry,
          }))}
        />
        <SearchForm action="/staff" label="Order number or customer" value={q} keep={{ status, day }} />
      </div>
      <div className="mb-4">
        <FilterLinks
          label="Day of delivery"
          entries={[
            { label: 'All days', href: hrefOf({ day: undefined }), isActive: day === undefined },
            ...days.map((entry) => ({
              label: dayName(entry.day, now),
              href: hrefOf({ day: entry.day }),
              isActive: day === entry.day,
            })),
          ]}
        />
      </div>
      {orders.data.length === 0 ? (
        <Empty icon="receipt" title={`Nothing is ${ORDER_NAMES[status].toLowerCase()}`}>
          {q || day
            ? 'Try another day, number or name.'
            : 'New orders show up when you open this page again.'}
        </Empty>
      ) : (
        <table className="stack-table align-rows">
          <caption className="sr-only">{ORDER_NAMES[status]} orders</caption>
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Due</th>
              <th scope="col">To pack</th>
              <th scope="col">Deliver to</th>
              <th scope="col" className="num">
                Cash
              </th>
              <th scope="col">
                <span className="sr-only">Next step</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.data.map((order) => (
              <OrderRow key={order.id} order={order} freeVehicles={vehicles.data} now={now} />
            ))}
          </tbody>
        </table>
      )}
      <Pager {...orders} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
