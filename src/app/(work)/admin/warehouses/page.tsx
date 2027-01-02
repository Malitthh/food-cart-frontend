import type { Metadata } from 'next';
import { getApi } from '@/api/server';
import { EditWarehouse } from '@/features/admin/warehouse-buttons';
import { WarehouseTable } from '@/features/admin/warehouse-table';
import { PlacesMap } from '@/features/map/places-map';
import { ButtonLink } from '@/ui/button';
import { PageHead } from '@/ui/page-head';

export const metadata: Metadata = { title: 'Stores' };

export default async function WarehousesPage() {
  const warehouses = await (await getApi()).staffWarehouses();
  return (
    <>
      <PageHead title="Stores">
        <ButtonLink data-testid="new-stores" href="/admin/applications?role=store" look="line">
          New stores
        </ButtonLink>
      </PageHead>
      <p className="mb-5 max-w-prose text-ink-soft">
        A store joins with an application. Close it here when it must not take orders for a while.
      </p>
      <WarehouseTable
        warehouses={warehouses}
        actions={(warehouse) => <EditWarehouse warehouse={warehouse} />}
      />
      <PlacesMap
        className="mt-8 h-96"
        label="All stores"
        places={warehouses.map(({ id, name, lat, lng }) => ({ id, name, lat, lng, kind: 'warehouse' }))}
      />
    </>
  );
}
