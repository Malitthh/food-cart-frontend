import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { allPages } from '@/api/pages';
import { getApi } from '@/api/server';
import { PlanRun } from '@/features/staff/plan-run';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import type { RawParams } from '@/lib/params';
import { groupForRuns } from '@/lib/runs';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Plan a run' };

export default async function NewRunPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const warehouseId = warehouseParam(await searchParams);
  const api = await getApi();
  const [orders, warehouses, drivers, { data: vehicles }] = await Promise.all([
    allPages((page) => api.staffOrders({ ...page, status: 'processing', waiting: true, warehouseId })),
    api.warehouses(),
    api.drivers(),
    api.vehicles({ warehouseId }),
  ]);
  const groups = groupForRuns(orders);

  return (
    <>
      <PageHead title="Plan a run" back={{ href: '/office/runs', label: 'Runs' }} />
      <p className="mb-4 max-w-prose text-ink-soft">
        One driver takes one vehicle from one warehouse, for one delivery time. We work out the order of the
        stops.
      </p>
      <WarehouseLinks
        warehouses={warehouses}
        chosen={warehouseId}
        hrefOf={(id) => `/office/runs/new${toQuery({ warehouseId: id })}`}
      />
      {groups.length === 0 ? (
        <Empty icon="wheel" title="No order waits for a run">
          Accepted orders show up here when all their food is in the warehouse.
        </Empty>
      ) : (
        <div className="mt-6 grid gap-10">
          {groups.map((group) => {
            const [first] = group;
            if (!first) return null;
            const { warehouse, delivery } = first;
            return (
              <PlanRun
                key={`${warehouse.id} ${delivery.day} ${delivery.window}`}
                orders={group}
                drivers={drivers}
                vehicles={vehicles.filter(
                  (vehicle) => vehicle.warehouse.id === warehouse.id && vehicle.status !== 'off-road',
                )}
                now={new Date()}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
