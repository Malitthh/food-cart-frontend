import type { Metadata } from 'next';
import { getApi, getVisitor } from '@/api/server';
import { CalendarSection } from '@/features/calendar/calendar-section';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { oneOf, type RawParams } from '@/lib/params';
import { FilterSelects } from '@/ui/filter-selects';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Calendar' };

const PATH = '/store/calendar';

export default async function StoreCalendarPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const warehouseId = warehouseParam(params);
  const [visitor, warehouses] = await Promise.all([getVisitor(), (await getApi()).staffWarehouses()]);
  const role = visitor?.role === 'admin' ? 'admin' : 'store';
  const filters = warehouseFilter(warehouses, warehouseId);
  // Money belongs to no store, so the back end leaves it out when one is chosen.
  if (role === 'admin' && filters[0]) filters[0].options[0] = ['', 'All stores, and payouts'];
  const day = Array.isArray(params.day) ? undefined : params.day;
  return (
    <>
      <PageHead title="Calendar">
        <FilterSelects action={PATH} keep={{ view: oneOf(['week'], params.view), day }} filters={filters} />
      </PageHead>
      <CalendarSection path={PATH} usual="month" viewer={role} params={params} keep={{ warehouseId }} />
    </>
  );
}
