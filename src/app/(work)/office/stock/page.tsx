import type { Metadata } from 'next';
import Link from 'next/link';
import { toQuery } from '@/api/client';
import type { WatchedWarehouse } from '@/api/schemas';
import { getApi } from '@/api/server';
import { ShelfTable } from '@/features/staff/shelf-table';
import { MoveStock, StockButton } from '@/features/staff/stock-buttons';
import { warehouseParam } from '@/features/staff/warehouse-links';
import { cx } from '@/lib/cx';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';

export const metadata: Metadata = { title: 'Stock' };

const VIEWS = ['low', 'empty', 'all'] as const;
const VIEW_NAMES = { low: 'Running low', empty: 'Empty', all: 'Everything' };

/** One warehouse at a glance. All of it is a link, and red only marks what somebody must do. */
function WarehouseTile({
  entry,
  href,
  isActive,
}: {
  entry: WatchedWarehouse;
  href: string;
  isActive: boolean;
}) {
  const { name, town, units, low, empty, coming } = entry;
  return (
    <Link href={href} aria-current={isActive ? 'page' : undefined} className="warehouse-tile state">
      <span className="font-head text-heading font-bold">{name}</span>
      <span className="text-[0.9375rem]">{town}</span>
      <span className="mt-2 tabular-nums">{units.toLocaleString('en-AU')} units</span>
      <span className={cx('tabular-nums', low > 0 && 'font-semibold')}>
        {low} low, {empty} empty
      </span>
      <span className="tabular-nums">
        {coming} {coming === 1 ? 'load' : 'loads'} coming
      </span>
    </Link>
  );
}

export default async function StockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = textParam(params.q);
  const view = oneOf(VIEWS, params.view) ?? 'low';
  const warehouseId = warehouseParam(params);
  const api = await getApi();
  const [shelves, warehouses] = await Promise.all([
    api.staffStock({
      q,
      warehouseId,
      state: view === 'all' ? undefined : view,
      page: pageParam(params.page),
      pageSize: 24,
    }),
    api.staffWarehouses(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/office/stock${toQuery({ q, view, warehouseId, ...change })}`;

  return (
    <>
      <PageHead title="Stock" />
      <nav aria-label="Warehouse" className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {warehouses.map((entry) => (
          <WarehouseTile
            key={entry.id}
            entry={entry}
            isActive={entry.id === warehouseId}
            href={hrefOf({ warehouseId: entry.id === warehouseId ? undefined : entry.id })}
          />
        ))}
      </nav>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <FilterLinks
          label="State"
          entries={VIEWS.map((entry) => ({
            label: VIEW_NAMES[entry],
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
        <SearchForm action="/office/stock" label="Search products" value={q} keep={{ view, warehouseId }} />
      </div>
      {shelves.data.length === 0 ? (
        <Empty icon="warehouse" title="Nothing in this list">
          {view === 'all' ? 'Try another word.' : 'Every shelf has enough.'}
        </Empty>
      ) : (
        <ShelfTable
          shelves={shelves.data}
          caption="Stock"
          withWarehouse={warehouseId === undefined}
          actions={(shelf) => (
            <>
              <MoveStock shelf={shelf} warehouses={warehouses} />
              <StockButton shelf={shelf} />
            </>
          )}
        />
      )}
      <Pager {...shelves} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
