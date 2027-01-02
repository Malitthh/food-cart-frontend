import type { Metadata } from 'next';
import { allPages } from '@/api/pages';
import { getApi } from '@/api/server';
import { PlanRun } from '@/features/staff/plan-run';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import type { RawParams } from '@/lib/params';
import { groupForRuns } from '@/lib/runs';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Plan a run' };

export default async function NewRunPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const warehouseId = warehouseParam(await searchParams);
  const api = await getApi();
  const [orders, warehouses, drivers, { data: vehicles }] = await Promise.all([
    allPages((page) => api.staffOrders({ ...page, status: 'processing', waiting: true, warehouseId })),
    api.staffWarehouses(),
    api.drivers(),
    api.vehicles({ warehouseId }),
  ]);
  const groups = groupForRuns(orders);

  return (
    <>
      <PageHead title="Plan a run" back={{ href: '/store/runs', label: 'Runs' }}>
        <FilterSelects
          action="/store/runs/new"
          keep={{}}
          filters={warehouseFilter(warehouses, warehouseId)}
        />
      </PageHead>
      <p className="mb-4 max-w-prose text-ink-soft">
        Drivers near you take most orders by themselves. Plan a run when nobody has, or to bring many at once.
        We work out the order of the stops.
      </p>
      {groups.length === 0 ? (
        <Empty icon="wheel" title="No order waits for a run">
          Accepted orders show up here when all their food is in the store.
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
                  (vehicle) => vehicle.warehouse?.id === warehouse.id && vehicle.status !== 'off-road',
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
