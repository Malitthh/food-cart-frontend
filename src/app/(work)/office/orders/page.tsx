import type { Metadata } from 'next';
import Link from 'next/link';
import { type Query, toQuery } from '@/api/client';
import type { Api } from '@/api/endpoints';
import { allPages } from '@/api/pages';
import { ORDER_STATUSES, type Order } from '@/api/schemas';
import { getApi } from '@/api/server';
import { AcceptOrder } from '@/features/staff/order-buttons';
import { PeopleSearch } from '@/features/staff/people-form';
import { searchedPerson } from '@/features/staff/people-search';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import { formatMoment, formatWait, plainDay } from '@/lib/dates';
import { compareTimes, dayName, timeName } from '@/lib/delivery';
import { ORDER_NAMES } from '@/lib/labels';
import { formatMoney } from '@/lib/money';
import { dayParam, oneOf, pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';

export const metadata: Metadata = { title: 'Orders' };

/** Customers can order for the next five days. */
const DAYS_AHEAD = 5;
const OPEN = ['pending', 'processing', 'shipped'];

/** When the order got into its state. That is how long it waits for us. */
const sinceOf = (order: Order) => order.history.at(-1)?.at ?? order.createdAt;

/** Open orders fit on one list, and the one that is due first is the next job. The back end sorts by newest. */
async function waitingOrders(api: Api, query: Query) {
  const data = await allPages((page) => api.staffOrders({ ...query, ...page }));
  data.sort((a, b) => compareTimes(a.delivery, b.delivery) || sinceOf(a).localeCompare(sinceOf(b)));
  return { data, page: 1, pageSize: data.length || 1, total: data.length };
}

/** What an accepted order waits for: goods from another warehouse, a run, or nothing any more. */
function NextStep({ order, now }: { order: Order; now: Date }) {
  if (order.status === 'pending') return <AcceptOrder order={order} small />;
  if (order.status !== 'processing') return null;
  if (!order.arrived)
    return (
      <span className="text-[0.9375rem]">
        Waits for {order.from?.name}
        {order.readyDay && `, there ${dayName(order.readyDay, now)}`}
      </span>
    );
  if (order.onRun) return <span className="text-[0.9375rem]">On a run</span>;
  const { day, window } = order.delivery;
  return (
    <ButtonLink
      href={`/office/runs/new${toQuery({ warehouseId: order.warehouse.id, day, window })}`}
      look="line"
      small
      aria-label={`Plan a run, order ${order.number}`}
    >
      Plan a run
    </ButtonLink>
  );
}

function OrderRow({ order, now }: { order: Order; now: Date }) {
  const { address } = order;
  return (
    <tr>
      <th scope="row">
        <Link
          href={`/office/orders/${order.id}`}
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
            {order.business?.name ?? address.name}, {order.km} km
          </span>
        </span>
      </td>
      <td data-label="Warehouse">{order.warehouse.name}</td>
      <td data-label="Cash" className="num">
        {formatMoney(order.totalCents)}
      </td>
      <td>
        <div className="row-actions">
          <NextStep order={order} now={now} />
        </div>
      </td>
    </tr>
  );
}

export default async function StaffOrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = await searchedPerson(params);
  const status = oneOf(ORDER_STATUSES, params.status) ?? 'pending';
  const day = dayParam(params.day);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [orders, summary, warehouses] = await Promise.all([
    OPEN.includes(status)
      ? waitingOrders(api, { q, status, day, warehouseId })
      : api.staffOrders({ q, status, day, warehouseId, page: pageParam(params.page) }),
    api.summary({ warehouseId }),
    api.warehouses(),
  ]);
  const counts = { ...summary, delivered: undefined, cancelled: undefined };
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/office/orders${toQuery({ status, day, warehouseId, found: q && 'yes', ...change })}`;
  const now = new Date();
  const days = Array.from({ length: DAYS_AHEAD }, (_, index) => plainDay(now, index));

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
        <PeopleSearch
          list="/office/orders"
          label="Order number or customer"
          value={q}
          keep={{ status, day, warehouseId }}
        />
      </div>
      <div className="mb-4 grid gap-3">
        <WarehouseLinks
          warehouses={warehouses}
          chosen={warehouseId}
          hrefOf={(id) => hrefOf({ warehouseId: id })}
        />
        <FilterLinks
          label="Day of delivery"
          entries={[
            { label: 'All days', href: hrefOf({ day: undefined }), isActive: day === undefined },
            ...days.map((entry) => ({
              label: dayName(entry, now),
              href: hrefOf({ day: entry }),
              isActive: day === entry,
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
              <th scope="col">Warehouse</th>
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
              <OrderRow key={order.id} order={order} now={now} />
            ))}
          </tbody>
        </table>
      )}
      <Pager {...orders} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
