import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { VEHICLE_STATUSES } from '@/api/schemas';
import { getApi } from '@/api/server';
import { AddVehicle, VehicleButtons } from '@/features/staff/vehicle-buttons';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { VEHICLE_NAMES } from '@/lib/labels';
import { oneOf, type RawParams } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Tabs } from '@/ui/tabs';
import { VehicleTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Vehicles' };

const PATH = '/office/vehicles';

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const status = oneOf(VEHICLE_STATUSES, params.status);
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [{ data }, warehouses] = await Promise.all([api.vehicles({ status, warehouseId }), api.warehouses()]);
  const hrefOf = (to: string | undefined) => PATH + toQuery({ status: to, warehouseId });
  return (
    <>
      <PageHead title="Vehicles">
        <AddVehicle warehouses={warehouses} />
      </PageHead>
      <ListFilters>
        <Tabs
          label="State"
          entries={[
            { label: 'All', href: hrefOf(undefined), isActive: !status },
            ...VEHICLE_STATUSES.map((entry) => ({
              label: VEHICLE_NAMES[entry],
              href: hrefOf(entry),
              isActive: status === entry,
            })),
          ]}
        />
        <FilterSelects action={PATH} keep={{ status }} filters={[warehouseFilter(warehouses, warehouseId)]} />
      </ListFilters>
      {data.length === 0 ? (
        <Empty icon="van" title="No vehicles here">
          {status || warehouseId ? 'Try another state or warehouse.' : 'Add one, or no order can leave.'}
        </Empty>
      ) : (
        <table className="stack-table">
          <caption className="sr-only">Vehicles</caption>
          <thead>
            <tr>
              <th scope="col">Vehicle</th>
              <th scope="col">Warehouse</th>
              <th scope="col" className="num">
                Places
              </th>
              <th scope="col" className="at-end">
                State
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((vehicle) => (
              <tr key={vehicle.id}>
                <th scope="row" className="tabular-nums">
                  {vehicle.plate}
                  <span className="under">
                    {vehicle.make} {vehicle.model}, {vehicle.type}
                  </span>
                </th>
                <td data-label="Warehouse" className="whitespace-nowrap">
                  {vehicle.warehouse.name}
                </td>
                <td data-label="Places" className="num">
                  {vehicle.places}
                </td>
                <td className="at-end">
                  <VehicleTag status={vehicle.status} />
                </td>
                <td>
                  <div className="row-actions">
                    <VehicleButtons vehicle={vehicle} warehouses={warehouses} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
