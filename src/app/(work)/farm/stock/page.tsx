import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { getApi } from '@/api/server';
import { ShelfTable } from '@/features/staff/shelf-table';
import { WarehouseLinks, warehouseParam } from '@/features/staff/warehouse-links';
import { pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';

export const metadata: Metadata = { title: 'Stock' };

export default async function OwnStockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [shelves, warehouses] = await Promise.all([
    api.ownStock({ warehouseId, page: pageParam(params.page), pageSize: 24 }),
    api.warehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/farm/stock${toQuery({ warehouseId, ...change })}`;
  return (
    <>
      <PageHead title="Stock">
        <ButtonLink href="/farm/deliveries/new" icon="van">
          Bring goods
        </ButtonLink>
      </PageHead>
      <p className="mb-4 max-w-prose text-ink-soft">
        This is what our warehouses have of your food, the emptiest shelf first.
      </p>
      <WarehouseLinks
        warehouses={warehouses}
        chosen={warehouseId}
        hrefOf={(id) => hrefOf({ warehouseId: id })}
      />
      {shelves.data.length === 0 ? (
        <Empty icon="warehouse" title="Nothing here yet">
          Bring your first goods. They are for sale as soon as our staff have counted them.
        </Empty>
      ) : (
        <div className="mt-4">
          <ShelfTable shelves={shelves.data} caption="My stock" withWarehouse={warehouseId === undefined} />
        </div>
      )}
      <Pager {...shelves} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
