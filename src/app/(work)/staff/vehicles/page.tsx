import type { Metadata } from 'next';
import { getApi, requireRole } from '@/api/server';
import { AddVehicle, VehicleButtons } from '@/features/staff/vehicle-buttons';
import { Empty } from '@/ui/empty';
import { VehicleTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Vehicles' };

export default async function VehiclesPage() {
  await requireRole(['employee', 'admin'], '/staff/vehicles');
  const { data } = await (await getApi()).vehicles({});
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Vehicles</h1>
        <AddVehicle />
      </div>
      {data.length === 0 ? (
        <Empty icon="van" title="No vehicles yet">
          Add one, or no order can leave.
        </Empty>
      ) : (
        <table className="stack-table">
          <caption className="sr-only">Vehicles</caption>
          <thead>
            <tr>
              <th scope="col">Number plate</th>
              <th scope="col">Vehicle</th>
              <th scope="col">State</th>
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
                </th>
                <td data-label="Vehicle">
                  {vehicle.make} {vehicle.model}, {vehicle.type}
                </td>
                <td data-label="State">
                  <VehicleTag status={vehicle.status} />
                </td>
                <td>
                  <div className="flex min-h-9 flex-wrap items-center gap-2 lg:justify-end">
                    <VehicleButtons vehicle={vehicle} />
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
