import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import type { WatchedWarehouse } from '@/api/schemas';
import { getApi } from '@/api/server';
import { ShelfTable } from '@/features/staff/shelf-table';
import { AskFarm, MoveStock, StockButton } from '@/features/staff/stock-buttons';
import { warehouseFilter, warehouseParam } from '@/features/staff/warehouse-filter';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterSelects } from '@/ui/filter-selects';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Stock' };

const VIEWS = ['low', 'empty', 'all'] as const;
const VIEW_NAMES = { low: 'Running low', empty: 'Empty', all: 'Everything' };

const PATH = '/store/stock';

const sum = (warehouses: WatchedWarehouse[], key: 'units' | 'low' | 'empty' | 'coming') =>
  warehouses.reduce((total, warehouse) => total + warehouse[key], 0);

export default async function StockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = textParam(params.q);
  const view = oneOf(VIEWS, params.view) ?? 'low';
  const warehouseId = warehouseParam(params);
  const now = new Date();
  const api = await getApi();
  const [shelves, warehouses, all] = await Promise.all([
    api.staffStock({
      q,
      warehouseId,
      state: view === 'all' ? undefined : view,
      page: pageParam(params.page),
      pageSize: 24,
    }),
    api.staffWarehouses(),
    // Goods can come from every store, also for somebody who sees only the own one.
    api.warehouses(),
  ]);
  const chosen = warehouses.filter(({ id }) => !warehouseId || id === warehouseId);
  const coming = sum(chosen, 'coming');
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ q, view, warehouseId, ...change });

  return (
    <>
      <PageHead title="Stock">
        <SearchForm action={PATH} label="Search products" value={q} keep={{ view, warehouseId }} />
      </PageHead>
      <ListFilters>
        <Tabs
          testId="stock-tabs"
          label="State"
          entries={VIEWS.map((entry) => ({
            key: entry,
            label: VIEW_NAMES[entry],
            count: q || entry === 'all' ? undefined : sum(chosen, entry),
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
        <FilterSelects action={PATH} keep={{ q, view }} filters={warehouseFilter(warehouses, warehouseId)} />
      </ListFilters>
      <p className="mb-2 text-ink-soft tabular-nums">
        {sum(chosen, 'units').toLocaleString('en-AU')} units {chosen.length === 1 && 'here'}
        {chosen.length !== 1 && `in ${chosen.length} stores`}, {coming} {coming === 1 ? 'load' : 'loads'} on
        the way
      </p>
      {shelves.data.length === 0 ? (
        <Empty icon="warehouse" title="Nothing in this list">
          {view === 'all' ? 'Try another word.' : 'Every shelf has enough.'}
        </Empty>
      ) : (
        <ShelfTable
          shelves={shelves.data}
          caption="Stock"
          askedName="Farm asked"
          withWarehouse={warehouseId === undefined}
          actions={(shelf) => (
            <>
              <AskFarm shelf={shelf} now={now} />
              <StockButton shelf={shelf} />
              <MoveStock shelf={shelf} warehouses={all} />
            </>
          )}
        />
      )}
      <Pager {...shelves} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
