import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { getApi } from '@/api/server';
import { ShelfTable } from '@/features/staff/shelf-table';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { oneOf, pageParam, type RawParams } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Stock' };

const PATH = '/farm/stock';
const VIEWS = ['all', 'low', 'empty'] as const;
const VIEW_NAMES = { all: 'Everything', low: 'Running low', empty: 'Empty' };

export default async function OwnStockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const view = oneOf(VIEWS, params.view) ?? 'all';
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [shelves, warehouses] = await Promise.all([
    api.ownStock({
      state: view === 'all' ? undefined : view,
      warehouseId,
      page: pageParam(params.page),
      pageSize: 24,
    }),
    api.warehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ view, warehouseId, ...change });
  return (
    <>
      <PageHead title="Stock">
        <ButtonLink data-testid="bring-goods" href="/farm/deliveries/new" icon="van">
          Bring goods
        </ButtonLink>
      </PageHead>
      <p className="mb-4 max-w-prose text-ink-soft">
        This is what our stores have of your food, the emptiest shelf first.
      </p>
      <ListFilters>
        <Tabs
          testId="stock-tabs"
          label="State"
          entries={VIEWS.map((entry) => ({
            key: entry,
            label: VIEW_NAMES[entry],
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
        <FilterSelects action={PATH} keep={{ view }} filters={warehouseFilter(warehouses, warehouseId)} />
      </ListFilters>
      {shelves.data.length === 0 ? (
        <Empty icon="warehouse" title={view === 'all' ? 'Nothing here yet' : 'Every shelf has enough'}>
          {view === 'all' &&
            'Bring your first goods. They are for sale as soon as our staff have counted them.'}
        </Empty>
      ) : (
        <ShelfTable shelves={shelves.data} caption="My stock" withWarehouse={warehouseId === undefined} />
      )}
      <Pager {...shelves} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
