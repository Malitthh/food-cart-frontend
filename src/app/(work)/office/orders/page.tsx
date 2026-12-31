import type { Metadata } from 'next';
import { type Query, toQuery } from '@/api/client';
import type { Api } from '@/api/endpoints';
import { allPages } from '@/api/pages';
import { ORDER_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { OrderList } from '@/features/staff/order-list';
import { PeopleSearch } from '@/features/staff/people-form';
import { searchedPerson } from '@/features/staff/people-search';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { plainDay } from '@/lib/dates';
import { compareTimes, dayName } from '@/lib/delivery';
import { ORDER_NAMES } from '@/lib/labels';
import { dayParam, oneOf, pageParam, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Orders' };

const PATH = '/office/orders';
/** Customers can order for the next five days. */
const DAYS_AHEAD = 5;
const OPEN = ['pending', 'processing', 'shipped'];

/** Open orders fit on one list, and the one that is due first is the next job. The back end sorts by newest. */
async function waitingOrders(api: Api, query: Query) {
  const data = await allPages((page) => api.staffOrders({ ...query, ...page }));
  data.sort((a, b) => compareTimes(a.delivery, b.delivery) || a.createdAt.localeCompare(b.createdAt));
  return { data, page: 1, pageSize: data.length || 1, total: data.length };
}

export default async function StaffOrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = await searchedPerson(params);
  const status = oneOf(ORDER_STATUSES, params.status) ?? 'pending';
  const day = dayParam(params.day);
  const warehouseId = warehouseParam(params);
  const isOpen = OPEN.includes(status);
  const api = await getApi();
  const [orders, summary, warehouses] = await Promise.all([
    isOpen
      ? waitingOrders(api, { q, status, day, warehouseId })
      : api.staffOrders({ q, status, day, warehouseId, page: pageParam(params.page) }),
    api.summary({ warehouseId }),
    api.warehouses(),
  ]);
  // The counts know nothing of a day or a name, so they would not fit a list that is searched.
  const counts = q || day ? undefined : { ...summary, delivered: undefined, cancelled: undefined };
  const found = q ? 'yes' : undefined;
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ status, day, warehouseId, found, ...change });
  const now = new Date();
  const days = Array.from({ length: DAYS_AHEAD }, (_, index) => plainDay(now, index));

  return (
    <>
      <PageHead title="Orders">
        <PeopleSearch
          list={PATH}
          label="Order number or customer"
          value={q}
          keep={{ status, day, warehouseId }}
        />
      </PageHead>
      <ListFilters>
        <Tabs
          label="State"
          entries={ORDER_STATUSES.map((entry) => ({
            label: ORDER_NAMES[entry],
            count: counts?.[entry],
            href: hrefOf({ status: entry }),
            isActive: status === entry,
          }))}
        />
        <FilterSelects
          action={PATH}
          keep={{ status, found }}
          filters={[
            warehouseFilter(warehouses, warehouseId),
            {
              name: 'day',
              label: 'Day of delivery',
              value: day,
              options: [
                ['', 'Any day'],
                ...days.map((entry): [string, string] => [entry, dayName(entry, now)]),
              ],
            },
          ]}
        />
      </ListFilters>
      {orders.data.length === 0 ? (
        <Empty icon="receipt" title="No orders here">
          {q || day
            ? 'Try another day, number or name.'
            : 'New orders show up when you open this page again.'}
        </Empty>
      ) : (
        <OrderList orders={orders.data} now={now} withWarehouse={!warehouseId} isOpen={isOpen} />
      )}
      <Pager {...orders} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
