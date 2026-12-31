import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import { getApi, requireRole } from '@/api/server';
import { ProductTable } from '@/features/staff/product-table';
import { ReviewButtons } from '@/features/staff/review-buttons';
import { StockButton } from '@/features/supplier/stock-button';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';

export const metadata: Metadata = { title: 'Products' };

/** The two lists that wait for somebody come first; the rest is for looking things up. */
const VIEWS = ['waiting', 'low', 'approved', 'rejected', 'all'] as const;
type View = (typeof VIEWS)[number];

const VIEW: Record<View, { label: string; query: Record<string, string | boolean> }> = {
  waiting: { label: 'Waiting for approval', query: { status: 'draft' } },
  low: { label: 'Low stock', query: { lowStock: true } },
  approved: { label: 'In the shop', query: { status: 'approved' } },
  rejected: { label: 'Rejected', query: { status: 'rejected' } },
  all: { label: 'All', query: {} },
};

export default async function StaffProductsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireRole(['employee', 'admin'], '/staff/products');
  const params = await searchParams;
  const q = textParam(params.q);
  const view = oneOf(VIEWS, params.view) ?? 'waiting';
  const api = await getApi();
  const [products, summary] = await Promise.all([
    api.staffProducts({ q, ...VIEW[view].query, page: pageParam(params.page), pageSize: 24 }),
    api.summary(),
  ]);
  const counts: Partial<Record<View, number>> = {
    waiting: summary.waitingForApproval,
    low: summary.lowStock,
  };
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/staff/products${toQuery({ q, view, ...change })}`;

  return (
    <>
      <h1 className="mb-4 text-title">Products</h1>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
        <FilterLinks
          label="Lists"
          entries={VIEWS.map((entry) => ({
            label: VIEW[entry].label,
            count: counts[entry],
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
        <SearchForm action="/staff/products" label="Search products" value={q} keep={{ view }} />
      </div>
      {products.data.length === 0 ? (
        <Empty icon="box" title="Nothing in this list">
          {q ? 'Try another word.' : 'All done here.'}
        </Empty>
      ) : (
        <ProductTable
          products={products.data}
          caption={VIEW[view].label}
          withSupplier
          actions={(product) => (
            <>
              <StockButton product={product} isStaff />
              <ReviewButtons product={product} />
            </>
          )}
        />
      )}
      <Pager {...products} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
