import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { AddVehicle, VehicleButtons } from '@/features/staff/vehicle-buttons';
import { Empty } from '@/ui/empty';
import { VehicleTag } from '@/ui/tag';

export const metadata: Metadata = { title: 'Vehicles' };

export default async function VehiclesPage() {
  const api = await getApi();
  const [{ data }, warehouses] = await Promise.all([api.vehicles({}), api.warehouses()]);
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Vehicles</h1>
        <AddVehicle warehouses={warehouses} />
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
              <th scope="col">Warehouse</th>
              <th scope="col">Vehicle</th>
              <th scope="col" className="num">
                Places
              </th>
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
                <td data-label="Warehouse">{vehicle.warehouse.name}</td>
                <td data-label="Vehicle">
                  {vehicle.make} {vehicle.model}, {vehicle.type}
                </td>
                <td data-label="Places" className="num">
                  {vehicle.places}
                </td>
                <td data-label="State">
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
