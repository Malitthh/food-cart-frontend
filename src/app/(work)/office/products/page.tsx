import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import type { ProductStatus } from '@/api/schemas';
import { getApi } from '@/api/server';
import { ProductTable } from '@/features/staff/product-table';
import { ReviewButtons } from '@/features/staff/review-buttons';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { Empty } from '@/ui/empty';
import { FilterLinks } from '@/ui/filter-links';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';

export const metadata: Metadata = { title: 'Products' };

/** What waits for somebody comes first; the rest is for looking things up. */
const VIEWS = ['waiting', 'approved', 'rejected', 'all'] as const;
type View = (typeof VIEWS)[number];

const VIEW: Record<View, { label: string; query: { status?: ProductStatus } }> = {
  waiting: { label: 'Waiting for approval', query: { status: 'draft' } },
  approved: { label: 'In the shop', query: { status: 'approved' } },
  rejected: { label: 'Rejected', query: { status: 'rejected' } },
  all: { label: 'All', query: {} },
};

export default async function StaffProductsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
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
  };
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    `/office/products${toQuery({ q, view, ...change })}`;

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
        <SearchForm action="/office/products" label="Search products" value={q} keep={{ view }} />
      </div>
      {products.data.length === 0 ? (
        <Empty icon="box" title="Nothing in this list">
          {q ? 'Try another word.' : 'All done here.'}
        </Empty>
      ) : (
        <ProductTable
          products={products.data}
          caption={VIEW[view].label}
          withFarm
          actions={(product) => <ReviewButtons product={product} />}
        />
      )}
      <Pager {...products} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
