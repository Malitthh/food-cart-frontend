import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { getApi } from '@/api/server';
import { Jobs } from '@/features/staff/jobs';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import { formatPlainDay, plainDay } from '@/lib/dates';
import type { RawParams } from '@/lib/params';

export const metadata: Metadata = { title: 'Today' };

export default async function TodayPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const warehouseId = warehouseParam(await searchParams);
  const api = await getApi();
  const [summary, warehouses] = await Promise.all([api.summary({ warehouseId }), api.warehouses()]);
  return (
    <>
      <h1 className="text-title">Today</h1>
      <p className="mt-1 mb-5 text-ink-soft">{formatPlainDay(plainDay(new Date()))}</p>
      <WarehouseLinks
        warehouses={warehouses}
        chosen={warehouseId}
        hrefOf={(id) => `/office${toQuery({ warehouseId: id })}`}
      />
      <div className="mt-5">
        <Jobs summary={summary} warehouseId={warehouseId} />
      </div>
    </>
  );
}
