import type { Metadata } from 'next';
import { toQuery } from '@/api/client';
import type { ProductStatus } from '@/api/schemas';
import { getApi } from '@/api/server';
import { type Columns, ProductTable } from '@/features/staff/product-table';
import { ProductWindow } from '@/features/staff/product-window';
import { ReviewButtons } from '@/features/staff/review-buttons';
import { oneOf, pageParam, type RawParams, textParam } from '@/lib/params';
import { ButtonLink } from '@/ui/button';
import { Empty } from '@/ui/empty';
import { ListFilters, PageHead } from '@/ui/page-head';
import { Pager } from '@/ui/pager';
import { SearchForm } from '@/ui/search-form';
import { Tabs } from '@/ui/tabs';

export const metadata: Metadata = { title: 'Products' };

/** What waits for somebody comes first; the rest is for looking things up. */
const VIEWS = ['waiting', 'asked', 'approved', 'rejected', 'refused', 'all'] as const;
type View = (typeof VIEWS)[number];

const VIEW: Record<View, { label: string; status?: ProductStatus; columns: Columns }> = {
  waiting: { label: 'Waiting', status: 'draft', columns: ['farm', 'price'] },
  asked: { label: 'At the farm', status: 'offered', columns: ['farm', 'price'] },
  approved: { label: 'In the shop', status: 'approved', columns: ['farm', 'price', 'stock', 'sold'] },
  rejected: { label: 'Declined', status: 'rejected', columns: ['farm', 'price', 'reason'] },
  refused: { label: 'Declined by the farm', status: 'declined', columns: ['farm', 'price', 'reason'] },
  all: { label: 'All', columns: ['farm', 'price', 'admin-state'] },
};
const PATH = '/admin/products';

export default async function StaffProductsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = textParam(params.q);
  const view = oneOf(VIEWS, params.view) ?? 'waiting';
  const api = await getApi();
  const [products, { tasks }] = await Promise.all([
    api.staffProducts({ q, status: VIEW[view].status, page: pageParam(params.page), pageSize: 24 }),
    api.overview(),
  ]);
  const hrefOf = (change: Record<string, string | number | undefined>) =>
    PATH + toQuery({ q, view, ...change });

  return (
    <>
      <PageHead title="Products">
        <SearchForm action={PATH} label="Search products" value={q} keep={{ view }} />
        <ButtonLink data-testid="new-product" href={`${PATH}/new`} icon="add">
          New product
        </ButtonLink>
      </PageHead>
      <ListFilters>
        <Tabs
          testId="product-tabs"
          label="State"
          entries={VIEWS.map((entry) => ({
            key: entry,
            label: VIEW[entry].label,
            count: entry === 'waiting' ? tasks.products : undefined,
            href: hrefOf({ view: entry }),
            isActive: view === entry,
          }))}
        />
      </ListFilters>
      {products.data.length === 0 ? (
        <Empty icon="box" title="Nothing in this list">
          {q ? 'Try another word.' : 'All done here.'}
        </Empty>
      ) : (
        <ProductTable
          products={products.data}
          caption={VIEW[view].label}
          columns={VIEW[view].columns}
          nameOf={(product) => <ProductWindow product={product} />}
          actions={(product) => <ReviewButtons product={product} />}
        />
      )}
      <Pager {...products} hrefOf={(page) => hrefOf({ page })} />
    </>
  );
}
