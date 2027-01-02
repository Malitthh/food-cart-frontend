import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { Jobs } from '@/features/staff/jobs';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { formatLongDay, plainDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';
import { FilterSelects } from '@/ui/filter-selects';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Today' };

export default async function TodayPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const warehouseId = warehouseParam(await searchParams);
  const api = await getApi();
  const [summary, warehouses] = await Promise.all([api.summary({ warehouseId }), api.staffWarehouses()]);
  return (
    <>
      <PageHead title="Today">
        <FilterSelects action="/store" keep={{}} filters={warehouseFilter(warehouses, warehouseId)} />
      </PageHead>
      <p className="mb-5 text-ink-soft">{formatLongDay(plainDay(new Date()))}</p>
      <Jobs summary={summary} warehouseId={warehouseId} />
    </>
  );
}
