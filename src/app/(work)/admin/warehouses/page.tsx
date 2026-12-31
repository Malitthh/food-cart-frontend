import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { AddWarehouse, EditWarehouse } from '@/features/admin/warehouse-buttons';
import { WarehouseTable } from '@/features/admin/warehouse-table';
import { PlacesMap } from '@/features/map/places-map';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Warehouses' };

export default async function WarehousesPage() {
  const warehouses = await (await getApi()).staffWarehouses();
  return (
    <>
      <PageHead title="Warehouses">
        <AddWarehouse />
      </PageHead>
      <WarehouseTable
        warehouses={warehouses}
        actions={(warehouse) => <EditWarehouse warehouse={warehouse} />}
      />
      <PlacesMap
        className="mt-8 h-96 max-w-4xl"
        label="Our warehouses"
        places={warehouses.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'warehouse' }))}
      />
    </>
  );
}
